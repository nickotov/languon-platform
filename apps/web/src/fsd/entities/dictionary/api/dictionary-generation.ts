import {
    AcceptDictionaryGenerationJobRequestSchema,
    AcceptDictionaryGenerationJobResponseSchema,
    EnqueueDictionaryCardAuthoringGenerationRequestSchema,
    EnqueueDictionaryCardAuthoringGenerationResponseSchema,
    EnqueueDictionaryCardAuthoringUpdateGenerationRequestSchema,
    CancelDictionaryGenerationJobRequestSchema,
    CancelDictionaryGenerationJobResponseSchema,
    DictionaryGenerationJobIdParamsSchema,
    DictionaryGenerationJobResponseSchema,
    DiscardDictionaryGenerationJobRequestSchema,
    DiscardDictionaryGenerationJobResponseSchema,
    EnqueueDictionaryCardGenerationRequestSchema,
    EnqueueDictionaryCardGenerationResponseSchema,
    EnqueueDictionaryPastedTermsGenerationRequestSchema,
    EnqueueDictionaryPastedTermsGenerationResponseSchema,
    ReadLatestDictionaryCardGenerationResponseSchema,
    ReadDictionaryGenerationCapabilitiesResponseSchema,
    RegenerateDictionaryGenerationJobRequestSchema,
    RegenerateDictionaryGenerationJobResponseSchema,
    RegenerateDictionaryCardAuthoringGenerationRequestSchema,
    RegenerateDictionaryCardAuthoringGenerationResponseSchema,
    RetryDictionaryDocumentTermsGenerationRequestSchema,
    RetryDictionaryDocumentTermsGenerationResponseSchema,
    RetryDictionaryImportPairsGenerationRequestSchema,
    RetryDictionaryImportPairsGenerationResponseSchema,
    RetryDictionaryPastedTermsGenerationRequestSchema,
    RetryDictionaryPastedTermsGenerationResponseSchema,
    type AcceptDictionaryGenerationJobRequest,
    type CancelDictionaryGenerationJobRequest,
    type DiscardDictionaryGenerationJobRequest,
    type EnqueueDictionaryCardGenerationRequest,
    type EnqueueDictionaryCardAuthoringGenerationRequest,
    type EnqueueDictionaryCardAuthoringUpdateGenerationRequest,
    type EnqueueDictionaryPastedTermsGenerationRequest,
    type RegenerateDictionaryGenerationJobRequest,
    type RegenerateDictionaryCardAuthoringGenerationRequest,
    type RetryDictionaryDocumentTermsGenerationRequest,
    type RetryDictionaryImportPairsGenerationRequest,
    type RetryDictionaryPastedTermsGenerationRequest,
} from '@languon/contracts';
import {
    type ResponseSchema,
    ownerRequest,
    idempotencyHeaders,
} from './dictionary-transport';

function generationJobAction<TBody, TResponse>(
    accessToken: string,
    jobId: string,
    action: 'accept' | 'cancel' | 'discard',
    body: TBody,
    bodySchema: { parse(value: unknown): TBody },
    responseSchema: ResponseSchema<TResponse>,
    signal?: AbortSignal,
) {
    const parsed = DictionaryGenerationJobIdParamsSchema.parse({ jobId });

    return ownerRequest(
        accessToken,
        `/dictionary-generation-jobs/${parsed.jobId}/${action}`,
        {
            body,
            bodySchema,
            method: 'POST',
            responseSchema,
            signal,
        },
    );
}

export const dictionaryGeneration = {
    readGenerationCapabilities: (accessToken: string, signal?: AbortSignal) =>
        ownerRequest(accessToken, '/dictionary-generation-capabilities', {
            responseSchema: ReadDictionaryGenerationCapabilitiesResponseSchema,
            signal,
        }),
    enqueueCardGeneration: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        body: EnqueueDictionaryCardGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/cards/${cardId}/generations`,
            {
                body,
                bodySchema: EnqueueDictionaryCardGenerationRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema: EnqueueDictionaryCardGenerationResponseSchema,
                signal,
            },
        ),
    enqueueCardAuthoringGeneration: (
        accessToken: string,
        dictionaryId: string,
        body: EnqueueDictionaryCardAuthoringGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/card-authoring-generations`,
            {
                body,
                bodySchema:
                    EnqueueDictionaryCardAuthoringGenerationRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema:
                    EnqueueDictionaryCardAuthoringGenerationResponseSchema,
                signal,
            },
        ),
    enqueueCardAuthoringUpdateGeneration: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        body: EnqueueDictionaryCardAuthoringUpdateGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/cards/${cardId}/card-authoring-generations`,
            {
                body,
                bodySchema:
                    EnqueueDictionaryCardAuthoringUpdateGenerationRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema:
                    EnqueueDictionaryCardAuthoringGenerationResponseSchema,
                signal,
            },
        ),
    enqueuePastedTermsGeneration: (
        accessToken: string,
        dictionaryId: string,
        body: EnqueueDictionaryPastedTermsGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/batch-generations`,
            {
                body,
                bodySchema: EnqueueDictionaryPastedTermsGenerationRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema:
                    EnqueueDictionaryPastedTermsGenerationResponseSchema,
                signal,
            },
        ),
    retryPastedTermsGeneration: (
        accessToken: string,
        jobId: string,
        body: RetryDictionaryPastedTermsGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const parsed = DictionaryGenerationJobIdParamsSchema.parse({ jobId });

        return ownerRequest(
            accessToken,
            `/dictionary-generation-jobs/${parsed.jobId}/retry-pasted-terms`,
            {
                body,
                bodySchema: RetryDictionaryPastedTermsGenerationRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema:
                    RetryDictionaryPastedTermsGenerationResponseSchema,
                signal,
            },
        );
    },
    retryDocumentTermsGeneration: (
        accessToken: string,
        jobId: string,
        body: RetryDictionaryDocumentTermsGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const parsed = DictionaryGenerationJobIdParamsSchema.parse({ jobId });

        return ownerRequest(
            accessToken,
            `/dictionary-generation-jobs/${parsed.jobId}/retry-document-terms`,
            {
                body,
                bodySchema: RetryDictionaryDocumentTermsGenerationRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema:
                    RetryDictionaryDocumentTermsGenerationResponseSchema,
                signal,
            },
        );
    },
    retryImportPairsGeneration: (
        accessToken: string,
        jobId: string,
        body: RetryDictionaryImportPairsGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const parsed = DictionaryGenerationJobIdParamsSchema.parse({ jobId });

        return ownerRequest(
            accessToken,
            `/dictionary-generation-jobs/${parsed.jobId}/retry-import-pairs`,
            {
                body,
                bodySchema: RetryDictionaryImportPairsGenerationRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema:
                    RetryDictionaryImportPairsGenerationResponseSchema,
                signal,
            },
        );
    },
    regenerateCardAuthoringGeneration: (
        accessToken: string,
        jobId: string,
        body: RegenerateDictionaryCardAuthoringGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const parsed = DictionaryGenerationJobIdParamsSchema.parse({ jobId });

        return ownerRequest(
            accessToken,
            `/dictionary-generation-jobs/${parsed.jobId}/regenerate-card-authoring`,
            {
                body,
                bodySchema:
                    RegenerateDictionaryCardAuthoringGenerationRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema:
                    RegenerateDictionaryCardAuthoringGenerationResponseSchema,
                signal,
            },
        );
    },
    readLatestCardGeneration: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/cards/${cardId}/generations/latest`,
            {
                responseSchema:
                    ReadLatestDictionaryCardGenerationResponseSchema,
                signal,
            },
        ),
    readGenerationJob: (
        accessToken: string,
        jobId: string,
        signal?: AbortSignal,
    ) => {
        const parsed = DictionaryGenerationJobIdParamsSchema.parse({ jobId });

        return ownerRequest(
            accessToken,
            `/dictionary-generation-jobs/${parsed.jobId}`,
            { responseSchema: DictionaryGenerationJobResponseSchema, signal },
        );
    },
    cancelGenerationJob: (
        accessToken: string,
        jobId: string,
        body: CancelDictionaryGenerationJobRequest = {},
        signal?: AbortSignal,
    ) =>
        generationJobAction(
            accessToken,
            jobId,
            'cancel',
            body,
            CancelDictionaryGenerationJobRequestSchema,
            CancelDictionaryGenerationJobResponseSchema,
            signal,
        ),
    discardGenerationJob: (
        accessToken: string,
        jobId: string,
        body: DiscardDictionaryGenerationJobRequest = {},
        signal?: AbortSignal,
    ) =>
        generationJobAction(
            accessToken,
            jobId,
            'discard',
            body,
            DiscardDictionaryGenerationJobRequestSchema,
            DiscardDictionaryGenerationJobResponseSchema,
            signal,
        ),
    acceptGenerationJob: (
        accessToken: string,
        jobId: string,
        body: AcceptDictionaryGenerationJobRequest,
        signal?: AbortSignal,
    ) =>
        generationJobAction(
            accessToken,
            jobId,
            'accept',
            body,
            AcceptDictionaryGenerationJobRequestSchema,
            AcceptDictionaryGenerationJobResponseSchema,
            signal,
        ),
    regenerateGenerationJob: (
        accessToken: string,
        jobId: string,
        body: RegenerateDictionaryGenerationJobRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const parsed = DictionaryGenerationJobIdParamsSchema.parse({ jobId });

        return ownerRequest(
            accessToken,
            `/dictionary-generation-jobs/${parsed.jobId}/regenerate`,
            {
                body,
                bodySchema: RegenerateDictionaryGenerationJobRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema: RegenerateDictionaryGenerationJobResponseSchema,
                signal,
            },
        );
    },
};
