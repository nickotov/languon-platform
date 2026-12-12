import { prepareGeneratedJsonBody } from '@languon/browser-auth';
import {
    acceptDictionaryGenerationJob,
    cancelDictionaryGenerationJob,
    discardDictionaryGenerationJob,
    enqueueDictionaryCardAuthoring,
    enqueueDictionaryCardAuthoringUpdate,
    enqueueDictionaryCardGeneration,
    enqueueDictionaryPastedTerms,
    readDictionaryGenerationCapabilities,
    readDictionaryGenerationJob,
    readLatestDictionaryCardGeneration,
    regenerateDictionaryCardAuthoring,
    regenerateDictionaryGenerationJob,
    retryDictionaryDocumentTerms,
    retryDictionaryImportPairs,
    retryDictionaryPastedTerms,
} from '@languon/api-client-web';
import { generatedWebApi } from '@/fsd/shared/api/transport';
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
import { requestGenerated } from './dictionary-transport';

export const dictionaryGeneration = {
    readGenerationCapabilities: (accessToken: string, signal?: AbortSignal) =>
        requestGenerated(
            (options) =>
                readDictionaryGenerationCapabilities({
                    ...options,
                    client: generatedWebApi,
                }),
            ReadDictionaryGenerationCapabilitiesResponseSchema,
            accessToken,
            signal,
        ),
    enqueueCardGeneration: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        body: EnqueueDictionaryCardGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            EnqueueDictionaryCardGenerationRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                enqueueDictionaryCardGeneration({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId, cardId },
                    body: payload,
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            EnqueueDictionaryCardGenerationResponseSchema,
            accessToken,
            signal,
        );
    },
    enqueueCardAuthoringGeneration: (
        accessToken: string,
        dictionaryId: string,
        body: EnqueueDictionaryCardAuthoringGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            EnqueueDictionaryCardAuthoringGenerationRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                enqueueDictionaryCardAuthoring({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    body: payload,
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            EnqueueDictionaryCardAuthoringGenerationResponseSchema,
            accessToken,
            signal,
        );
    },
    enqueueCardAuthoringUpdateGeneration: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        body: EnqueueDictionaryCardAuthoringUpdateGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            EnqueueDictionaryCardAuthoringUpdateGenerationRequestSchema.parse(
                body,
            ),
        );

        return requestGenerated(
            (options) =>
                enqueueDictionaryCardAuthoringUpdate({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId, cardId },
                    body: payload,
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            EnqueueDictionaryCardAuthoringGenerationResponseSchema,
            accessToken,
            signal,
        );
    },
    enqueuePastedTermsGeneration: (
        accessToken: string,
        dictionaryId: string,
        body: EnqueueDictionaryPastedTermsGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            EnqueueDictionaryPastedTermsGenerationRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                enqueueDictionaryPastedTerms({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    body: payload,
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            EnqueueDictionaryPastedTermsGenerationResponseSchema,
            accessToken,
            signal,
        );
    },
    retryPastedTermsGeneration: (
        accessToken: string,
        jobId: string,
        body: RetryDictionaryPastedTermsGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const path = DictionaryGenerationJobIdParamsSchema.parse({ jobId });
        const payload = prepareGeneratedJsonBody(
            RetryDictionaryPastedTermsGenerationRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                retryDictionaryPastedTerms({
                    ...options,
                    client: generatedWebApi,
                    path,
                    body: payload,
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            RetryDictionaryPastedTermsGenerationResponseSchema,
            accessToken,
            signal,
        );
    },
    retryDocumentTermsGeneration: (
        accessToken: string,
        jobId: string,
        body: RetryDictionaryDocumentTermsGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const path = DictionaryGenerationJobIdParamsSchema.parse({ jobId });
        const payload = prepareGeneratedJsonBody(
            RetryDictionaryDocumentTermsGenerationRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                retryDictionaryDocumentTerms({
                    ...options,
                    client: generatedWebApi,
                    path,
                    body: payload,
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            RetryDictionaryDocumentTermsGenerationResponseSchema,
            accessToken,
            signal,
        );
    },
    retryImportPairsGeneration: (
        accessToken: string,
        jobId: string,
        body: RetryDictionaryImportPairsGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const path = DictionaryGenerationJobIdParamsSchema.parse({ jobId });
        const payload = prepareGeneratedJsonBody(
            RetryDictionaryImportPairsGenerationRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                retryDictionaryImportPairs({
                    ...options,
                    client: generatedWebApi,
                    path,
                    body: payload,
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            RetryDictionaryImportPairsGenerationResponseSchema,
            accessToken,
            signal,
        );
    },
    regenerateCardAuthoringGeneration: (
        accessToken: string,
        jobId: string,
        body: RegenerateDictionaryCardAuthoringGenerationRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const path = DictionaryGenerationJobIdParamsSchema.parse({ jobId });
        const payload = prepareGeneratedJsonBody(
            RegenerateDictionaryCardAuthoringGenerationRequestSchema.parse(
                body,
            ),
        );

        return requestGenerated(
            (options) =>
                regenerateDictionaryCardAuthoring({
                    ...options,
                    client: generatedWebApi,
                    path,
                    body: payload,
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            RegenerateDictionaryCardAuthoringGenerationResponseSchema,
            accessToken,
            signal,
        );
    },
    readLatestCardGeneration: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                readLatestDictionaryCardGeneration({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId, cardId },
                }),
            ReadLatestDictionaryCardGenerationResponseSchema,
            accessToken,
            signal,
        ),
    readGenerationJob: (
        accessToken: string,
        jobId: string,
        signal?: AbortSignal,
    ) => {
        const path = DictionaryGenerationJobIdParamsSchema.parse({ jobId });

        return requestGenerated(
            (options) =>
                readDictionaryGenerationJob({
                    ...options,
                    client: generatedWebApi,
                    path,
                }),
            DictionaryGenerationJobResponseSchema,
            accessToken,
            signal,
        );
    },
    cancelGenerationJob: (
        accessToken: string,
        jobId: string,
        body: CancelDictionaryGenerationJobRequest = {},
        signal?: AbortSignal,
    ) => {
        const path = DictionaryGenerationJobIdParamsSchema.parse({ jobId });
        const payload = prepareGeneratedJsonBody(
            CancelDictionaryGenerationJobRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                cancelDictionaryGenerationJob({
                    ...options,
                    client: generatedWebApi,
                    path,
                    body: payload,
                }),
            CancelDictionaryGenerationJobResponseSchema,
            accessToken,
            signal,
        );
    },
    discardGenerationJob: (
        accessToken: string,
        jobId: string,
        body: DiscardDictionaryGenerationJobRequest = {},
        signal?: AbortSignal,
    ) => {
        const path = DictionaryGenerationJobIdParamsSchema.parse({ jobId });
        const payload = prepareGeneratedJsonBody(
            DiscardDictionaryGenerationJobRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                discardDictionaryGenerationJob({
                    ...options,
                    client: generatedWebApi,
                    path,
                    body: payload,
                }),
            DiscardDictionaryGenerationJobResponseSchema,
            accessToken,
            signal,
        );
    },
    acceptGenerationJob: (
        accessToken: string,
        jobId: string,
        body: AcceptDictionaryGenerationJobRequest,
        signal?: AbortSignal,
    ) => {
        const path = DictionaryGenerationJobIdParamsSchema.parse({ jobId });
        const payload = prepareGeneratedJsonBody(
            AcceptDictionaryGenerationJobRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                acceptDictionaryGenerationJob({
                    ...options,
                    client: generatedWebApi,
                    path,
                    body: payload,
                }),
            AcceptDictionaryGenerationJobResponseSchema,
            accessToken,
            signal,
        );
    },
    regenerateGenerationJob: (
        accessToken: string,
        jobId: string,
        body: RegenerateDictionaryGenerationJobRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const path = DictionaryGenerationJobIdParamsSchema.parse({ jobId });
        const payload = prepareGeneratedJsonBody(
            RegenerateDictionaryGenerationJobRequestSchema.parse(body),
        );

        return requestGenerated(
            (options) =>
                regenerateDictionaryGenerationJob({
                    ...options,
                    client: generatedWebApi,
                    path,
                    body: payload,
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            RegenerateDictionaryGenerationJobResponseSchema,
            accessToken,
            signal,
        );
    },
};
