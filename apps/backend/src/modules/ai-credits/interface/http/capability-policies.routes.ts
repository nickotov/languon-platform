import {
    bearerToken,
    assertRequestOrigin,
} from '../../../../interface/http/module-app';
import { createModuleApp } from '../../../../interface/http/module-app';
import type { ChargingPolicyStore } from '../../application/charging-policy-store';
import { randomUUID } from 'node:crypto';
import { createRoute } from '@hono/zod-openapi';
import {
    AdminErrorResponseSchema,
    AiAccountingSettingsSchema,
    AiAccountingSettingsPublishSchema,
    CapabilityPolicySchema,
    CapabilityPolicyPublishSchema,
} from '@languon/contracts';
import { z } from 'zod';
import type { AdministrationHttpOperations } from '../../../administration';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { mapAdministrationHttpError } from '../../../administration/interface/http/administration-http-error-mapping';
import { CapabilityPolicyConflictError } from '../../domain/charging-policy-errors';

export function createCapabilityPolicyRoutes(options: {
    store: Pick<
        ChargingPolicyStore,
        'listPolicies' | 'publishPolicy' | 'readSettings' | 'publishSettings'
    >;
    administration: AdministrationHttpOperations;
    policy: AuthHttpPolicy;
}) {
    const app = createModuleApp();

    app.use('/admin/ai/capability-policies', async (c, next) => {
        c.header('Cache-Control', 'no-store');
        await next();
    });

    app.onError((error, c) => {
        if (error instanceof CapabilityPolicyConflictError) {
            return c.json(
                {
                    error: {
                        code: 'ai_settings_conflict' as const,
                        message: 'The policy changed. Refresh and try again.',
                        correlationId: randomUUID(),
                    },
                },
                409,
            );
        }

        const mapped = mapAdministrationHttpError(error);

        return c.json(mapped.response(randomUUID()), mapped.status);
    });

    const json = (schema: z.ZodType) => ({
        content: { 'application/json': { schema } },
        description: 'Capability charging policy.',
    });
    const errors = {
        400: json(AdminErrorResponseSchema),
        401: json(AdminErrorResponseSchema),
        403: json(AdminErrorResponseSchema),
        409: json(AdminErrorResponseSchema),
        500: json(AdminErrorResponseSchema),
    };

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/ai/capability-policies',
            tags: ['Administration'],
            security: [{ bearerAuth: [] }],
            responses: {
                200: json(
                    z.object({ policies: z.array(CapabilityPolicySchema) }),
                ),
                ...errors,
            },
        }),
        async (c) => {
            const token = bearerToken(c, options.policy);

            await options.administration.authorizeOperation(
                token,
                randomUUID(),
            );

            const policies = await options.store.listPolicies();

            return c.json({ policies }, 200);
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/ai/capability-policies',
            tags: ['Administration'],
            security: [{ bearerAuth: [] }],
            request: {
                body: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: CapabilityPolicyPublishSchema,
                        },
                    },
                },
            },
            responses: { 200: json(CapabilityPolicySchema), ...errors },
        }),
        async (c) => {
            assertRequestOrigin(c, options.policy);
            const token = bearerToken(c, options.policy);
            const correlationId = randomUUID();
            const principal =
                await options.administration.authorizeSensitiveOperation(
                    token,
                    correlationId,
                );
            const policy = await options.store.publishPolicy(
                c.req.valid('json'),
                principal,
                correlationId,
            );

            return c.json(policy, 200);
        },
    );

    app.use('/admin/ai/accounting-settings', async (c, next) => {
        c.header('Cache-Control', 'no-store');
        await next();
    });

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/ai/accounting-settings',
            tags: ['Administration'],
            security: [{ bearerAuth: [] }],
            responses: { 200: json(AiAccountingSettingsSchema), ...errors },
        }),
        async (c) => {
            const token = bearerToken(c, options.policy);

            await options.administration.authorizeOperation(
                token,
                randomUUID(),
            );

            const settings = await options.store.readSettings();

            return c.json(settings, 200);
        },
    );

    app.openapi(
        createRoute({
            method: 'patch',
            path: '/admin/ai/accounting-settings',
            tags: ['Administration'],
            security: [{ bearerAuth: [] }],
            request: {
                body: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: AiAccountingSettingsPublishSchema,
                        },
                    },
                },
            },
            responses: { 200: json(AiAccountingSettingsSchema), ...errors },
        }),
        async (c) => {
            assertRequestOrigin(c, options.policy);
            const token = bearerToken(c, options.policy);
            const correlationId = randomUUID();
            const principal =
                await options.administration.authorizeSensitiveOperation(
                    token,
                    correlationId,
                );
            const settings = await options.store.publishSettings(
                c.req.valid('json'),
                principal,
                correlationId,
            );

            return c.json(settings, 200);
        },
    );

    return app;
}
