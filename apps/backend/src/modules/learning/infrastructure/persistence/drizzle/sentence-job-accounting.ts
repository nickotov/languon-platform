import { sentenceActionInputOverhead } from '../../ai/sentence-provider-envelope';
import { OperatorBudgetUnavailableError } from '../../../../ai-credits';
import {
    requireJobActionSnapshot,
    reserveJobAction,
    settleJobExecution,
} from '../../../../ai-credits/transactions';
import { eq, sql } from 'drizzle-orm';
import { AiCreditInsufficientBalanceError } from '../../../../ai-credits';
import {
    SentenceCreditsExhaustedError,
    SentenceCapacityUnavailableError,
} from '../../../domain/sentence-errors';
import { textAiProviderUsageCostMicros } from '../../../../text-ai/application/text-ai-provider-catalog';
import { sentenceAiJobsTable as jobs } from './sentence-schema';
import type {
    SentenceJobRow,
    SentenceTransaction,
} from './sentence-persistence-support';
export function sentenceBudget(job: SentenceJobRow) {
    return {
        inputCostMicrosPerMillionTokens:
            job.providerInputCostMicrosPerMillionTokens,
        outputCostMicrosPerMillionTokens:
            job.providerOutputCostMicrosPerMillionTokens,
        maxCostMicrosPerAttempt: job.providerMaxCostMicrosPerAttempt,
        maxInputTokensPerAttempt: job.providerMaxInputTokensPerAttempt,
        maxOutputTokensPerAttempt: job.providerMaxOutputTokensPerAttempt,
    };
}

export async function reserveSentenceAction(
    tx: SentenceTransaction,
    job: SentenceJobRow,
    now: Date,
) {
    const snapshot = requireJobActionSnapshot(job);
    if (!job.inputPayload) {
        throw new Error(
            'Active sentence admission requires its retained input',
        );
    }

    try {
        if (!snapshot.actionParentId) {
            await reserveJobAction(tx, {
                id: job.id,
                requestKey: job.operationId,
                fingerprint: job.requestFingerprint,
                scope: job.jobKind,
                ownerId: job.learnerId,
                kind: job.jobKind,
                snapshot,
                inputPayload: job.inputPayload,
                inputOverheadTokens: sentenceActionInputOverhead(
                    job.inputPayload,
                ),
                at: now,
            });
        }
    } catch (error) {
        if (error instanceof OperatorBudgetUnavailableError) {
            throw new SentenceCapacityUnavailableError();
        }

        if (error instanceof AiCreditInsufficientBalanceError) {
            throw new SentenceCreditsExhaustedError();
        }

        throw error;
    }
}

export async function settleSentenceAttempt(
    tx: SentenceTransaction,
    job: SentenceJobRow,
    now: Date,
    usage?: {
        inputTokens: number;
        outputTokens: number;
        cacheReadTokens?: number;
        cacheWriteTokens?: number;
    },
    outcome: 'success' | 'stopped' | 'failure' = 'failure',
    terminal = true,
) {
    const snapshot = requireJobActionSnapshot(job);
    await settleJobExecution(tx, {
        id: job.id,
        ownerId: job.learnerId,
        attempt: job.attemptCount,
        snapshot,
        outcome,
        terminal,
        dispatched: job.aiCreditProviderDispatchedAt !== null,
        ...(usage ? { usage } : {}),
        at: now,
    });

    if (job.sourceKind === 'knowledge-vocabulary') {
        await tx.execute(
            sql`select public.languon_sync_private_sentence_accounting(${job.id}::uuid)`,
        );

        return;
    }

    if (job.providerReservationState !== 'active') {
        return;
    }

    if (
        usage &&
        (!Number.isSafeInteger(usage.inputTokens) ||
            !Number.isSafeInteger(usage.outputTokens) ||
            usage.inputTokens < 0 ||
            usage.outputTokens < 0 ||
            usage.inputTokens > job.providerMaxInputTokensPerAttempt ||
            usage.outputTokens > job.providerMaxOutputTokensPerAttempt)
    ) {
        throw new Error('Sentence provider usage exceeds reservation');
    }

    const dispatched = job.aiCreditProviderDispatchedAt !== null;
    const actual = dispatched
        ? (usage ?? {
              inputTokens: job.providerMaxInputTokensPerAttempt,
              outputTokens: job.providerMaxOutputTokensPerAttempt,
          })
        : { inputTokens: 0, outputTokens: 0 };

    await tx
        .update(jobs)
        .set({
            providerReservationState:
                dispatched || (job.providerActualCostMicros ?? 0) > 0
                    ? 'settled'
                    : 'released',
            providerReservationSettledAt: now,
            providerActualInputTokens:
                (job.providerActualInputTokens ?? 0) + actual.inputTokens,
            providerActualOutputTokens:
                (job.providerActualOutputTokens ?? 0) + actual.outputTokens,
            providerActualCostMicros:
                (job.providerActualCostMicros ?? 0) +
                (dispatched
                    ? textAiProviderUsageCostMicros(sentenceBudget(job), actual)
                    : 0),
        })
        .where(eq(jobs.id, job.id));
}
