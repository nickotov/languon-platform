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
    const path = `/knowledge/${z.uuid().parse(props.noteId)}/blocks/${z.uuid().parse(props.block.id)}/private-translations`;
    async function call<T>(
        suffix: string,
        schema: { parse(value: unknown): T },
        signal: AbortSignal,
        input?: RequestKnowledgeTranslation,
        method = 'GET',
    ): Promise<T> {
        return props.requestWithSession(async (token) => {
            const access = props.access;
            const response = await requestApiResponse(`${path}${suffix}`, {
                method,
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
            call('', KnowledgePrivateTranslationsResponseSchema, signal),
        request: (input: RequestKnowledgeTranslation, signal: AbortSignal) =>
            call(
                '',
                KnowledgeTranslationJobResponseSchema,
                signal,
                input,
                'POST',
            ),
        job: (id: string, signal: AbortSignal) =>
            call(
                `/jobs/${z.uuid().parse(id)}`,
                KnowledgeTranslationJobResponseSchema,
                signal,
            ),
        cancel: (id: string, signal: AbortSignal) =>
            call(
                `/jobs/${z.uuid().parse(id)}/cancel`,
                KnowledgeTranslationJobResponseSchema,
                signal,
                undefined,
                'POST',
            ),
    };
}
