import { hasActionAccountingVersion } from '../../ai-credits';
import { ProviderCapacityUnavailableError } from '../../ai-credits';
import { ConversationError } from '../domain/conversation';
import type { ProviderPrice } from '@languon/contracts';
import {
    recordActionAttemptUsage,
    settleTextAction,
} from '../../ai-credits/transactions';
import { eq, sql } from 'drizzle-orm';
import type { AiCreditTransaction } from '../../ai-credits/infrastructure/persistence/drizzle/drizzle-ai-credit-participant';
import { DrizzleActionAccountingParticipant } from '../../ai-credits/infrastructure/persistence/drizzle/drizzle-action-accounting-participant';
import { aiCreditActionAttemptsTable as attempts } from '../../ai-credits/infrastructure/persistence/drizzle/action-accounting-schema';
import { recordProviderExpense } from '../../ai-credits/infrastructure/persistence/drizzle/drizzle-accounting-store';
import { formatCreditMilli } from '../../ai-credits';
import type {
    TutorAccountingPort,
    TutorCallAdmission,
    TutorCallUsage,
} from '../application/ports/tutor-runner';
import { conversationTurnsTable as turns } from './persistence/drizzle/schema';
import type { TextAiAdmissionExecution } from '../../text-ai';

export type ActionConversationExecution = TextAiAdmissionExecution & {
    actionAccountingVersion: 1;
    providerPrice: ProviderPrice | null;
    admittedMaxInputTokens: number;
};
export function usesActionAccounting(
    execution: unknown,
): execution is ActionConversationExecution {
    return hasActionAccountingVersion(execution);
}

export function createConversationActionAccounting(input: {
    withOperation<T>(work: (tx: AiCreditTransaction) => Promise<T>): Promise<T>;
    withTransaction<T>(
        work: (tx: AiCreditTransaction) => Promise<T>,
    ): Promise<T>;
    ownerId: string;
    turnId: string;
    leaseToken?: string;
    execution: ActionConversationExecution;
}): TutorAccountingPort {
    async function record(
        call: TutorCallAdmission,
        successful: boolean,
        usage?: TutorCallUsage,
        stopCandidate = false,
    ) {
        await input.withTransaction(async (tx) => {
            const [feature] = await tx
                .select({
                    cancelRequested: turns.cancelRequested,
                    failureCode: turns.failureCode,
                })
                .from(turns)
                .where(eq(turns.id, input.turnId))
                .for('update');
            const measuredStop =
                stopCandidate &&
                feature?.cancelRequested &&
                feature.failureCode === 'explicit_stop';
            const expense = await recordActionAttemptUsage(tx, {
                actionId: input.turnId,
                ownerId: input.ownerId,
                callId: call.callId,
                attemptReference: `conversation:${call.callId}`,
                successful: successful || Boolean(measuredStop),
                usage,
                snapshot: input.execution.snapshot,
                providerPrice: input.execution.providerPrice,
            });

            if (
                (call.purpose === 'answer' ||
                    call.purpose === 'planning' ||
                    call.purpose === 'authoring') &&
                (call.outputLimitReached || usage?.outputLimitReached)
            ) {
                await tx
                    .update(turns)
                    .set({
                        usage: sql`jsonb_set(${turns.usage}, '{outputLimitReached}', 'true'::jsonb)`,
                    })
                    .where(eq(turns.id, input.turnId));
            }

            await recordProviderExpense(tx, expense, {
                nativePrice: input.execution.providerPrice,
            });
        });
    }

    return {
        admit: (call) =>
            input.withOperation(async (tx) => {
                if (
                    !Number.isSafeInteger(
                        input.execution.admittedMaxInputTokens,
                    ) ||
                    call.inputTokenEstimate >
                        input.execution.admittedMaxInputTokens
                ) {
                    throw new ConversationError(
                        'context_too_large',
                        'The request exceeds its admitted context allowance.',
                    );
                }

                // SQL admission checks the computed, financially authorized call under
                // the shared capacity lock before inserting its provider-attempt row.
                if (!input.leaseToken) {
                    throw new Error('Claimed execution lease is required.');
                }

                const attempt = await new DrizzleActionAccountingParticipant(tx)
                    .admitAttempt({
                        actionId: input.turnId,
                        executionWitness: {
                            jobId: input.turnId,
                            leaseToken: input.leaseToken,
                        },
                        ownerId: input.ownerId,
                        callId: call.callId,
                        // Planning and authoring are bounded actor work. Financial authority
                        // retains its established answer/support categories and aggregate limits.
                        purpose:
                            call.purpose === 'planning' ||
                            call.purpose === 'authoring'
                                ? 'answer'
                                : call.purpose,
                        inputTokens: call.inputTokenEstimate,
                        maxOutputTokens: call.maxOutputTokens,
                        budget: input.execution.budget,
                        at: new Date(),
                    })
                    .catch((error: unknown) => {
                        if (error instanceof ProviderCapacityUnavailableError) {
                            throw new ConversationError(
                                'provider_capacity_exhausted',
                                'The remaining provider capacity cannot cover this call.',
                            );
                        }

                        throw error;
                    });

                if (call.validationId) {
                    await new DrizzleActionAccountingParticipant(
                        tx,
                    ).registerStructuredCall({
                        callId: call.callId,
                        leaseToken: input.leaseToken,
                        validationId: call.validationId,
                    });
                }

                await tx
                    .update(turns)
                    .set({ providerDispatched: true })
                    .where(eq(turns.id, input.turnId));

                return { maxOutputTokens: attempt.outputLimit };
            }),
        settle: (call, usage) => record(call, true, usage),
        validateStructuredCall: (call, result) =>
            input.withOperation(async (tx) => {
                if (!call.validationId || !input.leaseToken) {
                    throw new Error(
                        'Structured call validation requires its claimed execution.',
                    );
                }

                await new DrizzleActionAccountingParticipant(
                    tx,
                ).validateStructuredCall({
                    callId: call.callId,
                    leaseToken: input.leaseToken,
                    accepted: result.accepted,
                });

                // A later fully validated response recovers the earlier truncation.
                // Historical rejected calls remain visible in their provider expense.
                if (result.accepted && !call.outputLimitReached) {
                    await tx
                        .update(turns)
                        .set({
                            usage: sql`jsonb_set(${turns.usage}, '{outputLimitReached}', 'false'::jsonb)`,
                        })
                        .where(eq(turns.id, input.turnId));
                }
            }),
        fail: (call, reason, usage) =>
            record(call, false, usage, reason === 'aborted'),
    };
}

/** Called after the terminal outcome is durable, in the same transaction, before public events. */
export async function settleConversationAction(
    tx: AiCreditTransaction,
    turn: typeof turns.$inferSelect,
    explicitStop = turn.failureCode === 'explicit_stop',
) {
    if (!usesActionAccounting(turn.execution)) {
        return;
    }

    const outcome =
        turn.status === 'succeeded'
            ? 'success'
            : explicitStop
              ? 'stopped'
              : 'failure';
    const action = await settleTextAction(tx, {
        source: 'conversation',
        actionId: turn.id,
        ownerId: turn.ownerId,
        outcome,
        snapshot: turn.execution.snapshot,
        providerPrice: turn.execution.providerPrice,
    });
    const [usage] = await tx
        .select({
            inputTokens: sql<number>`coalesce(sum(${attempts.inputTokens}),0)::integer`,
            outputTokens: sql<number>`coalesce(sum(${attempts.outputTokens}),0)::integer`,
        })
        .from(attempts)
        .where(eq(attempts.actionId, turn.id));
    const projection = {
        inputTokens: usage?.inputTokens ?? 0,
        outputTokens: usage?.outputTokens ?? 0,
        chargedCredits: formatCreditMilli(action.chargedMilli ?? 0n),
        estimated: false,
        ...(turn.usage.outputLimitReached ? { outputLimitReached: true } : {}),
    };
    const billing = {
        state:
            action.funding !== 'customer'
                ? ('free' as const)
                : (action.chargedMilli ?? 0n) > 0n
                  ? ('charged' as const)
                  : ('released' as const),
        heldCredits: formatCreditMilli(action.heldMilli),
        chargedCredits: formatCreditMilli(action.chargedMilli ?? 0n),
        measurement: action.measurement,
    };

    await tx
        .update(turns)
        .set({ usage: projection, billing })
        .where(eq(turns.id, turn.id));

    turn.usage = projection;
    turn.billing = billing;
}

/** Acquire operator locks before the turn status update changes capacity projections. */
export async function prepareConversationActionSettlement(
    tx: AiCreditTransaction,
    turn: typeof turns.$inferSelect,
) {
    if (!usesActionAccounting(turn.execution)) {
        return;
    }

    await new DrizzleActionAccountingParticipant(tx).lockForSettlement(
        turn.ownerId,
    );
}
