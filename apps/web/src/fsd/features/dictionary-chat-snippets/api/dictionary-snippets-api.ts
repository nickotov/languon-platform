import {
    applyConversationDictionarySnippet,
    listConversationDictionarySnippets,
} from '@languon/api-client-web';
import { prepareGeneratedJsonBody } from '@languon/browser-auth';
import {
    ApplyDictionaryChatSnippetRequestSchema,
    ApplyDictionaryChatSnippetResponseSchema,
    ConversationErrorResponseSchema,
    DictionaryChatSnippetSchema,
    DictionaryChatSnippetsResponseSchema,
    DictionaryErrorResponseSchema,
    type ApplyDictionaryChatSnippetRequest,
} from '@languon/contracts';
import { ConversationApiError } from '@/fsd/entities/conversation';
import { DictionaryApiError } from '@/fsd/entities/dictionary';
import {
    requestGeneratedApiResponse,
    apiDeadline,
} from '@/fsd/shared/api/transport';
import type { DictionarySnippetContext } from '../types';

async function request<T>(
    context: DictionarySnippetContext,
    operation: (
        options: Parameters<
            Parameters<typeof requestGeneratedApiResponse>[0]
        >[0],
        conversationId: string,
    ) => Promise<{ error?: unknown }>,
    schema: { parse(value: unknown): T },
    signal?: AbortSignal,
) {
    const conversationId =
        DictionaryChatSnippetSchema.shape.conversationId.parse(
            context.conversationId,
        );

    return context.requestWithSession(async (token) => {
        const response = await requestGeneratedApiResponse(
            (options) => operation(options, conversationId),
            { Authorization: `Bearer ${token}`, Accept: 'application/json' },
            signal ?? apiDeadline(),
        );
        const payload: unknown = await response.json().catch(() => null);
        if (!response.ok) {
            const error = ConversationErrorResponseSchema.safeParse(payload);
            const correlationId =
                response.headers.get('x-correlation-id') ??
                'dictionary-snippet-client';
            const dictionaryError = DictionaryErrorResponseSchema.safeParse({
                error: error.success
                    ? {
                          code: error.data.error.code,
                          message: error.data.error.message,
                          correlationId:
                              error.data.error.correlationId ??
                              error.data.error.requestId ??
                              correlationId,
                      }
                    : null,
            });

            if (dictionaryError.success) {
                throw new DictionaryApiError(
                    response.status,
                    dictionaryError.data.error,
                );
            }

            throw new ConversationApiError(response.status, {
                ...(error.success
                    ? error.data.error
                    : {
                          code: 'service_unavailable',
                          message: 'The snippet is unavailable.',
                      }),
                correlationId,
            });
        }

        return schema.parse(payload);
    });
}

export const dictionarySnippetsApi = {
    list: (context: DictionarySnippetContext, signal?: AbortSignal) =>
        request(
            context,
            (options, conversationId) =>
                listConversationDictionarySnippets({
                    ...options,
                    path: { conversationId },
                }),
            DictionaryChatSnippetsResponseSchema,
            signal,
        ),
    apply: (
        context: DictionarySnippetContext,
        snippetId: string,
        input: ApplyDictionaryChatSnippetRequest,
    ) => {
        const id = DictionaryChatSnippetSchema.shape.id.parse(snippetId);
        const body = prepareGeneratedJsonBody(
            ApplyDictionaryChatSnippetRequestSchema.parse(input),
        );

        return request(
            context,
            (options, conversationId) =>
                applyConversationDictionarySnippet({
                    ...options,
                    path: { conversationId, snippetId: id },
                    body,
                }),
            ApplyDictionaryChatSnippetResponseSchema,
        );
    },
};
