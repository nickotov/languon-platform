import {
    applyConversationContentProposal,
    listConversationContentProposals,
} from '@languon/api-client-web';
import { prepareGeneratedJsonBody } from '@languon/browser-auth';
import * as c from '@languon/contracts';
import {
    ConversationApiError,
    type ConversationSessionRequest,
} from '@/fsd/entities/conversation';
import {
    requestGeneratedApiResponse,
    apiDeadline,
} from '@/fsd/shared/api/transport';

async function request<T>(
    session: ConversationSessionRequest,
    conversationId: string,
    operation: (
        options: Parameters<
            Parameters<typeof requestGeneratedApiResponse>[0]
        >[0],
        conversationId: string,
    ) => Promise<{ error?: unknown }>,
    schema: { parse(value: unknown): T },
    signal?: AbortSignal,
): Promise<T> {
    const id =
        c.KnowledgeContentProposalSchema.shape.conversationId.parse(
            conversationId,
        );

    return session(async (token) => {
        const response = await requestGeneratedApiResponse(
            (options) => operation(options, id),
            { Authorization: `Bearer ${token}`, Accept: 'application/json' },
            signal ?? apiDeadline(),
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
    ) => {
        const query = proposalId
            ? {
                  proposalId:
                      c.KnowledgeContentProposalSchema.shape.id.parse(
                          proposalId,
                      ),
              }
            : before
              ? {
                    before: c.KnowledgeContentProposalSchema.shape.id.parse(
                        before,
                    ),
                }
              : {};

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                listConversationContentProposals({
                    ...options,
                    path: { conversationId },
                    query,
                }),
            c.KnowledgeContentProposalsResponseSchema,
            signal,
        );
    },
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

        const body = prepareGeneratedJsonBody(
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

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                applyConversationContentProposal({
                    ...options,
                    path: { conversationId, proposalId: id },
                    body,
                }),
            c.ApplyKnowledgeContentProposalResponseSchema,
        );
    },
};
