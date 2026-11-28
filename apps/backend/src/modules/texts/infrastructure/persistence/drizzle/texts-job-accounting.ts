import { OperatorBudgetUnavailableError } from '../../../../ai-credits';
import {
    requireJobActionSnapshot,
    reserveJobAction,
    settleJobExecution,
} from '../../../../ai-credits/transactions';
import { eq } from 'drizzle-orm';
import { AiCreditInsufficientBalanceError } from '../../../../ai-credits';
import {
    TextsCreditsExhaustedError,
    TextsAiError,
} from '../../../application/ports/texts-ai-provider';
import { textAiProviderUsageCostMicros } from '../../../../text-ai/application/text-ai-provider-catalog';
import { textsAiJobsTable as jobs } from './texts-job-schema';
import type { TextsJobRow, TextsTransaction } from './texts-job-support';
export function textsBudget(job: TextsJobRow) {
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

export async function reserveTextsAction(
    tx: TextsTransaction,
    job: TextsJobRow,
    now: Date,
) {
    const snapshot = requireJobActionSnapshot(job);
    try {
        await reserveJobAction(tx, {
            id: job.id,
            requestKey: job.operationId,
            fingerprint: job.requestFingerprint,
            scope: job.jobKind,
            ownerId: job.ownerId,
            kind: job.jobKind,
            snapshot,
            inputPayload: job.inputPayload,
            at: now,
        });
    } catch (error) {
        if (error instanceof OperatorBudgetUnavailableError) {
            throw new TextsAiError('rate_limited');
        }

        if (error instanceof AiCreditInsufficientBalanceError) {
            throw new TextsCreditsExhaustedError();
        }

        throw error;
    }
}

export async function settleTextsAttempt(
    tx: TextsTransaction,
    job: TextsJobRow,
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
        throw new Error('Texts provider usage exceeds reservation');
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
                    ? textAiProviderUsageCostMicros(textsBudget(job), actual)
                    : 0),
        })
        .where(eq(jobs.id, job.id));
}
