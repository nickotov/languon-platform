import { apiRoute } from '@languon/api-client-web';
import { shareKeyHeaders } from '@/fsd/shared/api/transport';
import { webApiTransport } from '@/fsd/shared/api/transport';
import {
    DictionaryIdParamsSchema,
    DictionaryShareKeySchema,
    SharedDictionaryParamsSchema,
    LearningEntriesQuerySchema,
    LearningEntriesResponseSchema,
    SentenceCapabilitiesResponseSchema,
    SentencePrepareRequestSchema,
    SentencePrepareResponseSchema,
    SentenceNextRequestSchema,
    SentenceNextResponseSchema,
    SentenceJobSchema,
    SentenceCheckRequestSchema,
    SentenceReferenceRevealRequestSchema,
    SentenceReferenceRevealResponseSchema,
    SentenceAttemptsQuerySchema,
    SentenceAttemptsResponseSchema,
    SentenceManualReviewsQuerySchema,
    SentenceManualReviewsResponseSchema,
    SentenceProgressQuerySchema,
    SentenceProgressResponseSchema,
    SentenceErrorResponseSchema,
} from '@languon/contracts';
import type { RequestWithSession, SentenceApi, TrainingTarget } from '../types';
import { ApiError } from '../lib/api-error';
import { createSentencePreparationApi } from './sentence-preparation-api';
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
function pathId(value: string): string {
    if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            value,
        )
    ) {
        throw new ApiError(400, {
            code: 'invalid_request',
            correlationId: 'client-invalid-id',
            message: 'Invalid identifier.',
        });
    }

    return value;
}

function queryString(query: object): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) {
            params.set(key, String(value));
        }
    }

    return params.toString();
}

/** Authenticated, no-store access only; references are never prefetched. */
export function createSentenceApi(options: Options): SentenceApi {
    const { target, signedIn, requestWithSession } = options;
    const requestApiResponse = webApiTransport(options.baseUrl);
    async function request<T>(
        route: { path: string; method: string },
        schema: Schema<T>,
        body?: unknown,
        publicRequest = false,
    ): Promise<T> {
        if (!publicRequest) {
            const valid =
                target.kind === 'owner'
                    ? DictionaryIdParamsSchema.safeParse({
                          dictionaryId: target.dictionaryId,
                      }).success
                    : SharedDictionaryParamsSchema.safeParse({
                          shareId: target.shareId,
                      }).success &&
                      DictionaryShareKeySchema.safeParse(target.shareKey)
                          .success;

            if (!valid) {
                throw new ApiError(400, {
                    code: 'invalid_request',
                    correlationId: 'client-invalid-target',
                    message: 'The learning target is invalid.',
                });
            }

            if (!signedIn) {
                throw new ApiError(401, {
                    code: 'authentication_required',
                    correlationId: 'client-sign-in',
                    message: 'Sign in to practise sentences.',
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
                const payload: unknown = await response
                    .json()
                    .catch(() => undefined);

                if (!response.ok) {
                    const result =
                        SentenceErrorResponseSchema.safeParse(payload);

                    throw new ApiError(
                        response.status,
                        result.success
                            ? result.data.error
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
                    message:
                        'The request could not be confirmed. Retry the same operation.',
                });
            } finally {
                clearTimeout(timeout);
            }
        };

        return publicRequest ? execute() : requestWithSession(execute);
    }

    return {
        ...createSentencePreparationApi(request, target, pathId),
        capabilities: () =>
            request(
                apiRoute('getSentencePracticeCapabilities'),
                SentenceCapabilitiesResponseSchema,
                undefined,
                true,
            ),
        listEntries: (input) =>
            request(
                withQuery(
                    target.kind === 'owner'
                        ? apiRoute('listOwnerLearningEntries', {
                              dictionaryId: target.dictionaryId,
                          })
                        : apiRoute('listSharedLearningEntries', {
                              shareId: target.shareId,
                          }),
                    `?${queryString(LearningEntriesQuerySchema.parse(input))}`,
                ),
                LearningEntriesResponseSchema,
            ),
        prepare: (input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('prepareOwnerSentencePractice', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('prepareSharedSentencePractice', {
                          shareId: target.shareId,
                      }),
                SentencePrepareResponseSchema,
                SentencePrepareRequestSchema.parse(input),
            ),
        next: (input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('getOwnerNextSentenceExercise', {
                          dictionaryId: target.dictionaryId,
                      })
                    : apiRoute('getSharedNextSentenceExercise', {
                          shareId: target.shareId,
                      }),
                SentenceNextResponseSchema,
                SentenceNextRequestSchema.parse(input),
            ),
        getJob: (id) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('getOwnerSentenceJob', {
                          dictionaryId: target.dictionaryId,
                          jobId: pathId(id),
                      })
                    : apiRoute('getSharedSentenceJob', {
                          shareId: target.shareId,
                          jobId: pathId(id),
                      }),
                SentenceJobSchema,
            ),
        cancelJob: (id) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('cancelOwnerSentenceJob', {
                          dictionaryId: target.dictionaryId,
                          jobId: pathId(id),
                      })
                    : apiRoute('cancelSharedSentenceJob', {
                          shareId: target.shareId,
                          jobId: pathId(id),
                      }),
                SentenceJobSchema,
            ),
        check: (id, input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('checkOwnerSentenceExercise', {
                          dictionaryId: target.dictionaryId,
                          exerciseId: pathId(id),
                      })
                    : apiRoute('checkSharedSentenceExercise', {
                          shareId: target.shareId,
                          exerciseId: pathId(id),
                      }),
                SentenceJobSchema,
                SentenceCheckRequestSchema.parse(input),
            ),
        revealReference: (id, input) =>
            request(
                target.kind === 'owner'
                    ? apiRoute('getOwnerSentenceReferenceAnswer', {
                          dictionaryId: target.dictionaryId,
                          exerciseId: pathId(id),
                      })
                    : apiRoute('getSharedSentenceReferenceAnswer', {
                          shareId: target.shareId,
                          exerciseId: pathId(id),
                      }),
                SentenceReferenceRevealResponseSchema,
                SentenceReferenceRevealRequestSchema.parse(input),
            ),
        attempts: (input) =>
            request(
                withQuery(
                    target.kind === 'owner'
                        ? apiRoute('listOwnerSentenceAttempts', {
                              dictionaryId: target.dictionaryId,
                          })
                        : apiRoute('listSharedSentenceAttempts', {
                              shareId: target.shareId,
                          }),
                    `?${queryString(SentenceAttemptsQuerySchema.parse(input))}`,
                ),
                SentenceAttemptsResponseSchema,
            ),
        manualReviews: (input) =>
            request(
                withQuery(
                    target.kind === 'owner'
                        ? apiRoute('listOwnerSentenceReviews', {
                              dictionaryId: target.dictionaryId,
                          })
                        : apiRoute('listSharedSentenceReviews', {
                              shareId: target.shareId,
                          }),
                    `?${queryString(SentenceManualReviewsQuerySchema.parse(input))}`,
                ),
                SentenceManualReviewsResponseSchema,
            ),
        progress: (direction) =>
            request(
                withQuery(
                    target.kind === 'owner'
                        ? apiRoute('getOwnerSentenceProgress', {
                              dictionaryId: target.dictionaryId,
                          })
                        : apiRoute('getSharedSentenceProgress', {
                              shareId: target.shareId,
                          }),
                    `?${queryString(SentenceProgressQuerySchema.parse({ direction }))}`,
                ),
                SentenceProgressResponseSchema,
            ),
    };
}
