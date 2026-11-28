import { shareKeyHeaders } from '@/fsd/shared/api/transport';
import {
    DictionaryShareKeySchema,
    ForkSharedDictionaryRequestSchema,
    ForkSharedDictionaryResponseSchema,
    ListSharedDictionaryQuerySchema,
    RotateDictionaryShareKeyRequestSchema,
    RotateDictionaryShareKeyResponseSchema,
    SharedDictionaryResponseSchema,
    SharedDictionaryParamsSchema,
    type ForkSharedDictionaryRequest,
    type ListSharedDictionaryQuery,
    type RotateDictionaryShareKeyRequest,
} from '@languon/contracts';
import {
    request,
    ownerRequest,
    idempotencyHeaders,
    queryString,
} from './dictionary-transport';

function validatedShareCapability(shareId: string, shareKey: string) {
    const validatedKey = DictionaryShareKeySchema.parse(shareKey);

    return {
        headers: shareKeyHeaders(validatedKey),
        shareId: SharedDictionaryParamsSchema.parse({ shareId }).shareId,
    };
}

export const dictionarySharing = {
    rotateShareKey: (
        accessToken: string,
        dictionaryId: string,
        body: RotateDictionaryShareKeyRequest,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/share-key/rotate`,
            {
                body,
                bodySchema: RotateDictionaryShareKeyRequestSchema,
                method: 'POST',
                responseSchema: RotateDictionaryShareKeyResponseSchema,
                signal,
            },
        ),
    readSharedDictionary: (
        shareId: string,
        shareKey: string,
        query: Partial<ListSharedDictionaryQuery> = {},
        signal?: AbortSignal,
    ) => {
        const capability = validatedShareCapability(shareId, shareKey);
        const validatedQuery =
            ListSharedDictionaryQuerySchema.partial().parse(query);

        return request(
            `/shared/dictionaries/${capability.shareId}${queryString(validatedQuery)}`,
            {
                headers: capability.headers,
                responseSchema: SharedDictionaryResponseSchema,
                signal,
            },
        );
    },
    forkSharedDictionary: (
        accessToken: string,
        shareId: string,
        shareKey: string,
        body: ForkSharedDictionaryRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) => {
        const capability = validatedShareCapability(shareId, shareKey);

        return ownerRequest(
            accessToken,
            `/shared/dictionaries/${capability.shareId}/fork`,
            {
                body,
                bodySchema: ForkSharedDictionaryRequestSchema,
                headers: {
                    ...capability.headers,
                    ...idempotencyHeaders(idempotencyKey),
                },
                method: 'POST',
                responseSchema: ForkSharedDictionaryResponseSchema,
                signal,
            },
        );
    },
};
