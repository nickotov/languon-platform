import { apiRoute } from '@languon/api-client-web';
import { withApiQuery as withQuery } from '@/fsd/shared/api/transport';
import { shareKeyHeaders } from '@/fsd/shared/api/transport';
import { requestApiResponse, apiDeadline } from '@/fsd/shared/api/transport';
import {
    SentenceLibraryListResponseSchema,
    SentenceErrorResponseSchema,
    SentenceLibraryDetailSchema,
    SentenceLibrarySnapshotResponseSchema,
    SentenceLibraryMutationResponseSchema,
    SentenceLibraryQuerySchema,
    SentenceLibrarySnapshotRequestSchema,
    SentenceLibraryMutationRequestSchema,
    DictionaryIdParamsSchema,
    SharedDictionaryParamsSchema,
    DictionaryShareKeySchema,
} from '@languon/contracts';
import type { RequestWithSession } from '@/fsd/entities/dictionary';
import type { LibraryTarget, LibraryApi } from '../types';
export class LibraryApiError extends Error {
    constructor(
        public readonly status: number,
        public readonly code: string,
    ) {
        super(code);
    }
}
export function createLibraryApi(
    target: LibraryTarget,
    requestWithSession: RequestWithSession,
): LibraryApi {
    async function request<T>(
        route: { path: string; method: string },
        schema: { parse(value: unknown): T },
        body?: unknown,
    ): Promise<T> {
        if (target.kind === 'owner') {
            DictionaryIdParamsSchema.parse({
                dictionaryId: target.dictionaryId,
            });
        } else {
            SharedDictionaryParamsSchema.parse({ shareId: target.shareId });
            DictionaryShareKeySchema.parse(target.shareKey);
        }

        return requestWithSession(async (token) => {
            const response = await requestApiResponse(route.path, {
                method: route.method,
                signal: apiDeadline(),
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                    ...(body === undefined
                        ? {}
                        : { 'Content-Type': 'application/json' }),
                    ...shareKeyHeaders(
                        target.kind === 'shared' ? target.shareKey : undefined,
                    ),
                },
                ...(body === undefined ? {} : { body: JSON.stringify(body) }),
            });
            const payload: unknown = await response.json();
            if (!response.ok) {
                const error = SentenceErrorResponseSchema.safeParse(payload);

                throw new LibraryApiError(
                    response.status,
                    error.success
                        ? error.data.error.code
                        : 'service_unavailable',
                );
            }

            return schema.parse(payload);
        });
    }

    return {
        list: (query) => {
            const parsed = SentenceLibraryQuerySchema.parse(query);
            const params = new URLSearchParams();
            for (const [k, v] of Object.entries(parsed)) {
                if (v !== undefined) {
                    params.set(k, String(v));
                }
            }

            return request(
                withQuery(
                    target.kind === 'owner'
                        ? apiRoute('listOwnerSentences', {
                              dictionaryId: target.dictionaryId,
                          })
                        : apiRoute('listSharedSentences', {
                              shareId: target.shareId,
                          }),
                    `?${params}`,
                ),
                SentenceLibraryListResponseSchema,
            );
        },
        detail: (id) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('getOwnerSentence', {
                          dictionaryId: target.dictionaryId,
                          exerciseId:
                              SentenceLibraryDetailSchema.shape.item.shape.exerciseId.parse(
                                  id,
                              ),
                      })
                    : apiRoute('getSharedSentence', {
                          shareId: target.shareId,
                          exerciseId:
                              SentenceLibraryDetailSchema.shape.item.shape.exerciseId.parse(
                                  id,
                              ),
                      }),
                SentenceLibraryDetailSchema,
            ),
        snapshot: (operation, query) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('createOwnerSentenceSnapshot', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('createSharedSentenceSnapshot', {
                          shareId: target.shareId,
                      }),
                SentenceLibrarySnapshotResponseSchema,
                SentenceLibrarySnapshotRequestSchema.parse({
                    operation,
                    query,
                }),
            ),
        mutate: (input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('mutateOwnerSentences', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('mutateSharedSentences', {
                          shareId: target.shareId,
                      }),
                SentenceLibraryMutationResponseSchema,
                SentenceLibraryMutationRequestSchema.parse(input),
            ),
    };
}
