import { sql } from 'drizzle-orm';
import { settleCurrentAiCreditAttempt } from './generation-accounting';
import { ProviderCostAdmissionUnavailableError } from '../../../../ai-credits';
import { OperatorBudgetUnavailableError } from '../../../../ai-credits';
import { prepareJobAction } from '../../../../ai-credits/transactions';
import { TextAiSelectionUnavailableError } from '../../../../text-ai/application/text-ai-admission-participant';
import {
    findTextAiModel,
    textAiExecutionLimits,
} from '../../../../text-ai/application/text-ai-provider-catalog';
import { DrizzleTextAiAdmissionParticipant } from '../../../../text-ai/infrastructure/persistence/drizzle/text-ai-admission-participant';
import { DictionaryGenerationNotAvailableError } from '../../../application/dictionary-errors';
import type {
    DictionaryDocumentPersistenceContext,
    DocumentJobRow,
    Transaction,
} from './dictionary-document-context';

export async function activeProviderExecution(
    context: DictionaryDocumentPersistenceContext,
    tx: Transaction,
    ownerId: string,
    format: string,
    now: Date,
) {
    try {
        const execution = await new DrizzleTextAiAdmissionParticipant(
            tx,
            context.selectionPolicy,
        ).resolve({
            userId: ownerId,
            format,
            now,
            legacyBudget: context.providerBudget,
        });

        if (context.aiCreditEnforcementEnabled && !execution.snapshot) {
            throw new DictionaryGenerationNotAvailableError();
        }

        if (context.aiCreditEnforcementEnabled && execution.snapshot) {
            const model = findTextAiModel(
                execution.snapshot.providerId,
                execution.snapshot.modelId,
            );

            if (!model) {
                throw new DictionaryGenerationNotAvailableError();
            }

            execution.snapshot = {
                ...execution.snapshot,
                ...textAiExecutionLimits(model, [format]),
                supportedFormats: [format],
            };

            execution.snapshot = await prepareJobAction(
                tx,
                ownerId,
                'dictionary-generation',
                execution.snapshot,
                now,
            );

            execution.budget = execution.snapshot.aggregateBudget;
            execution.selectionVersion = 1;
        }

        return execution;
    } catch (error) {
        if (
            error instanceof TextAiSelectionUnavailableError ||
            error instanceof OperatorBudgetUnavailableError ||
            error instanceof ProviderCostAdmissionUnavailableError
        ) {
            throw new DictionaryGenerationNotAvailableError();
        }

        throw error;
    }
}

export async function settleAiCreditAttempt(
    tx: Transaction,
    job: DocumentJobRow,
    at: Date,
    providerUsage?: {
        inputTokens: number;
        outputTokens: number;
        cacheReadTokens?: number;
        cacheWriteTokens?: number;
    },
    outcome: 'success' | 'failure' = 'failure',
    terminal = true,
) {
    return settleCurrentAiCreditAttempt(tx, job, {
        at,
        ...(providerUsage ? { providerUsage } : {}),
        outcome,
        terminal,
    });
}

export async function enableAiCreditSettlement(tx: Transaction): Promise<void> {
    await tx.execute(
        sql`select set_config('languon.ai_credit_settlement_revision', '1', true)`,
    );
}
