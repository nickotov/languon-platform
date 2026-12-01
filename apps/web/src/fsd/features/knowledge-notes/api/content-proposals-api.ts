import * as c from '@languon/contracts';
import {
    ConversationApiError,
    type ConversationSessionRequest,
} from '@/fsd/entities/conversation';
import { requestApiResponse, apiDeadline } from '@/fsd/shared/api/transport';

async function request<T>(
    session: ConversationSessionRequest,
    conversationId: string,
    suffix: string,
    schema: { parse(value: unknown): T },
    body?: unknown,
    signal?: AbortSignal,
): Promise<T> {
    const id =
        c.KnowledgeContentProposalSchema.shape.conversationId.parse(
            conversationId,
        );

    return session(async (token) => {
        const response = await requestApiResponse(
            `/conversations/${encodeURIComponent(id)}/content-proposals${suffix}`,
            {
                method: body === undefined ? 'GET' : 'POST',
                signal: signal ?? apiDeadline(),
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                    ...(body === undefined
                        ? {}
                        : { 'Content-Type': 'application/json' }),
                },
                ...(body === undefined ? {} : { body: JSON.stringify(body) }),
            },
        );
        const payload: unknown = await response.json();
        if (!response.ok) {
            const failure =
                c.ConversationErrorResponseSchema.safeParse(payload);

            throw new ConversationApiError(response.status, {
                ...(failure.success
                    ? failure.data.error
                    : {
                          code: 'internal_error',
                          message: 'The proposal is unavailable.',
                      }),
                correlationId: failure.success
                    ? (failure.data.error.correlationId ?? 'proposal-client')
                    : 'proposal-client',
            });
        }

        return schema.parse(payload);
    });
}

export const contentProposalsApi = {
    list: (
        session: ConversationSessionRequest,
        conversationId: string,
        signal?: AbortSignal,
        proposalId?: string,
        before?: string,
    ) =>
        request(
            session,
            conversationId,
            proposalId
                ? `?proposalId=${encodeURIComponent(c.KnowledgeContentProposalSchema.shape.id.parse(proposalId))}`
                : before
                  ? '?before=' +
                    encodeURIComponent(
                        c.KnowledgeContentProposalSchema.shape.id.parse(before),
                    )
                  : '',
            c.KnowledgeContentProposalsResponseSchema,
            undefined,
            signal,
        ),
    apply: (
        session: ConversationSessionRequest,
        conversationId: string,
        proposalId: string,
        expectedBranchVersion: number,
        mode?: 'proposal' | 'add-separately' | 'insert-lesson',
        insertionPosition?: number,
        lessonCopy?: c.LessonCopy,
        copyRequestId?: string,
    ) => {
        const id = c.KnowledgeContentProposalSchema.shape.id.parse(proposalId);

        return request(
            session,
            conversationId,
            `/${encodeURIComponent(id)}/apply`,
            c.ApplyKnowledgeContentProposalResponseSchema,
            c.ApplyKnowledgeContentProposalRequestSchema.parse({
                expectedBranchVersion,
                mode,
                lessonCopy,
                copyRequestId,
                ...(insertionPosition === undefined
                    ? {}
                    : { insertionPosition }),
            }),
        );
    },
};
