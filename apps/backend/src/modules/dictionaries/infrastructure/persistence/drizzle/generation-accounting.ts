import { dictionaryActionInputOverhead } from './legacy-generation-input-limit';
import { OperatorBudgetUnavailableError } from '../../../../ai-credits';
import {
    requireJobActionSnapshot,
    reserveJobAction,
    settleJobExecution,
} from '../../../../ai-credits/transactions';
import { and, sql } from 'drizzle-orm';
import { AiCreditInsufficientBalanceError } from '../../../../ai-credits';
import {
    DictionaryGenerationNotAvailableError,
    DictionaryAiCreditsExhaustedError,
} from '../../../application/dictionary-errors';
import { dictionaryGenerationJobsTable } from './schema';
import type {
    JobRow,
    GenerationStoreContext,
    ProviderExecution,
    Transaction,
} from './generation-context';

const jobs = dictionaryGenerationJobsTable;

/** Only admissions with enforcement disabled omit both booking and pinned pricing. */
export function dictionaryWorkerAccountingCondition(
    supportsActionAccounting: boolean,
) {
    return and(
        sql`public.languon_job_accounting_supported(${jobs.selectedExecutionSnapshot}, ${jobs.aiCreditAccounted},
            ${jobs.aiCreditReservationId}, ${jobs.aiCreditPricingRevision}, true)`,
        supportsActionAccounting
            ? undefined
            : sql`not (coalesce(${jobs.selectedExecutionSnapshot}, '{}'::jsonb) ? 'actionAccountingVersion')`,
    );
}

function dictionaryJobSnapshot(job: JobRow) {
    if (
        !job.aiCreditAccounted &&
        job.aiCreditReservationId === null &&
        job.aiCreditPricingRevision === null &&
        !(
            job.selectedExecutionSnapshot &&
            'actionAccountingVersion' in job.selectedExecutionSnapshot
        )
    ) {
        return null;
    }

    return requireJobActionSnapshot(job);
}

export function aiCreditJobValues(
    context: GenerationStoreContext,
    providerExecution: ProviderExecution,
) {
    if (!context.aiCreditEnforcementEnabled) {
        return {};
    }

    const pricing = providerExecution.snapshot?.creditPricing;
    if (!providerExecution.revisionId || !pricing) {
        throw new DictionaryGenerationNotAvailableError();
    }

    return {
        aiCreditAccounted: false,
        maxAttempts: 2,
        aiCreditInputCreditsPerMillionTokens:
            pricing.inputCreditsPerMillionTokens,
        aiCreditMaxCreditsPerAttempt: pricing.maxCreditsPerAttempt,
        aiCreditOutputCreditsPerMillionTokens:
            pricing.outputCreditsPerMillionTokens,
        aiCreditPricingRevision: pricing.revision,
    } as const;
}

export async function reserveDictionaryAction(
    context: Pick<GenerationStoreContext, 'aiCreditEnforcementEnabled'>,
    tx: Transaction,
    job: JobRow,
    at: Date,
) {
    const snapshot = dictionaryJobSnapshot(job);
    if (snapshot) {
        try {
            await reserveJobAction(tx, {
                id: job.id,
                requestKey: job.idempotencyKey,
                fingerprint: job.requestFingerprint,
                scope: `dictionary-generation:${job.kind}`,
                ownerId: job.ownerId,
                kind: 'dictionary-generation',
                snapshot,
                inputPayload: job.inputPayload,
                inputOverheadTokens: dictionaryActionInputOverhead(
                    job.inputPayload,
                ),
                at,
            });
        } catch (error) {
            if (error instanceof OperatorBudgetUnavailableError) {
                throw new DictionaryGenerationNotAvailableError();
            }

            if (error instanceof AiCreditInsufficientBalanceError) {
                throw new DictionaryAiCreditsExhaustedError();
            }

            throw error;
        }

        return;
    }

    if (context.aiCreditEnforcementEnabled) {
        throw new DictionaryGenerationNotAvailableError();
    }
}

export async function settleCurrentAiCreditAttempt(
    tx: Transaction,
    job: JobRow,
    input: {
        at: Date;
        providerUsage?: {
            inputTokens: number;
            outputTokens: number;
            cacheReadTokens?: number;
            cacheWriteTokens?: number;
        };
        outcome?: 'success' | 'stopped' | 'failure';
        terminal?: boolean;
    },
) {
    const snapshot = dictionaryJobSnapshot(job);
    if (snapshot) {
        await settleJobExecution(tx, {
            id: job.id,
            ownerId: job.ownerId,
            attempt: job.attemptCount,
            snapshot,
            outcome: input.outcome ?? 'failure',
            terminal: input.terminal !== false,
            dispatched: job.aiCreditProviderDispatchedAt !== null,
            ...(input.providerUsage ? { usage: input.providerUsage } : {}),
            at: input.at,
        });
    }
}
