import { apiRoute } from '@languon/api-client-web';
import { shareKeyHeaders } from '@/fsd/shared/api/transport';
import { webApiTransport } from '@/fsd/shared/api/transport';
import {
    FlashcardAttemptRequestSchema,
    FlashcardAttemptResponseSchema,
    FlashcardItemsRequestSchema,
    FlashcardItemsResponseSchema,
    FlashcardPreferencesSchema,
    FlashcardPreferencesPutRequestSchema,
    FlashcardPrepareRequestSchema,
    FlashcardPrepareResponseSchema,
    FlashcardProgressResponseSchema,
    FlashcardUndoRequestSchema,
    FlashcardUndoResponseSchema,
    LearningCapabilitiesResponseSchema,
    LearningEntriesQuerySchema,
    LearningEntriesResponseSchema,
    LearningErrorResponseSchema,
    DictionaryShareKeySchema,
    DictionaryIdParamsSchema,
    SharedDictionaryParamsSchema,
} from '@languon/contracts';
import type { RequestWithSession } from '@/fsd/entities/dictionary';
import { ApiError } from '../lib/api-error';
import type { LearningApi, TrainingTarget } from '../types';
import { withApiQuery as withQuery } from '@/fsd/shared/api/transport';

interface Options {
    target: TrainingTarget;
    signedIn: boolean;
    requestWithSession: RequestWithSession;
    baseUrl?: string;
}
interface Schema<T> {
    parse(value: unknown): T;
}

/** Content is held only by the mounted feature, never in shared-key cache/storage. */
export function createLearningApi(options: Options): LearningApi {
    const { target, signedIn, requestWithSession } = options;
    const requestApiResponse = webApiTransport(options.baseUrl);

    async function request<T>(
        route: { path: string; method: string },
        schema: Schema<T>,
        body?: unknown,
        publicRequest = false,
    ): Promise<T> {
        if (!publicRequest) {
            const parametersValid =
                target.kind === 'owner'
                    ? DictionaryIdParamsSchema.safeParse({
                          dictionaryId: target.dictionaryId,
                      }).success
                    : SharedDictionaryParamsSchema.safeParse({
                          shareId: target.shareId,
                      }).success &&
                      DictionaryShareKeySchema.safeParse(target.shareKey)
                          .success;

            if (!parametersValid) {
                throw new ApiError(400, {
                    code: 'invalid_request',
                    correlationId: 'client-invalid-target',
                    message: 'The learning target is invalid.',
                });
            }
        }

        const execute = async (token?: string): Promise<T> => {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 30_000);
            try {
                const response = await requestApiResponse(route.path, {
                    method: route.method,
                    signal: controller.signal,
                    headers: {
                        Accept: 'application/json',
                        ...(body === undefined
                            ? {}
                            : { 'Content-Type': 'application/json' }),
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                        ...shareKeyHeaders(
                            !publicRequest && target.kind === 'shared'
                                ? target.shareKey
                                : undefined,
                        ),
                    },
                    ...(body === undefined
                        ? {}
                        : { body: JSON.stringify(body) }),
                });
                let payload: unknown;
                try {
                    payload = await response.json();
                } catch {
                    payload = undefined;
                }

                if (!response.ok) {
                    const error =
                        LearningErrorResponseSchema.safeParse(payload);

                    throw new ApiError(
                        response.status,
                        error.success
                            ? error.data.error
                            : {
                                  code: 'service_unavailable',
                                  correlationId: 'invalid-api-response',
                                  message:
                                      'The learning service is unavailable.',
                              },
                    );
                }

                try {
                    return schema.parse(payload);
                } catch {
                    throw new ApiError(502, {
                        code: 'service_unavailable',
                        correlationId: 'invalid-api-response',
                        message: 'The learning response is invalid.',
                    });
                }
            } catch (error) {
                if (error instanceof ApiError) {
                    throw error;
                }

                throw new ApiError(0, {
                    code: 'service_unavailable',
                    correlationId: 'client-network',
                    message: 'The request could not be confirmed.',
                });
            } finally {
                clearTimeout(timeout);
            }
        };

        if (!publicRequest && (target.kind === 'owner' || signedIn)) {
            return requestWithSession(execute);
        }

        return execute();
    }

    return {
        capabilities: () =>
            request(
                apiRoute('getLearningCapabilities'),
                LearningCapabilitiesResponseSchema,
                undefined,
                true,
            ),
        getPreferences: () =>
            request(
                target.kind === 'owner'
                    ? apiRoute('getOwnerFlashcardPreferences', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('getSharedFlashcardPreferences', {
                          shareId: target.shareId,
                      }),
                FlashcardPreferencesSchema,
            ),
        putPreferences: (input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('saveOwnerFlashcardPreferences', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('saveSharedFlashcardPreferences', {
                          shareId: target.shareId,
                      }),
                FlashcardPreferencesSchema,
                FlashcardPreferencesPutRequestSchema.parse(input),
            ),
        prepare: (input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('prepareOwnerFlashcards', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('prepareSharedFlashcards', {
                          shareId: target.shareId,
                      }),
                FlashcardPrepareResponseSchema,
                FlashcardPrepareRequestSchema.parse(input),
            ),
        getItems: (input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('getOwnerFlashcardItems', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('getSharedFlashcardItems', {
                          shareId: target.shareId,
                      }),
                FlashcardItemsResponseSchema,
                FlashcardItemsRequestSchema.parse(input),
            ),
        listEntries: (input) => {
            const query = LearningEntriesQuerySchema.parse(input);
            const parameters = new URLSearchParams({
                limit: String(query.limit),
            });

            if (query.search) {
                parameters.set('search', query.search);
            }

            if (query.cursor) {
                parameters.set('cursor', query.cursor);
            }

            return request(
                withQuery(
                    target.kind === 'owner'
                        ? apiRoute('listOwnerLearningEntries', {
                              dictionaryId: target.dictionaryId,
                          })
                        : apiRoute('listSharedLearningEntries', {
                              shareId: target.shareId,
                          }),
                    `?${parameters}`,
                ),
                LearningEntriesResponseSchema,
            );
        },
        getProgress: () =>
            request(
                target.kind === 'owner'
                    ? apiRoute('getOwnerFlashcardProgress', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('getSharedFlashcardProgress', {
                          shareId: target.shareId,
                      }),
                FlashcardProgressResponseSchema,
            ),
        rate: (input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('submitOwnerFlashcardAttempt', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('submitSharedFlashcardAttempt', {
                          shareId: target.shareId,
                      }),
                FlashcardAttemptResponseSchema,
                FlashcardAttemptRequestSchema.parse(input),
            ),
        undo: (attemptId, operationId) => {
            // The attempt identifier is a path component, not a capability.
            const attempt = /^[0-9a-f-]{36}$/i.test(attemptId);
            if (!attempt) {
                throw new Error('Invalid attempt identifier');
            }

            return request(
                target.kind === 'owner'
                    ? apiRoute('undoOwnerFlashcardAttempt', {
                          dictionaryId: target.dictionaryId,
                          attemptId: attemptId,
                      })
                    : apiRoute('undoSharedFlashcardAttempt', {
                          shareId: target.shareId,
                          attemptId: attemptId,
                      }),
                FlashcardUndoResponseSchema,
                FlashcardUndoRequestSchema.parse({ operationId }),
            );
        },
    };
}
