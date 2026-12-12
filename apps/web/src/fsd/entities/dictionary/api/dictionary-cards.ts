import {
    archiveDictionaryCard,
    createDictionaryCard,
    deleteDictionaryCards,
    listDictionaryCards,
    previewDictionaryCardDeletion,
    readDictionaryCard,
    reorderDictionaryCards,
    restoreDictionaryCard,
    updateDictionaryCard,
    type CreateDictionaryCardData,
    type UpdateDictionaryCardData,
} from '@languon/api-client-web';
import { generatedWebApi } from '@/fsd/shared/api/transport';
import {
    CreateDictionaryCardRequestSchema,
    DictionaryCardLifecycleMutationRequestSchema,
    DictionaryDeletionPreviewResponseSchema,
    DictionaryDeletionReceiptResponseSchema,
    DictionaryCardResponseSchema,
    DeleteDictionaryCardsRequestSchema,
    ListDictionaryCardsResponseSchema,
    ReorderDictionaryCardsRequestSchema,
    ReorderDictionaryCardsResponseSchema,
    UpdateDictionaryCardRequestSchema,
    type CreateDictionaryCardRequest,
    type DictionaryCardLifecycleMutationRequest,
    type DictionaryLifecycle,
    type DeleteDictionaryCardsRequest,
    type ListDictionaryCardsQuery,
    type ReorderDictionaryCardsRequest,
    type UpdateDictionaryCardRequest,
} from '@languon/contracts';
import {
    dictionaryQuery,
    requestGenerated,
    withoutUndefined,
} from './dictionary-transport';

function dictionaryCardCreateBody(
    body: CreateDictionaryCardRequest,
): CreateDictionaryCardData['body'] {
    const { values, ...fields } = CreateDictionaryCardRequestSchema.parse(body);

    return { ...withoutUndefined(fields), values: withoutUndefined(values) };
}

function dictionaryCardUpdateBody(
    body: UpdateDictionaryCardRequest,
): UpdateDictionaryCardData['body'] {
    const { values, overrides, ...fields } =
        UpdateDictionaryCardRequestSchema.parse(body);

    return {
        ...withoutUndefined(fields),
        ...(values === undefined ? {} : { values: withoutUndefined(values) }),
        ...(overrides === undefined
            ? {}
            : { overrides: withoutUndefined(overrides) }),
    };
}

export const dictionaryCards = {
    listCards: (
        accessToken: string,
        dictionaryId: string,
        query: Partial<ListDictionaryCardsQuery> = {},
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                listDictionaryCards({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    query: dictionaryQuery(query),
                }),
            ListDictionaryCardsResponseSchema,
            accessToken,
            signal,
        ),
    previewDictionaryCardDeletion: (
        accessToken: string,
        dictionaryId: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                previewDictionaryCardDeletion({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                }),
            DictionaryDeletionPreviewResponseSchema,
            accessToken,
            signal,
        ),
    deleteDictionaryCards: (
        accessToken: string,
        dictionaryId: string,
        body: DeleteDictionaryCardsRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                deleteDictionaryCards({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    body: DeleteDictionaryCardsRequestSchema.parse(body),
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            DictionaryDeletionReceiptResponseSchema,
            accessToken,
            signal,
        ),
    readCard: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                readDictionaryCard({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId, cardId },
                }),
            DictionaryCardResponseSchema,
            accessToken,
            signal,
        ),
    createCard: (
        accessToken: string,
        dictionaryId: string,
        body: CreateDictionaryCardRequest,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                createDictionaryCard({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    body: dictionaryCardCreateBody(body),
                }),
            DictionaryCardResponseSchema,
            accessToken,
            signal,
        ),
    updateCard: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        body: UpdateDictionaryCardRequest,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                updateDictionaryCard({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId, cardId },
                    body: dictionaryCardUpdateBody(body),
                }),
            DictionaryCardResponseSchema,
            accessToken,
            signal,
        ),
    setCardLifecycle: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        lifecycle: DictionaryLifecycle,
        body: DictionaryCardLifecycleMutationRequest,
        signal?: AbortSignal,
    ) => {
        const operation =
            lifecycle === 'archived'
                ? archiveDictionaryCard
                : restoreDictionaryCard;

        return requestGenerated(
            (options) =>
                operation({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId, cardId },
                    body: DictionaryCardLifecycleMutationRequestSchema.parse(
                        body,
                    ),
                }),
            DictionaryCardResponseSchema,
            accessToken,
            signal,
        );
    },
    reorderCards: (
        accessToken: string,
        dictionaryId: string,
        body: ReorderDictionaryCardsRequest,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                reorderDictionaryCards({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    body: ReorderDictionaryCardsRequestSchema.parse(body),
                }),
            ReorderDictionaryCardsResponseSchema,
            accessToken,
            signal,
        ),
};
