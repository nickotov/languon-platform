import { type TextAiProviderUsage } from '../../../text-ai';
import {
    CardProposalGeneratorError,
    type CardProposalGenerator,
    type CardProposalGeneratorResponse,
} from '../ports/card-proposal-generator';
import {
    CardAuthoringProposalGeneratorError,
    type CardAuthoringProposalGenerator,
    type CardAuthoringProposalGeneratorResponse,
} from '../ports/card-authoring-proposal-generator';
import type { DictionaryGenerationProviderBudgetPolicy } from '../ports/dictionary-generation-provider-policy';
import { type PastedTermsProposalGenerator } from '../ports/pasted-terms-proposal-generator';
import type { DictionaryGenerationStore } from '../ports/dictionary-generation-store';
import { type ImportPairsProposalGenerator } from '../ports/import-pairs-proposal-generator';
import {
    dictionaryPastedTermsGenerationFormats,
    dictionaryImportPairsGenerationFormats,
    dictionarySingleCardGenerationFormats,
    parseDictionaryGenerationProposal,
} from '../../domain/generation';
import { dictionaryDocumentGenerationFormats } from '../../domain/document-ingestion';
import {
    dictionaryCardAuthoringGenerationFormats,
    dictionaryCardAuthoringProviderInput,
    type DictionaryCardAuthoringProviderInput,
    validateDictionaryCardAuthoringProviderDelta,
} from '../../domain/card-authoring';
import type { DictionaryDocumentGenerationExecutor } from '../dictionary-document-generation-executor';

import { hasGenerationFormat } from './generation-format';
import {
    generateImportPairsProposal,
    generatePastedTermsProposal,
} from './generate-batch-proposals';

export interface DictionaryGenerationProviders {
    cardAuthoringProvider?: CardAuthoringProposalGenerator;
    importPairsProvider?: ImportPairsProposalGenerator;
    pastedTermsProvider?: PastedTermsProposalGenerator;
    documentExecutor?: DictionaryDocumentGenerationExecutor;
    provider: CardProposalGenerator;
}

export function generateClaimedProposal(
    providers: DictionaryGenerationProviders,
    claim: NonNullable<Awaited<ReturnType<DictionaryGenerationStore['claim']>>>,
    signal: AbortSignal,
    markProviderDispatch: () => Promise<void>,
    onUsage: (usage: TextAiProviderUsage) => void,
    reportStage: NonNullable<
        Parameters<
            DictionaryDocumentGenerationExecutor['execute']
        >[0]['reportStage']
    >,
) {
    const afterDispatchMarked = async <T>(operation: () => Promise<T>) => {
        await markProviderDispatch();

        return operation();
    };

    if (
        hasGenerationFormat(
            claim.input,
            dictionaryCardAuthoringGenerationFormats,
        )
    ) {
        if (!providers.cardAuthoringProvider) {
            return Promise.reject(
                new CardAuthoringProposalGeneratorError('provider_unavailable'),
            );
        }

        const providerInput = dictionaryCardAuthoringProviderInput(claim.input);

        return afterDispatchMarked(() =>
            providers.cardAuthoringProvider!.generate({
                idempotencyKey: `${claim.id}/generate`,
                input: providerInput,
                providerBudget: claim.providerBudget,
                providerAttempt: {
                    jobId: claim.id,
                    attempt: claim.attempt,
                    workerId: claim.workerId,
                    fencingToken: String(claim.fencingToken),
                },
                providerExecution: claim.providerExecution ?? null,
                signal: signal,
            }),
        ).then((response) =>
            parseCardAuthoringGeneratorResponse(
                response,
                claim.providerBudget,
                providerInput,
                onUsage,
            ),
        );
    }

    if (
        hasGenerationFormat(claim.input, dictionaryImportPairsGenerationFormats)
    ) {
        if (!providers.importPairsProvider) {
            return Promise.reject(
                new CardProposalGeneratorError('provider_unavailable'),
            );
        }

        return afterDispatchMarked(() =>
            generateImportPairsProposal({
                claim,
                provider: providers.importPairsProvider!,
                signal: signal,
                onUsage: onUsage,
            }),
        );
    }

    if (
        hasGenerationFormat(claim.input, dictionaryPastedTermsGenerationFormats)
    ) {
        if (!providers.pastedTermsProvider) {
            return Promise.reject(
                new CardProposalGeneratorError('provider_unavailable'),
            );
        }

        return afterDispatchMarked(() =>
            generatePastedTermsProposal({
                claim,
                provider: providers.pastedTermsProvider!,
                signal: signal,
                onUsage: onUsage,
            }),
        );
    }

    if (
        hasGenerationFormat(claim.input, dictionarySingleCardGenerationFormats)
    ) {
        const providerInput = claim.input;

        return afterDispatchMarked(() =>
            providers.provider.generate({
                idempotencyKey: `${claim.id}/generate`,
                input: providerInput,
                providerBudget: claim.providerBudget,
                providerAttempt: {
                    jobId: claim.id,
                    attempt: claim.attempt,
                    workerId: claim.workerId,
                    fencingToken: String(claim.fencingToken),
                },
                providerExecution: claim.providerExecution ?? null,
                signal: signal,
            }),
        ).then((response) =>
            parseGeneratorResponse(response, claim.providerBudget),
        );
    }

    if (
        hasGenerationFormat(claim.input, dictionaryDocumentGenerationFormats) &&
        providers.documentExecutor
    ) {
        return providers.documentExecutor.execute({
            attempt: claim.attempt,
            fencingToken: claim.fencingToken,
            input: claim.input,
            jobId: claim.id,
            leaseDeadline: claim.leaseDeadline,
            markProviderDispatch,
            providerBudget: claim.providerBudget,
            providerExecution: claim.providerExecution ?? null,
            reportStage,
            signal: signal,
            workerId: claim.workerId,
        });
    }

    return Promise.reject(
        new CardProposalGeneratorError('provider_unavailable'),
    );
}

function parseGeneratorResponse(
    response: CardProposalGeneratorResponse,
    providerBudget: DictionaryGenerationProviderBudgetPolicy,
) {
    const result =
        'proposal' in response
            ? response
            : { proposal: response, usage: undefined };

    if (
        result.usage &&
        (!Number.isSafeInteger(result.usage.inputTokens) ||
            result.usage.inputTokens < 0 ||
            !Number.isSafeInteger(result.usage.outputTokens) ||
            result.usage.outputTokens < 0 ||
            result.usage.inputTokens >
                providerBudget.maxInputTokensPerAttempt ||
            result.usage.outputTokens >
                providerBudget.maxOutputTokensPerAttempt)
    ) {
        throw new CardProposalGeneratorError('invalid_model_output');
    }

    return {
        proposal: parseDictionaryGenerationProposal(result.proposal),
        usage: result.usage,
    };
}

function parseCardAuthoringGeneratorResponse(
    response: CardAuthoringProposalGeneratorResponse,
    providerBudget: DictionaryGenerationProviderBudgetPolicy,
    providerInput: DictionaryCardAuthoringProviderInput,
    onUsage: (usage: { inputTokens: number; outputTokens: number }) => void,
) {
    const result =
        'delta' in response ? response : { delta: response, usage: undefined };

    if (
        result.usage &&
        (!Number.isSafeInteger(result.usage.inputTokens) ||
            result.usage.inputTokens < 0 ||
            !Number.isSafeInteger(result.usage.outputTokens) ||
            result.usage.outputTokens < 0 ||
            result.usage.inputTokens >
                providerBudget.maxInputTokensPerAttempt ||
            result.usage.outputTokens >
                providerBudget.maxOutputTokensPerAttempt)
    ) {
        throw new CardAuthoringProposalGeneratorError('invalid_model_output');
    }

    if (result.usage) {
        onUsage(result.usage);
    }

    let proposal;
    try {
        proposal = validateDictionaryCardAuthoringProviderDelta(
            providerInput,
            result.delta,
        );
    } catch {
        throw new CardAuthoringProposalGeneratorError('invalid_model_output');
    }

    return {
        proposal,
        usage: result.usage,
    };
}
