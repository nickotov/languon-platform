import {
    bearerToken,
    assertRequestOrigin,
} from '../../../../interface/http/module-app';
import { createModuleApp } from '../../../../interface/http/module-app';
import type { ChargingPolicyStore } from '../../application/charging-policy-store';
import { randomUUID } from 'node:crypto';
import { createRoute } from '@hono/zod-openapi';
import {
    ModelPricePublishRequestSchema,
    ModelPriceSchema,
    ModelPricesResponseSchema,
    AdminErrorResponseSchema,
} from '@languon/contracts';
import { z } from 'zod';
import type { AdministrationHttpOperations } from '../../../administration';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { mapAdministrationHttpError } from '../../../administration/interface/http/administration-http-error-mapping';
import {
    ModelPriceConflictError,
    ModelPriceUnavailableError,
} from '../../domain/charging-policy-errors';

export function createModelPriceRoutes(options: {
    store: Pick<ChargingPolicyStore, 'listPrices' | 'publishPrice'>;
    administration: AdministrationHttpOperations;
    policy: AuthHttpPolicy;
    publishingEnabled?: boolean;
}) {
    const app = createModuleApp();

    app.use('/admin/ai/model-prices', async (c, next) => {
        c.header('Cache-Control', 'no-store');
        await next();
    });

    app.onError((error, c) => {
        if (error instanceof ModelPriceConflictError) {
            return c.json(
                {
                    error: {
                        code: 'ai_settings_conflict',
                        message: 'The price changed. Refresh and try again.',
                        correlationId: randomUUID(),
                    },
                },
                409,
            );
        }

        if (error instanceof ModelPriceUnavailableError) {
            return c.json(
                {
                    error: {
                        code: 'invalid_request',
                        message: 'The model or its rates are invalid.',
                        correlationId: randomUUID(),
                    },
                },
                400,
            );
        }

        const mapped = mapAdministrationHttpError(error);

        return c.json(mapped.response(randomUUID()), mapped.status);
    });

    const response = (
        schema: typeof ModelPriceSchema | typeof ModelPricesResponseSchema,
    ) => ({
        content: { 'application/json': { schema } },
        description: 'Current immutable model prices.',
    });
    const errors = {
        400: {
            content: {
                'application/json': { schema: AdminErrorResponseSchema },
            },
            description: 'Invalid request.',
        },
        401: {
            content: {
                'application/json': { schema: AdminErrorResponseSchema },
            },
            description: 'Authentication required.',
        },
        403: {
            content: {
                'application/json': { schema: AdminErrorResponseSchema },
            },
            description: 'Owner or recent authentication required.',
        },
        409: {
            content: {
                'application/json': { schema: AdminErrorResponseSchema },
            },
            description: 'Price changed.',
        },
    };

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/ai/model-prices',
            tags: ['Administration'],
            security: [{ bearerAuth: [] }],
            responses: { 200: response(ModelPricesResponseSchema), ...errors },
        }),
        async (c) => {
            const token = bearerToken(c, options.policy);

            await options.administration.authorizeOperation(
                token,
                randomUUID(),
            );

            const prices = await options.store.listPrices();

            return c.json({ prices }, 200);
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/ai/model-prices',
            tags: ['Administration'],
            security: [{ bearerAuth: [] }],
            request: {
                body: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: ModelPricePublishRequestSchema,
                        },
                    },
                },
            },
            responses: { 200: response(ModelPriceSchema), ...errors },
        }),
        async (c) => {
            assertRequestOrigin(c, options.policy);
            const correlation = z
                .string()
                .uuid()
                .safeParse(c.req.header('X-Correlation-ID'));
            const correlationId = correlation.success
                ? correlation.data
                : randomUUID();
            const token = bearerToken(c, options.policy);
            const principal =
                await options.administration.authorizeSensitiveOperation(
                    token,
                    correlationId,
                );

            if (options.publishingEnabled === false) {
                return c.json(
                    {
                        error: {
                            code: 'access_denied',
                            message:
                                'Model price publication is disabled until compatible API and worker versions are deployed.',
                            correlationId,
                        },
                    },
                    403,
                );
            }

            const price = await options.store.publishPrice(
                c.req.valid('json'),
                principal,
                correlationId,
            );

            return c.json(price, 200);
        },
    );

    return app;
}
