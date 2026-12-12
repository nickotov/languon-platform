import { withApiQuery } from '@/fsd/shared/api/transport';
import { apiRoute } from '@languon/api-client-web';
import { shareAccessHeaders } from '@/fsd/shared/api/transport';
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
    KnowledgeVocabularyPracticeParamsSchema,
    WorkbookLearningShareAccessSchema,
    type WorkbookLearningShareAccess,
} from '@languon/contracts';
import type { RequestWithSession } from '@/fsd/entities/dictionary';
import {
    FlashcardApiError as ApiError,
    type LearningApi,
} from '@/fsd/features/flashcard-training';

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

/** Content is held only by the mounted feature, never in shared-key cache/storage. */
export function createKnowledgeFlashcardApi(options: Options): LearningApi {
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

        return requestWithSession(execute);
    }

    return {
        capabilities: () =>
            request(
                apiRoute('getKnowledgeFlashcardCapabilities', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                }),
                LearningCapabilitiesResponseSchema,
                undefined,
            ),
        getPreferences: () =>
            request(
                apiRoute('getKnowledgeFlashcardPreferences', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                }),
                FlashcardPreferencesSchema,
            ),
        putPreferences: (input) =>
            request(
                apiRoute('saveKnowledgeFlashcardPreferences', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                }),
                FlashcardPreferencesSchema,
                FlashcardPreferencesPutRequestSchema.parse(input),
            ),
        prepare: (input) =>
            request(
                apiRoute('prepareKnowledgeFlashcards', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                }),
                FlashcardPrepareResponseSchema,
                FlashcardPrepareRequestSchema.parse(input),
            ),
        getItems: (input) =>
            request(
                apiRoute('getKnowledgeFlashcardItems', {
                    noteId: source.noteId,
                    blockId: source.blockId,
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
                withApiQuery(
                    apiRoute('listKnowledgeLearningEntries', {
                        noteId: source.noteId,
                        blockId: source.blockId,
                    }),
                    `?${parameters}`,
                ),
                LearningEntriesResponseSchema,
            );
        },
        getProgress: () =>
            request(
                apiRoute('getKnowledgeFlashcardProgress', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                }),
                FlashcardProgressResponseSchema,
            ),
        rate: (input) =>
            request(
                apiRoute('submitKnowledgeFlashcardAttempt', {
                    noteId: source.noteId,
                    blockId: source.blockId,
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
                apiRoute('undoKnowledgeFlashcardAttempt', {
                    noteId: source.noteId,
                    blockId: source.blockId,
                    attemptId: attemptId,
                }),
                FlashcardUndoResponseSchema,
                FlashcardUndoRequestSchema.parse({ operationId }),
            );
        },
    };
}
