import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { z, type OpenAPIHono } from '@hono/zod-openapi';
import type { Context } from 'hono';
import {
    StopGenerationRunRequestSchema,
    ContinueGenerationRunRequestSchema,
    ReviseGenerationRunRequestSchema,
    ApplyGenerationPlanRevisionRequestSchema,
    ResolveGenerationRunSourceRequestSchema,
    DiscardGenerationRunRequestSchema,
} from '@languon/contracts';
import type { ConversationService } from '../../application/conversation-service';
import type { ConversationAccess } from '../../application/ports/conversation-store';
import { ConversationError } from '../../domain/conversation';

const params = z.object({ conversationId: z.uuid(), runId: z.uuid() });
const requestBody = (schema: z.ZodType) => ({
    required: true,
    content: { 'application/json': { schema } },
});
const unavailable = () =>
    new ConversationError(
        'service_unavailable',
        'Lesson generation is unavailable.',
    );

export function registerConversationGenerationRoutes(
    app: OpenAPIHono,
    service: ConversationService,
    access: (context: Context) => Promise<ConversationAccess>,
) {
    app.openapi(
        typeSpecRoute(app, 'listConversationGenerationRuns', {
            params: z.object({ conversationId: z.uuid() }),
        }),
        async (c) => {
            if (!service.store.listGenerationRuns) {
                throw unavailable();
            }

            return c.json(
                await service.store.listGenerationRuns(
                    await access(c),
                    c.req.valid('param').conversationId,
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'getConversationGenerationRun', { params }),
        async (c) => {
            if (!service.store.getGenerationRun) {
                throw unavailable();
            }

            const ids = c.req.valid('param');

            return c.json(
                await service.store.getGenerationRun(
                    await access(c),
                    ids.conversationId,
                    ids.runId,
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'continueConversationGenerationRun', {
            params,
            body: requestBody(ContinueGenerationRunRequestSchema),
        }),
        async (c) => {
            if (!service.store.continueGenerationRun) {
                throw unavailable();
            }

            const ids = c.req.valid('param');
            const actor = await access(c);
            const lease = await service.admitSubmission(
                actor,
                c.req.raw.signal,
            );

            try {
                return c.json(
                    {
                        turn: await service.store.continueGenerationRun(
                            actor,
                            ids.conversationId,
                            ids.runId,
                            ContinueGenerationRunRequestSchema.parse(
                                c.req.valid('json'),
                            ),
                        ),
                    },
                    200,
                );
            } finally {
                await lease.release();
            }
        },
    );

    app.openapi(
        typeSpecRoute(app, 'reviseConversationGenerationRun', {
            params,
            body: requestBody(ReviseGenerationRunRequestSchema),
        }),
        async (c) => {
            if (!service.store.reviseGenerationRun) {
                throw unavailable();
            }

            const ids = c.req.valid('param');
            const actor = await access(c);
            const lease = await service.admitSubmission(
                actor,
                c.req.raw.signal,
            );

            try {
                return c.json(
                    {
                        turn: await service.store.reviseGenerationRun(
                            actor,
                            ids.conversationId,
                            ids.runId,
                            ReviseGenerationRunRequestSchema.parse(
                                c.req.valid('json'),
                            ),
                        ),
                    },
                    200,
                );
            } finally {
                await lease.release();
            }
        },
    );

    app.openapi(
        typeSpecRoute(app, 'applyConversationGenerationRevision', {
            params,
            body: requestBody(ApplyGenerationPlanRevisionRequestSchema),
        }),
        async (c) => {
            if (!service.store.applyGenerationRevision) {
                throw unavailable();
            }

            const ids = c.req.valid('param');
            const actor = await access(c);

            return c.json(
                await service.store.applyGenerationRevision(
                    actor,
                    ids.conversationId,
                    ids.runId,
                    ApplyGenerationPlanRevisionRequestSchema.parse(
                        c.req.valid('json'),
                    ),
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'resolveConversationGenerationSource', {
            params,
            body: requestBody(ResolveGenerationRunSourceRequestSchema),
        }),
        async (c) => {
            if (!service.store.resolveGenerationSource) {
                throw unavailable();
            }

            const ids = c.req.valid('param');
            const actor = await access(c);

            return c.json(
                await service.store.resolveGenerationSource(
                    actor,
                    ids.conversationId,
                    ids.runId,
                    ResolveGenerationRunSourceRequestSchema.parse(
                        c.req.valid('json'),
                    ),
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'stopConversationGenerationRun', {
            params,
            body: requestBody(StopGenerationRunRequestSchema),
        }),
        async (c) => {
            if (!service.store.stopGenerationRun) {
                throw unavailable();
            }

            const ids = c.req.valid('param');
            const actor = await access(c);

            return c.json(
                await service.store.stopGenerationRun(
                    actor,
                    ids.conversationId,
                    ids.runId,
                    StopGenerationRunRequestSchema.parse(c.req.valid('json')),
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'discardConversationGenerationRun', {
            params,
            body: requestBody(DiscardGenerationRunRequestSchema),
        }),
        async (c) => {
            if (!service.store.discardGenerationRun) {
                throw unavailable();
            }

            const ids = c.req.valid('param');
            const actor = await access(c);

            return c.json(
                await service.store.discardGenerationRun(
                    actor,
                    ids.conversationId,
                    ids.runId,
                    DiscardGenerationRunRequestSchema.parse(
                        c.req.valid('json'),
                    ),
                ),
                200,
            );
        },
    );
}
