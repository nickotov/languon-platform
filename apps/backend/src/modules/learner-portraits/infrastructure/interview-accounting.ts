import { InterviewAccountingError } from '../domain/interview-accounting-error';
import type { TextAiAvailabilityPolicy } from '../../text-ai';
import { authorizeActionAllowance } from '../../ai-credits/infrastructure/action-allowance-consent';
import {
    reviewedTextProviderBudget,
    providerAffordableOutputTokens,
    ProviderCostAdmissionUnavailableError,
} from '../../ai-credits';
import { OperatorBudgetUnavailableError } from '../../ai-credits';
import { parseFixed } from '../../ai-credits';
import { pinProviderPrice } from '../../ai-credits/infrastructure/persistence/drizzle/drizzle-provider-prices';
import {
    createInterviewActionAccounting,
    settleInterviewAction,
    usesActionAccounting,
} from './interview-action-accounting';
import { DrizzleActionAccountingParticipant } from '../../ai-credits/infrastructure/persistence/drizzle/drizzle-action-accounting-participant';
import {
    affordableActionOutput,
    maximumActionChargeNumerator,
    roundActionChargeMilli,
} from '../../ai-credits';
import { parseCreditMilli } from '../../ai-credits';
import { ensureActionBudgetDefault } from '../../text-ai/infrastructure/persistence/drizzle/action-budget-default';
import { DrizzleCapabilityPolicyParticipant } from '../../ai-credits/infrastructure/persistence/drizzle/drizzle-capability-policy-participant';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { databaseSchema } from '../../../infrastructure/database/schema';
import {
    lockTextAiCapacity,
    readTextAiCapacity,
    textAiProviderBudgetAllows,
} from '../../../infrastructure/text-ai/text-ai-capacity';
import { DrizzleAiCreditTransactionParticipant } from '../../ai-credits/infrastructure/persistence/drizzle/drizzle-ai-credit-participant';
import { AiCreditInsufficientBalanceError } from '../../ai-credits';
import { DrizzleTextAiAdmissionParticipant } from '../../text-ai/infrastructure/persistence/drizzle/text-ai-admission-participant';
import {
    defaultTextAiProviderBudgetPolicy,
    textAiProviderUsageCostMicros,
} from '../../text-ai/application/text-ai-provider-catalog';
import { TextAiSelectionUnavailableError } from '../../text-ai/application/text-ai-admission-participant';

import type { TutorAccountingPort } from '../../conversations';
import type { learnerPortraitInterviewOperationsTable as operations } from './persistence/drizzle/schema';
import type { InterviewOperation } from '../application/ports/interview-store';
import {
    interviewInputTokenLimit,
    INTERVIEW_MIN_OUTPUT_TOKENS,
    type InterviewExecution,
} from './ai/interview-request';

type Database = PostgresJsDatabase<typeof databaseSchema>;
type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];
export function createInterviewAdmission(options: {
    selectionPolicy: TextAiAvailabilityPolicy;
}) {
    const { selectionPolicy } = options;

    return async (
        tx: Transaction,
        operation: InterviewOperation,
        paidAcknowledged: boolean,
        now: Date,
        request?: { requestKey: string; fingerprint: string },
    ): Promise<Record<string, unknown>> => {
        await lockTextAiCapacity(tx);
        const chargingPolicy = await new DrizzleCapabilityPolicyParticipant(
            tx,
        ).pinAction({
            jobId: operation.id,
            jobKind: 'portrait-interview',
            ownerId: operation.ownerId,
            at: now,
        });
        const operatorFunded = chargingPolicy.funding === 'operator';
        if (!operatorFunded && !paidAcknowledged) {
            throw new InterviewAccountingError(
                'billing_notice_required',
                'Review the current interview credit notice before continuing.',
            );
        }

        const input = { ownerId: operation.ownerId, operationId: operation.id };
        const execution = await new DrizzleTextAiAdmissionParticipant(
            tx,
            selectionPolicy,
        )
            .resolve({
                userId: input.ownerId,
                format: 'portrait-interview:v1',
                now,
                legacyBudget: defaultTextAiProviderBudgetPolicy,
            })
            .catch((error: unknown) => {
                if (error instanceof TextAiSelectionUnavailableError) {
                    throw new InterviewAccountingError(
                        'model_unavailable',
                        'AI is unavailable right now. Try again later or edit your draft manually.',
                    );
                }

                throw error;
            });

        if (
            !execution.snapshot?.creditPricing ||
            !execution.snapshot.supportedFormats.includes(
                'portrait-interview:v1',
            )
        ) {
            throw new InterviewAccountingError(
                'model_unavailable',
                'AI is unavailable right now. Try again later or edit your draft manually.',
            );
        }

        if (
            !operatorFunded &&
            execution.snapshot.routingAuthority?.tariffPublished === false
        ) {
            throw new InterviewAccountingError(
                'model_unavailable',
                'AI is not configured for this action. Try again later.',
            );
        }

        if (
            execution.snapshot.perCallMaxOutputTokens <
            INTERVIEW_MIN_OUTPUT_TOKENS
        ) {
            throw new InterviewAccountingError(
                'model_unavailable',
                'AI cannot complete this interview response. Your draft is kept; try again later or edit manually.',
            );
        }

        const account = operatorFunded
            ? null
            : await new DrizzleAiCreditTransactionParticipant(
                  tx,
              ).accountSummary(input.ownerId, now);
        const inputTokenLimit = interviewInputTokenLimit(
            operation,
            execution.snapshot.perCallMaxInputTokens,
        );
        const capability = new DrizzleCapabilityPolicyParticipant(tx);
        const preference = await ensureActionBudgetDefault(
            tx,
            input.ownerId,
            now,
        );
        const settings = await capability.settings();
        const budget = preference?.maxCreditsPerAction ?? null;
        const funding = operatorFunded
            ? 'operator'
            : account?.policy.effectiveMode === 'unlimited'
              ? 'unlimited'
              : 'customer';
        const zeroCustomerTariff = [
            execution.snapshot.creditPricing.inputCreditsPerMillionTokens,
            execution.snapshot.creditPricing.outputCreditsPerMillionTokens,
            execution.snapshot.creditPricing
                .cachedInputCreditsPerMillionTokens ??
                execution.snapshot.creditPricing.inputCreditsPerMillionTokens,
        ].every((rate) => rate === 0);

        if (funding === 'customer' && !budget && !zeroCustomerTariff) {
            throw new InterviewAccountingError(
                'action_budget_unconfigured',
                'Configure an AI action budget before starting paid work.',
            );
        }

        const pinnedCandidate =
            execution.snapshot.routingAuthority?.candidates.find(
                (candidate) =>
                    candidate.snapshot.providerId ===
                        execution.snapshot.providerId &&
                    candidate.snapshot.modelId === execution.snapshot.modelId,
            );
        const providerPrice =
            pinnedCandidate?.providerPrice ??
            (await pinProviderPrice(tx, {
                providerId: execution.snapshot.providerId,
                modelId: execution.snapshot.modelId,
                meter: 'text-tokens',
                at: now,
            }));

        try {
            execution.budget = reviewedTextProviderBudget(
                providerPrice,
                execution.budget,
                { read: 'input-price-upper-bound', write: 'none' },
            );

            if (
                !settings.maxProviderCostUsdPerAction ||
                !settings.maxProviderCostUsdPerAccountDay ||
                !settings.maxProviderCostUsdPerDay
            ) {
                throw new OperatorBudgetUnavailableError(
                    'Operator spending limits must be configured.',
                );
            }

            const inputLimitTotal = Math.min(
                execution.budget.maxInputTokensPerAttempt,
                inputTokenLimit * 2,
            );

            execution.budget.maxCostMicrosPerAttempt = Math.min(
                execution.budget.maxCostMicrosPerAttempt,
                Number(parseFixed(settings.maxProviderCostUsdPerAction, 6)),
                textAiProviderUsageCostMicros(execution.budget, {
                    inputTokens: inputLimitTotal,
                    outputTokens: 10000,
                }) +
                    (execution.budget.inputCostMicrosPerMillionTokens > 0
                        ? 1
                        : 0) +
                    (execution.budget.outputCostMicrosPerMillionTokens > 0
                        ? 1
                        : 0),
            );
        } catch (error) {
            if (
                error instanceof ProviderCostAdmissionUnavailableError ||
                error instanceof OperatorBudgetUnavailableError
            ) {
                throw new InterviewAccountingError(
                    'model_unavailable',
                    'Reviewed provider pricing and operator spending limits must be configured before interviews are enabled.',
                );
            }

            throw error;
        }

        const tariff = {
            ...(execution.snapshot.creditPricing
                .cachedInputCreditsPerMillionTokens != null
                ? {
                      cachedInputCreditsPerMillionTokens: String(
                          execution.snapshot.creditPricing
                              .cachedInputCreditsPerMillionTokens,
                      ),
                  }
                : {}),
            inputCreditsPerMillionTokens: String(
                execution.snapshot.creditPricing.inputCreditsPerMillionTokens,
            ),
            outputCreditsPerMillionTokens: String(
                execution.snapshot.creditPricing.outputCreditsPerMillionTokens,
            ),
        };
        const plannedMaximumMilli = roundActionChargeMilli(
            maximumActionChargeNumerator(
                {
                    inputTokens: Math.min(
                        execution.budget.maxInputTokensPerAttempt,
                        inputTokenLimit * 2,
                    ),
                    outputTokens: Math.min(
                        10000,
                        execution.snapshot.perCallMaxOutputTokens,
                    ),
                },
                tariff,
            ),
        );
        const accepted = await authorizeActionAllowance(tx, {
            ownerId: operation.ownerId,
            scope: `portrait-interview:${operation.interviewId}`,
            requestKey: request?.requestKey ?? operation.id,
            fingerprint:
                request?.fingerprint ?? JSON.stringify(operation.input),
            authorization: {
                snapshot: execution.snapshot,
                chargingPolicy,
                budget,
                providerPrice,
                inputTokenLimit,
            },
            funding,
            tariff,
            budgetMilli: budget ? parseCreditMilli(budget) : 0n,
            maximumMilli: plannedMaximumMilli,
            inputTokens: inputTokenLimit,
            outputLimit: Math.min(
                10000,
                execution.snapshot.perCallMaxOutputTokens,
            ),
            providerBudget: execution.budget,
            at: now,
        }).catch((error: unknown) => {
            // Allowance admission can reject before a reservation is attempted.
            if (error instanceof AiCreditInsufficientBalanceError) {
                throw new InterviewAccountingError(
                    'credits_exhausted',
                    'You do not have enough AI credits for input and any output.',
                );
            }

            throw error;
        });
        const action = await new DrizzleActionAccountingParticipant(tx)
            .reserve({
                id: operation.id,
                ownerId: operation.ownerId,
                capability: 'portrait-interview',
                funding,
                policyVersion: chargingPolicy.version,
                tariff,
                budgetMilli: budget ? parseCreditMilli(budget) : 0n,
                holdMaximumMilli: accepted.holdMaximumMilli,
                outputLimit: accepted.outputLimit,
                operatorMaximumMicros: BigInt(
                    execution.budget.maxCostMicrosPerAttempt,
                ),
                at: now,
                deadlineAt: new Date(now.getTime() + 15 * 60_000),
            })
            .catch((error: unknown) => {
                if (error instanceof AiCreditInsufficientBalanceError) {
                    throw new InterviewAccountingError(
                        'credits_exhausted',
                        'You do not have enough AI credits for input and any output.',
                    );
                }

                if (error instanceof OperatorBudgetUnavailableError) {
                    throw new InterviewAccountingError(
                        'capacity_unavailable',
                        'The AI spending allowance is currently unavailable. Try again later.',
                    );
                }

                throw error;
            });
        const modelOutputLimit = Math.min(
            10_000,
            execution.snapshot.perCallMaxOutputTokens,
            action.outputLimit,
        );
        const creditOutputLimit =
            funding === 'customer'
                ? affordableActionOutput({
                      budgetMilli: action.heldMilli,
                      inputTokens: inputTokenLimit,
                      outputLimit: modelOutputLimit,
                      tariff,
                  })
                : modelOutputLimit;

        if (creditOutputLimit < 1) {
            throw new InterviewAccountingError(
                'credits_exhausted',
                'You do not have enough AI credits for input and any output.',
            );
        }

        const outputTokenLimit = providerAffordableOutputTokens({
            inputTokens: inputTokenLimit,
            outputLimit: creditOutputLimit,
            budget: execution.budget,
        });

        if (outputTokenLimit < 1) {
            throw new InterviewAccountingError(
                'capacity_unavailable',
                'The AI request exceeds the available execution allowance. Try again later.',
            );
        }

        const capacity = await readTextAiCapacity(tx, {
            actorId: input.ownerId,
            now,
            budget: execution.budget,
        });

        if (
            capacity.globalQueued >= 100 ||
            capacity.actorQueued >= 5 ||
            !textAiProviderBudgetAllows(
                capacity.providerUsage,
                true,
                execution.budget,
            )
        ) {
            throw new InterviewAccountingError(
                'capacity_unavailable',
                'AI capacity is currently unavailable. Try again later.',
            );
        }

        return {
            ...execution,
            chargingPolicy,
            actionAccountingVersion: 1,
            providerPrice,
            heldCreditsMilli: action.heldMilli.toString(),
            funding: action.funding,
            interviewInputTokenLimit: inputTokenLimit,
            interviewOutputTokenLimit: outputTokenLimit,
        };
    };
}

/** The operation fence surrounds dispatch; numerical settlement survives content deletion. */
export function createInterviewAccounting(input: {
    database: Database;
    withOperation<T>(work: (tx: Transaction) => Promise<T>): Promise<T>;
    ownerId: string;
    operationId: string;
    leaseToken?: string;
    execution: InterviewExecution;
}): TutorAccountingPort {
    if (!usesActionAccounting(input.execution)) {
        throw new Error('Current action accounting execution is required.');
    }

    return createInterviewActionAccounting({
        ...input,
        execution: input.execution,
        withTransaction: (work) => input.database.transaction(work),
    });
}

/** Lease recovery settles unknown dispatched calls once and never issues them again. */
export async function settleInterruptedInterviewCalls(
    tx: Transaction,
    turn: Pick<typeof operations.$inferSelect, 'id' | 'ownerId' | 'execution'> &
        Partial<
            Pick<
                typeof operations.$inferSelect,
                'cancelRequested' | 'errorCode'
            >
        >,
) {
    if (!usesActionAccounting(turn.execution)) {
        throw new Error('Current action accounting execution is required.');
    }

    await settleInterviewAction(
        tx,
        turn,
        turn.cancelRequested && turn.errorCode === 'explicit_stop'
            ? 'stopped'
            : 'failure',
        new Date(),
    );
}
