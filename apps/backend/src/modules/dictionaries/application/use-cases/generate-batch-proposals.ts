import {
    sumTextAiProviderUsage,
    type TextAiProviderUsage,
} from '../../../text-ai';
import { CardProposalGeneratorError } from '../ports/card-proposal-generator';
import { dictionaryGenerationProviderUsageCostMicros } from '../ports/dictionary-generation-provider-policy';
import {
    dictionaryPastedTermsGenerationMinimumOutputTokensPerAttempt,
    type PastedTermsProposalGenerator,
} from '../ports/pasted-terms-proposal-generator';
import type { DictionaryGenerationStore } from '../ports/dictionary-generation-store';
import {
    dictionaryImportPairsGenerationMinimumOutputTokensPerAttempt,
    type ImportPairsProposalGenerator,
} from '../ports/import-pairs-proposal-generator';
import {
    dictionaryPastedTermsGenerationFormats,
    dictionaryImportPairsGenerationFormats,
} from '../../domain/generation';
import {
    chunkDictionaryBatchGenerationRows,
    dictionaryBatchGenerationLimits,
    parseDictionaryImportPairsGenerationProposal,
    parseDictionaryBatchGenerationProposal,
} from '../../domain/batch-generation';
import { hasGenerationFormat } from './generation-format';
export async function generatePastedTermsProposal(input: {
    claim: Awaited<ReturnType<DictionaryGenerationStore['claim']>> & {};
    provider: PastedTermsProposalGenerator;
    signal: AbortSignal;
    onUsage?(usage: TextAiProviderUsage): void;
}) {
    const claimedInput = input.claim.input;
    if (
        !hasGenerationFormat(
            claimedInput,
            dictionaryPastedTermsGenerationFormats,
        )
    ) {
        throw new CardProposalGeneratorError('invalid_model_output');
    }

    const chunks = chunkDictionaryBatchGenerationRows(claimedInput.rows);
    if (
        input.claim.providerBudget.maxOutputTokensPerAttempt <
        (dictionaryPastedTermsGenerationMinimumOutputTokensPerAttempt /
            dictionaryBatchGenerationLimits.maximumRows) *
            dictionaryBatchGenerationLimits.chunkRows *
            chunks.length
    ) {
        throw new CardProposalGeneratorError('invalid_model_output');
    }

    const candidates: ReturnType<
        typeof parseDictionaryBatchGenerationProposal
    >['candidates'] = [];
    const failures: ReturnType<
        typeof parseDictionaryBatchGenerationProposal
    >['failures'] = [];
    let totalUsage: TextAiProviderUsage | undefined;
    let inputTokens = 0;
    let outputTokens = 0;
    let costMicros = 0;

    for (const [chunkIndex, rows] of chunks.entries()) {
        const remainingChunks = chunks.length - chunkIndex;
        const remainingInputTokens =
            input.claim.providerBudget.maxInputTokensPerAttempt - inputTokens;
        const remainingOutputTokens =
            input.claim.providerBudget.maxOutputTokensPerAttempt - outputTokens;
        const remainingCostMicros =
            input.claim.providerBudget.maxCostMicrosPerAttempt - costMicros;
        const providerBudget = {
            ...input.claim.providerBudget,
            maxCostMicrosPerAttempt: Math.floor(
                remainingCostMicros / remainingChunks,
            ),
            maxInputTokensPerAttempt: Math.floor(
                remainingInputTokens / remainingChunks,
            ),
            maxOutputTokensPerAttempt: Math.floor(
                remainingOutputTokens / remainingChunks,
            ),
        };
        const response = await input.provider.generate({
            idempotencyKey: `${input.claim.id}/generate/chunk/${chunkIndex + 1}-of-${chunks.length}`,
            input: { ...claimedInput, rows },
            providerBudget,
            providerAttempt: {
                jobId: input.claim.id,
                attempt: input.claim.attempt,
                workerId: input.claim.workerId,
                fencingToken: String(input.claim.fencingToken),
            },
            providerExecution:
                input.claim.providerExecution &&
                'actionAccountingVersion' in input.claim.providerExecution
                    ? {
                          ...input.claim.providerExecution,
                          aggregateBudget: providerBudget,
                      }
                    : (input.claim.providerExecution ?? null),
            signal: input.signal,
        });

        totalUsage = sumTextAiProviderUsage(totalUsage, response.usage);
        input.onUsage?.(totalUsage);
        inputTokens += response.usage.inputTokens;
        outputTokens += response.usage.outputTokens;
        costMicros += dictionaryGenerationProviderUsageCostMicros(
            input.claim.providerBudget,
            response.usage,
        );

        if (
            inputTokens > input.claim.providerBudget.maxInputTokensPerAttempt ||
            outputTokens >
                input.claim.providerBudget.maxOutputTokensPerAttempt ||
            costMicros > input.claim.providerBudget.maxCostMicrosPerAttempt
        ) {
            throw new CardProposalGeneratorError('invalid_model_output');
        }

        candidates.push(...response.proposal.candidates);
        failures.push(...response.proposal.failures);
    }

    return {
        proposal: parseDictionaryBatchGenerationProposal({
            candidates: candidates.sort(
                (left, right) => left.rowIndex - right.rowIndex,
            ),
            failures: failures.sort(
                (left, right) => left.rowIndex - right.rowIndex,
            ),
            warnings: [],
        }),
        usage: totalUsage ?? { inputTokens, outputTokens },
    };
}

export async function generateImportPairsProposal(input: {
    claim: Awaited<ReturnType<DictionaryGenerationStore['claim']>> & {};
    provider: ImportPairsProposalGenerator;
    signal: AbortSignal;
    onUsage?(usage: TextAiProviderUsage): void;
}) {
    const claimedInput = input.claim.input;
    if (
        !hasGenerationFormat(
            claimedInput,
            dictionaryImportPairsGenerationFormats,
        )
    ) {
        throw new CardProposalGeneratorError('invalid_model_output');
    }

    const chunks = Array.from(
        {
            length: Math.ceil(
                claimedInput.rows.length /
                    dictionaryBatchGenerationLimits.chunkRows,
            ),
        },
        (_, index) =>
            claimedInput.rows.slice(
                index * dictionaryBatchGenerationLimits.chunkRows,
                (index + 1) * dictionaryBatchGenerationLimits.chunkRows,
            ),
    );

    if (
        input.claim.providerBudget.maxOutputTokensPerAttempt <
        (dictionaryImportPairsGenerationMinimumOutputTokensPerAttempt /
            dictionaryBatchGenerationLimits.maximumRows) *
            dictionaryBatchGenerationLimits.chunkRows *
            chunks.length
    ) {
        throw new CardProposalGeneratorError('invalid_model_output');
    }

    const candidates: Awaited<
        ReturnType<ImportPairsProposalGenerator['generate']>
    >['proposal']['candidates'] = [];
    const failures: Awaited<
        ReturnType<ImportPairsProposalGenerator['generate']>
    >['proposal']['failures'] = [];
    const warnings: Awaited<
        ReturnType<ImportPairsProposalGenerator['generate']>
    >['proposal']['warnings'] = [];
    let totalUsage: TextAiProviderUsage | undefined;
    let inputTokens = 0;
    let outputTokens = 0;
    let costMicros = 0;
    for (const [chunkIndex, rows] of chunks.entries()) {
        const remainingChunks = chunks.length - chunkIndex;
        const providerBudget = {
            ...input.claim.providerBudget,
            maxCostMicrosPerAttempt: Math.floor(
                (input.claim.providerBudget.maxCostMicrosPerAttempt -
                    costMicros) /
                    remainingChunks,
            ),
            maxInputTokensPerAttempt: Math.floor(
                (input.claim.providerBudget.maxInputTokensPerAttempt -
                    inputTokens) /
                    remainingChunks,
            ),
            maxOutputTokensPerAttempt: Math.floor(
                (input.claim.providerBudget.maxOutputTokensPerAttempt -
                    outputTokens) /
                    remainingChunks,
            ),
        };
        const response = await input.provider.generate({
            idempotencyKey: `${input.claim.id}/generate/import-chunk/${chunkIndex + 1}-of-${chunks.length}`,
            input: { ...claimedInput, rows },
            providerBudget,
            providerAttempt: {
                jobId: input.claim.id,
                attempt: input.claim.attempt,
                workerId: input.claim.workerId,
                fencingToken: String(input.claim.fencingToken),
            },
            providerExecution:
                input.claim.providerExecution &&
                'actionAccountingVersion' in input.claim.providerExecution
                    ? {
                          ...input.claim.providerExecution,
                          aggregateBudget: providerBudget,
                      }
                    : (input.claim.providerExecution ?? null),
            signal: input.signal,
        });

        totalUsage = sumTextAiProviderUsage(totalUsage, response.usage);
        input.onUsage?.(totalUsage);
        inputTokens += response.usage.inputTokens;
        outputTokens += response.usage.outputTokens;
        costMicros += dictionaryGenerationProviderUsageCostMicros(
            input.claim.providerBudget,
            response.usage,
        );

        if (
            inputTokens > input.claim.providerBudget.maxInputTokensPerAttempt ||
            outputTokens >
                input.claim.providerBudget.maxOutputTokensPerAttempt ||
            costMicros > input.claim.providerBudget.maxCostMicrosPerAttempt
        ) {
            throw new CardProposalGeneratorError('invalid_model_output');
        }

        candidates.push(...response.proposal.candidates);
        failures.push(...response.proposal.failures);
        warnings.push(...response.proposal.warnings);
    }

    return {
        proposal: parseDictionaryImportPairsGenerationProposal({
            candidates: candidates.sort(
                (left, right) => left.rowIndex - right.rowIndex,
            ),
            failures: failures.sort(
                (left, right) => left.rowIndex - right.rowIndex,
            ),
            warnings: warnings.sort(
                (left, right) => left.rowIndex - right.rowIndex,
            ),
        }),
        usage: totalUsage ?? { inputTokens, outputTokens },
    };
}
