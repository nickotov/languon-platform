import { apiRoute } from '@languon/api-client-web';
import { BrowserApiError } from '@languon/browser-auth';
import { z } from 'zod';
import {
    KnowledgePrivateTranslationsResponseSchema,
    WorkbookLearningErrorResponseSchema,
    KnowledgeTranslationJobResponseSchema,
    RequestKnowledgeTranslationSchema,
    type RequestKnowledgeTranslation,
} from '@languon/contracts';
import {
    requestApiResponse,
    shareAccessHeaders,
} from '@/fsd/shared/api/transport';
import type { KnowledgePrivateTranslationProps } from '../types';
export class PrivateTranslationApiError extends BrowserApiError<
    z.infer<typeof WorkbookLearningErrorResponseSchema>['error']
> {}
export function privateTranslationApi(props: KnowledgePrivateTranslationProps) {
    const path = {
        noteId: z.uuid().parse(props.noteId),
        blockId: z.uuid().parse(props.block.id),
    };

    async function call<T>(
        route: { path: string; method: string },
        schema: { parse(value: unknown): T },
        signal: AbortSignal,
        input?: RequestKnowledgeTranslation,
    ): Promise<T> {
        return props.requestWithSession(async (token) => {
            const access = props.access;
            const response = await requestApiResponse(route.path, {
                method: route.method,
                signal,
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                    ...(input ? { 'Content-Type': 'application/json' } : {}),
                    ...shareAccessHeaders(access),
                },
                ...(input
                    ? {
                          body: JSON.stringify(
                              RequestKnowledgeTranslationSchema.parse(input),
                          ),
                      }
                    : {}),
            });
            const payload: unknown = await response.json();
            if (!response.ok) {
                const parsed =
                    WorkbookLearningErrorResponseSchema.safeParse(payload);

                throw new PrivateTranslationApiError(
                    response.status,
                    parsed.success
                        ? parsed.data.error
                        : {
                              code: 'service_unavailable',
                              message: 'Translation is unavailable.',
                              correlationId: 'translation-client',
                          },
                );
            }

            return schema.parse(payload);
        });
    }

    return {
        list: (signal: AbortSignal) =>
            call(
                apiRoute('listPrivateKnowledgeTranslations', path),
                KnowledgePrivateTranslationsResponseSchema,
                signal,
            ),
        request: (input: RequestKnowledgeTranslation, signal: AbortSignal) =>
            call(
                apiRoute('enqueuePrivateKnowledgeTranslation', path),
                KnowledgeTranslationJobResponseSchema,
                signal,
                input,
            ),
        job: (id: string, signal: AbortSignal) =>
            call(
                apiRoute('getPrivateKnowledgeTranslationJob', {
                    ...path,
                    jobId: z.uuid().parse(id),
                }),
                KnowledgeTranslationJobResponseSchema,
                signal,
            ),
        cancel: (id: string, signal: AbortSignal) =>
            call(
                apiRoute('cancelPrivateKnowledgeTranslationJob', {
                    ...path,
                    jobId: z.uuid().parse(id),
                }),
                KnowledgeTranslationJobResponseSchema,
                signal,
                undefined,
            ),
    };
}
