import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { type OpenAPIHono } from '@hono/zod-openapi';
import {
    TextAiProbeRequestSchema,
    TextAiProbeRecoveryRequestSchema,
} from '@languon/contracts';
import type { AdministrationRouteDependencies } from './administration.routes';
import { AdministrationHttpError } from './administration-http-error';

export function registerAdminTextAiProbeRoutes(
    app: OpenAPIHono,
    dependencies: AdministrationRouteDependencies,
) {
    const authorize = async (
        header: string | undefined,
        id: string,
        sensitive: boolean,
    ) => {
        const token = dependencies.policy.parseBearerAuthorization(
            header ?? null,
        );

        return sensitive
            ? dependencies.administration.authorizeSensitiveOperation(token, id)
            : dependencies.administration.authorizeOperation(token, id);
    };
    const service = () => {
        if (!dependencies.textAiProbes) {
            throw new AdministrationHttpError(
                'probe_route_unavailable',
                'Model checks are not configured.',
                503,
            );
        }

        return dependencies.textAiProbes;
    };

    app.openapi(
        typeSpecRoute(app, 'listAdminTextAiProbes', {}),
        async (context) => {
            await authorize(
                context.req.header('Authorization'),
                randomUUID(),
                false,
            );

            return context.json(await service().list(), 200);
        },
    );

    app.openapi(
        typeSpecRoute(app, 'runAdminTextAiProbe', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: TextAiProbeRequestSchema,
                    },
                },
            },
        }),
        async (context) => {
            const origin = context.req.header('Origin');
            if (!origin) {
                throw new AdministrationHttpError(
                    'invalid_request',
                    'A trusted origin is required.',
                    403,
                );
            }

            dependencies.policy.assertCookieRequestOrigin(origin);
            const principal = await authorize(
                context.req.header('Authorization'),
                randomUUID(),
                false,
            );

            return context.json(
                await service().run(
                    principal,
                    context.req.valid('json'),
                    context.req.raw.signal,
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'recoverAdminTextAiProbe', {
            params: z.object({ probeId: z.uuid() }),
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: TextAiProbeRecoveryRequestSchema,
                    },
                },
            },
        }),
        async (context) => {
            const origin = context.req.header('Origin');
            if (!origin) {
                throw new AdministrationHttpError(
                    'invalid_request',
                    'A trusted origin is required.',
                    403,
                );
            }

            dependencies.policy.assertCookieRequestOrigin(origin);
            const principal = await authorize(
                context.req.header('Authorization'),
                randomUUID(),
                true,
            );

            return context.json(
                await service().recover(
                    principal,
                    context.req.valid('param').probeId,
                    context.req.valid('json'),
                ),
                200,
            );
        },
    );
}
