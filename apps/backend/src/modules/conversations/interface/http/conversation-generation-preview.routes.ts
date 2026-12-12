import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { z, type OpenAPIHono } from '@hono/zod-openapi';
import type { Context } from 'hono';

import type { ConversationService } from '../../application/conversation-service';
import type { ConversationAccess } from '../../application/ports/conversation-store';
import { ConversationError } from '../../domain/conversation';

export function registerConversationGenerationPreviewRoute(
    app: OpenAPIHono,
    service: ConversationService,
    access: (context: Context) => Promise<ConversationAccess>,
) {
    app.openapi(
        typeSpecRoute(app, 'previewConversationGenerationRun', {
            params: z.object({ conversationId: z.uuid(), runId: z.uuid() }),
        }),
        async (c) => {
            if (!service.store.getGenerationRunPreview) {
                throw new ConversationError(
                    'service_unavailable',
                    'Prepared lesson preview is unavailable.',
                );
            }

            const params = c.req.valid('param');

            return c.json(
                await service.store.getGenerationRunPreview(
                    await access(c),
                    params.conversationId,
                    params.runId,
                ),
                200,
            );
        },
    );
}
