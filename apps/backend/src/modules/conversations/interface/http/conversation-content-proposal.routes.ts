import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { z, type OpenAPIHono } from '@hono/zod-openapi';
import type { Context } from 'hono';
import {
    ApplyKnowledgeContentProposalRequestSchema,
    KnowledgeContentProposalsQuerySchema,
} from '@languon/contracts';
import type {
    ConversationStore,
    ConversationAccess,
} from '../../application/ports/conversation-store';
import { ConversationError } from '../../domain/conversation';

export function registerConversationContentProposalRoutes(
    app: OpenAPIHono,
    store: ConversationStore,
    access: (context: Context) => Promise<ConversationAccess>,
) {
    app.openapi(
        typeSpecRoute(app, 'listConversationContentProposals', {
            params: z.object({ conversationId: z.uuid() }),
            query: KnowledgeContentProposalsQuerySchema,
        }),
        async (c) => {
            if (!store.listContentProposals) {
                throw new ConversationError(
                    'service_unavailable',
                    'Block proposals are unavailable.',
                );
            }

            return c.json(
                await store.listContentProposals(
                    await access(c),
                    c.req.valid('param').conversationId,
                    c.req.valid('query').proposalId,
                    c.req.valid('query').before,
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'applyConversationContentProposal', {
            params: z.object({
                conversationId: z.uuid(),
                proposalId: z.uuid(),
            }),
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: ApplyKnowledgeContentProposalRequestSchema,
                    },
                },
            },
        }),
        async (c) => {
            if (!store.applyContentProposal) {
                throw new ConversationError(
                    'service_unavailable',
                    'Block proposals are unavailable.',
                );
            }

            const params = c.req.valid('param');

            return c.json(
                await store.applyContentProposal(
                    await access(c),
                    params.conversationId,
                    params.proposalId,
                    c.req.valid('json').expectedBranchVersion,
                    c.req.valid('json').mode,
                    c.req.valid('json').insertionPosition,
                    c.req.valid('json').lessonCopy,
                    c.req.valid('json').copyRequestId,
                ),
                200,
            );
        },
    );
}
