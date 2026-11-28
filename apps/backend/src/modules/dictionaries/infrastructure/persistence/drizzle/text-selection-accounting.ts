import { cardAuthoringInputOverhead } from '../../ai/card-authoring-input-envelope';
import {
    requireJobActionSnapshot,
    reserveJobAction,
    settleJobExecution,
} from '../../../../ai-credits/transactions';
import { eq } from 'drizzle-orm';
import { textAiProviderUsageCostMicros } from '../../../../text-ai/application/text-ai-provider-catalog';
import { dictionaryTextSelectionJobsTable as jobs } from './selection-card-schema';
import type { SelectionTransaction as SentenceTransaction } from './text-selection-target';
type SentenceJobRow = typeof jobs.$inferSelect;
export function selectionBudget(job: SentenceJobRow) {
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

export async function reserveSelectionAction(
    tx: SentenceTransaction,
    job: SentenceJobRow,
    now: Date,
) {
    const snapshot = requireJobActionSnapshot(job);
    await reserveJobAction(tx, {
        id: job.id,
        requestKey: job.operationId,
        fingerprint: job.requestHash,
        scope: 'text-selection-card',
        ownerId: job.ownerId,
        kind: 'text-selection-card',
        snapshot,
        inputPayload: job.inputPayload,
        inputOverheadTokens: cardAuthoringInputOverhead,
        at: now,
    });
}

export async function settleSelectionAttempt(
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
        ownerId: job.ownerId,
        attempt: job.attemptCount,
        snapshot,
        outcome,
        terminal,
        dispatched: job.aiCreditProviderDispatchedAt !== null,
        ...(usage ? { usage } : {}),
        at: now,
    });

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
                    ? textAiProviderUsageCostMicros(
                          selectionBudget(job),
                          actual,
                      )
                    : 0),
        })
        .where(eq(jobs.id, job.id));
}
