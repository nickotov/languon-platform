import {
    forkSharedDictionary,
    readSharedDictionary,
    rotateDictionaryShareKey,
} from '@languon/api-client-web';
import {
    generatedWebApi,
    generatedShareHeaders,
} from '@/fsd/shared/api/transport';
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
    dictionaryQuery,
    requestGenerated,
    withoutUndefined,
} from './dictionary-transport';

function validatedShareCapability(shareId: string, shareKey: string) {
    return {
        shareKey: DictionaryShareKeySchema.parse(shareKey),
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
        requestGenerated(
            (options) =>
                rotateDictionaryShareKey({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    body: RotateDictionaryShareKeyRequestSchema.parse(body),
                }),
            RotateDictionaryShareKeyResponseSchema,
            accessToken,
            signal,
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

        return requestGenerated(
            (options) =>
                readSharedDictionary({
                    ...options,
                    client: generatedWebApi,
                    path: { shareId: capability.shareId },
                    query: dictionaryQuery(validatedQuery),
                    headers: {
                        ...options.headers,
                        ...generatedShareHeaders(capability.shareKey),
                    },
                }),
            SharedDictionaryResponseSchema,
            undefined,
            signal,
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

        return requestGenerated(
            (options) =>
                forkSharedDictionary({
                    ...options,
                    client: generatedWebApi,
                    path: { shareId: capability.shareId },
                    body: withoutUndefined(
                        ForkSharedDictionaryRequestSchema.parse(body),
                    ),
                    headers: {
                        ...options.headers,
                        ...generatedShareHeaders(capability.shareKey),
                        'idempotency-key': idempotencyKey,
                    },
                }),
            ForkSharedDictionaryResponseSchema,
            accessToken,
            signal,
        );
    },
};
