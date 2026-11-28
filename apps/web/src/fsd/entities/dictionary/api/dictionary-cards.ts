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
    ownerRequest,
    idempotencyHeaders,
    queryString,
} from './dictionary-transport';

export const dictionaryCards = {
    listCards: (
        accessToken: string,
        dictionaryId: string,
        query: Partial<ListDictionaryCardsQuery> = {},
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/cards${queryString(query)}`,
            { responseSchema: ListDictionaryCardsResponseSchema, signal },
        ),
    previewDictionaryCardDeletion: (
        accessToken: string,
        dictionaryId: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/card-deletions/preview`,
            {
                responseSchema: DictionaryDeletionPreviewResponseSchema,
                signal,
            },
        ),
    deleteDictionaryCards: (
        accessToken: string,
        dictionaryId: string,
        body: DeleteDictionaryCardsRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/card-deletions`,
            {
                body,
                bodySchema: DeleteDictionaryCardsRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema: DictionaryDeletionReceiptResponseSchema,
                signal,
            },
        ),
    readCard: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/cards/${cardId}`,
            { responseSchema: DictionaryCardResponseSchema, signal },
        ),
    createCard: (
        accessToken: string,
        dictionaryId: string,
        body: CreateDictionaryCardRequest,
        signal?: AbortSignal,
    ) =>
        ownerRequest(accessToken, `/dictionaries/${dictionaryId}/cards`, {
            body,
            bodySchema: CreateDictionaryCardRequestSchema,
            method: 'POST',
            responseSchema: DictionaryCardResponseSchema,
            signal,
        }),
    updateCard: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        body: UpdateDictionaryCardRequest,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/cards/${cardId}`,
            {
                body,
                bodySchema: UpdateDictionaryCardRequestSchema,
                method: 'PATCH',
                responseSchema: DictionaryCardResponseSchema,
                signal,
            },
        ),
    setCardLifecycle: (
        accessToken: string,
        dictionaryId: string,
        cardId: string,
        lifecycle: DictionaryLifecycle,
        body: DictionaryCardLifecycleMutationRequest,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/cards/${cardId}/${lifecycle === 'archived' ? 'archive' : 'restore'}`,
            {
                body,
                bodySchema: DictionaryCardLifecycleMutationRequestSchema,
                method: 'POST',
                responseSchema: DictionaryCardResponseSchema,
                signal,
            },
        ),
    reorderCards: (
        accessToken: string,
        dictionaryId: string,
        body: ReorderDictionaryCardsRequest,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/cards/reorder`,
            {
                body,
                bodySchema: ReorderDictionaryCardsRequestSchema,
                method: 'POST',
                responseSchema: ReorderDictionaryCardsResponseSchema,
                signal,
            },
        ),
};
