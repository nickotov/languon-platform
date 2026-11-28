import {
    createModuleApp,
    bearerToken,
    assertRequestOrigin,
} from '../../../../interface/http/module-app';
import { randomUUID } from 'node:crypto';
import { createRoute } from '@hono/zod-openapi';
import {
    AdminErrorResponseSchema,
    TextAiRoutingPublishRequestSchema,
    TextAiRoutingDisableRequestSchema,
    TextAiRoutingResponseSchema,
} from '@languon/contracts';
import type { TextAiRoutingStore } from '../../application/text-ai-routing-store';
import {
    TextAiRoutingConflictError,
    TextAiRoutingInvalidError,
    TextAiRoutingUnavailableError,
} from '../../domain/text-ai-routing';
import type { AdministrationHttpOperations } from '../../../administration';
import { mapAdministrationHttpError } from '../../../administration/interface/http/administration-http-error-mapping';
import { type AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';

export function createTextAiRoutingRoutes(options: {
    store: TextAiRoutingStore;
    administration: AdministrationHttpOperations;
    policy: AuthHttpPolicy;
}) {
    const app = createModuleApp('Routing configuration is invalid.');

    app.use('/admin/ai/routing*', async (c, next) => {
        c.header('Cache-Control', 'no-store');
        await next();
    });

    app.onError((error, c) => {
        if (error instanceof TextAiRoutingConflictError) {
            return c.json(
                {
                    error: {
                        code: 'ai_settings_conflict',
                        message: 'Routing changed. Refresh and review again.',
                        correlationId: randomUUID(),
                    },
                },
                409,
            );
        }

        if (
            error instanceof TextAiRoutingInvalidError ||
            error instanceof TextAiRoutingUnavailableError
        ) {
            return c.json(
                {
                    error: {
                        code: 'ai_settings_invalid',
                        message: error.message,
                        correlationId: randomUUID(),
                    },
                },
                400,
            );
        }

        const mapped = mapAdministrationHttpError(error);

        return c.json(mapped.response(randomUUID()), mapped.status);
    });

    const errors = Object.fromEntries(
        [400, 401, 403, 409].map((status) => [
            status,
            {
                description: 'Routing request rejected.',
                content: {
                    'application/json': { schema: AdminErrorResponseSchema },
                },
            },
        ]),
    );
    const response = {
        description: 'Current immutable routing revision.',
        content: {
            'application/json': { schema: TextAiRoutingResponseSchema },
        },
    };

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/ai/routing',
            tags: ['Administration'],
            security: [{ bearerAuth: [] }],
            responses: { 200: response, ...errors },
        }),
        async (c) => {
            await options.administration.authorizeOperation(
                bearerToken(c, options.policy),
                randomUUID(),
            );

            return c.json(
                {
                    revision: await options.store.current(),
                    catalog: await options.store.catalog(),
                },
                200,
            );
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/ai/routing',
            tags: ['Administration'],
            security: [{ bearerAuth: [] }],
            request: {
                body: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: TextAiRoutingPublishRequestSchema,
                        },
                    },
                },
            },
            responses: { 200: response, ...errors },
        }),
        async (c) => {
            assertRequestOrigin(c, options.policy);
            const correlationId = randomUUID();
            const principal =
                await options.administration.authorizeSensitiveOperation(
                    bearerToken(c, options.policy),
                    correlationId,
                );

            return c.json(
                {
                    revision: await options.store.publish(
                        c.req.valid('json'),
                        principal,
                        correlationId,
                    ),
                    catalog: await options.store.catalog(),
                },
                200,
            );
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/ai/routing/disable',
            tags: ['Administration'],
            security: [{ bearerAuth: [] }],
            request: {
                body: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: TextAiRoutingDisableRequestSchema,
                        },
                    },
                },
            },
            responses: { 200: response, ...errors },
        }),
        async (c) => {
            assertRequestOrigin(c, options.policy);
            const correlationId = randomUUID();
            const principal =
                await options.administration.authorizeSensitiveOperation(
                    bearerToken(c, options.policy),
                    correlationId,
                );

            return c.json(
                {
                    revision: await options.store.disable(
                        c.req.valid('json'),
                        principal,
                        correlationId,
                    ),
                    catalog: await options.store.catalog(),
                },
                200,
            );
        },
    );

    return app;
}
