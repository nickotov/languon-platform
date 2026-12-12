import { withApiQuery } from '@/fsd/shared/api/transport';
import { apiRoute } from '@languon/api-client-web';
import { shareAccessHeaders } from '@/fsd/shared/api/transport';
import { webApiTransport } from '@/fsd/shared/api/transport';
import {
    KnowledgeVocabularyPracticeParamsSchema,
    WorkbookLearningShareAccessSchema,
    type WorkbookLearningShareAccess,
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
import type { RequestWithSession } from '@/fsd/entities/dictionary';
import {
    SentenceApiError as ApiError,
    type SentenceApi,
} from '@/fsd/features/sentence-training';

interface Options {
    noteId: string;
    blockId: string;
    access?: WorkbookLearningShareAccess | undefined;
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
export function createKnowledgeSentenceApi(options: Options): SentenceApi {
    const { requestWithSession } = options;
    const source = KnowledgeVocabularyPracticeParamsSchema.parse({
        noteId: options.noteId,
        blockId: options.blockId,
    });
    const access =
        options.access === undefined
            ? undefined
            : WorkbookLearningShareAccessSchema.parse(options.access);
    const requestApiResponse = webApiTransport(options.baseUrl);
    async function request<T>(
        route: {
            path: string;
            method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
        },
        schema: Schema<T>,
        body?: unknown,
    ): Promise<T> {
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
                        ...shareAccessHeaders(access),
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

        return requestWithSession(execute);
    }

    return {
        capabilities: () =>
            request(
                apiRoute('getKnowledgeSentenceCapabilities', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                }),
                SentenceCapabilitiesResponseSchema,
                undefined,
            ),
        listEntries: (input) =>
            request(
                withApiQuery(
                    apiRoute('listKnowledgeLearningEntries', {
                        noteId: source.noteId,
                        blockId: source.blockId,
                    }),
                    `?${queryString(LearningEntriesQuerySchema.parse(input))}`,
                ),
                LearningEntriesResponseSchema,
            ),
        prepare: (input) =>
            request(
                apiRoute('prepareKnowledgeSentencePractice', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                }),
                SentencePrepareResponseSchema,
                SentencePrepareRequestSchema.parse(input),
            ),
        next: (input) =>
            request(
                apiRoute('getKnowledgeNextSentenceExercise', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                }),
                SentenceNextResponseSchema,
                SentenceNextRequestSchema.parse(input),
            ),
        getJob: (id) =>
            request(
                apiRoute('getKnowledgeSentenceJob', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                    jobId: pathId(id),
                }),
                SentenceJobSchema,
            ),
        cancelJob: (id) =>
            request(
                apiRoute('cancelKnowledgeSentenceJob', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                    jobId: pathId(id),
                }),
                SentenceJobSchema,
            ),
        check: (id, input) =>
            request(
                apiRoute('checkKnowledgeSentenceExercise', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                    exerciseId: pathId(id),
                }),
                SentenceJobSchema,
                SentenceCheckRequestSchema.parse(input),
            ),
        revealReference: (id, input) =>
            request(
                apiRoute('getKnowledgeSentenceReferenceAnswer', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                    exerciseId: pathId(id),
                }),
                SentenceReferenceRevealResponseSchema,
                SentenceReferenceRevealRequestSchema.parse(input),
            ),
        attempts: (input) =>
            request(
                withApiQuery(
                    apiRoute('listKnowledgeSentenceAttempts', {
                        noteId: source.noteId,
                        blockId: source.blockId,
                    }),
                    `?${queryString(SentenceAttemptsQuerySchema.parse(input))}`,
                ),
                SentenceAttemptsResponseSchema,
            ),
        manualReviews: (input) =>
            request(
                withApiQuery(
                    apiRoute('listKnowledgeSentenceReviews', {
                        noteId: source.noteId,
                        blockId: source.blockId,
                    }),
                    `?${queryString(SentenceManualReviewsQuerySchema.parse(input))}`,
                ),
                SentenceManualReviewsResponseSchema,
            ),
        progress: (direction) =>
            request(
                withApiQuery(
                    apiRoute('getKnowledgeSentenceProgress', {
                        noteId: source.noteId,
                        blockId: source.blockId,
                    }),
                    `?${queryString(SentenceProgressQuerySchema.parse({ direction }))}`,
                ),
                SentenceProgressResponseSchema,
            ),
    };
}
