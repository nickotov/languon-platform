import { and, eq } from 'drizzle-orm';
import type { ProviderExpenseFact } from '../../../application/accounting-store';
import type { ProviderPrice } from '@languon/contracts';
import type { TextAiProviderUsage } from '../../../../text-ai';
import { providerTextExpenseMicros } from '../../../domain/provider-expense';
import type { AiCreditTransaction } from './drizzle-ai-credit-participant';
import { DrizzleActionAccountingParticipant } from './drizzle-action-accounting-participant';
import { aiCreditActionAttemptsTable as attempts } from './action-accounting-schema';
import { recordProviderExpense } from './accounting-persistence-support';

export async function recordActionAttemptUsage(
    tx: AiCreditTransaction,
    input: {
        actionId: string;
        ownerId: string;
        callId: string;
        attemptReference: string;
        successful: boolean;
        usage: TextAiProviderUsage | undefined;
        providerPrice: ProviderPrice | null;
        snapshot: { providerId: string; modelId: string } | null | undefined;
    },
): Promise<ProviderExpenseFact> {
    const operatorCostMicros = input.usage
        ? providerTextExpenseMicros(input.providerPrice, input.usage)
        : null;

    await new DrizzleActionAccountingParticipant(tx).recordAttempt({
        actionId: input.actionId,
        ownerId: input.ownerId,
        callId: input.callId,
        successful: input.successful,
        ...(input.usage ? { usage: input.usage } : {}),
        operatorCostMicros,
        at: new Date(),
    });

    if (!input.snapshot) {
        throw new Error('Action provider snapshot is missing.');
    }

    const [attempt] = await tx
        .select()
        .from(attempts)
        .where(eq(attempts.id, input.callId));
    const measured = Boolean(
        attempt &&
        attempt.inputTokens !== null &&
        attempt.outputTokens !== null,
    );
    const expense = measured ? operatorCostMicros : null;

    return {
        attemptReference: input.attemptReference,
        attemptId: input.callId,
        actionId: input.actionId,
        providerId: input.snapshot.providerId,
        modelId: input.snapshot.modelId,
        measurement: measured ? 'measured' : 'unknown',
        costSource: expense !== null ? 'calculated' : 'unknown',
        amountUsdMicros: expense,
        occurredAt: attempt?.createdAt ?? new Date(),
    };
}

/** A dispatched call without a receipt retains an unknown expense before its action settles. */
export async function settleTextAction(
    tx: AiCreditTransaction,
    input: {
        ownerId: string;
        actionId: string;
        source: 'conversation' | 'interview';
        snapshot: { providerId: string; modelId: string } | null | undefined;
        providerPrice: ProviderPrice | null;
        outcome: 'success' | 'stopped' | 'failure';
        at?: Date;
    },
) {
    const participant = new DrizzleActionAccountingParticipant(tx);
    const pending = await tx
        .select()
        .from(attempts)
        .where(
            and(
                eq(attempts.actionId, input.actionId),
                eq(attempts.state, 'dispatched'),
            ),
        );

    for (const attempt of pending) {
        await participant.recordAttempt({
            actionId: input.actionId,
            ownerId: input.ownerId,
            callId: attempt.id,
            successful: false,
            at: input.at ?? new Date(),
        });

        if (!input.snapshot) {
            throw new Error('Pinned provider execution is missing.');
        }

        await recordProviderExpense(
            tx,
            {
                attemptReference: `${input.source}:${attempt.id}`,
                attemptId: attempt.id,
                actionId: input.actionId,
                providerId: input.snapshot.providerId,
                modelId: input.snapshot.modelId,
                measurement: 'unknown',
                costSource: 'unknown',
                amountUsdMicros: null,
                occurredAt: attempt.createdAt,
            },
            { nativePrice: input.providerPrice },
        );
    }

    return participant.settle({
        actionId: input.actionId,
        ownerId: input.ownerId,
        outcome: input.outcome,
        at: input.at ?? new Date(),
    });
}
