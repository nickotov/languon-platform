import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { createModuleApp } from '../../../../interface/http/module-app';
import { randomUUID } from 'node:crypto';
import type { OpenAPIHono } from '@hono/zod-openapi';

import { z } from 'zod';
import {
    adminMcpIssueTokenSchema,
    adminMcpRevokeTokenSchema,
    adminMcpAuditQuerySchema,
} from '@languon/contracts';
import type { AdministrationHttpOperations } from '../../../administration';
import { mapAdministrationHttpError } from '../../../administration/interface/http/administration-http-error-mapping';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { InvalidRequestOriginError } from '../../../../interface/http/auth-http-policy';
import { authHttpBodyLimit } from '../../../authentication/interface/http/auth-http-body-limit';
import type { AdminMcpCredentialService } from '../../application/admin-mcp-credential-service';
import { AdminMcpError } from '../../domain/admin-mcp';

export function createAdminMcpTokenRoutes(input: {
    appEnvironment: 'development' | 'test' | 'staging' | 'production';
    administration: Pick<
        AdministrationHttpOperations,
        'authorizeSensitiveOperation' | 'authorizeOperation'
    >;
    policy: AuthHttpPolicy;
    credentials: AdminMcpCredentialService;
}): OpenAPIHono {
    const app = createModuleApp(
        'Review the token fields and finite permission limits.',
    );

    if (
        input.appEnvironment !== 'development' &&
        input.appEnvironment !== 'test'
    ) {
        return app;
    }

    app.use('/admin/mcp/*', authHttpBodyLimit);
    app.use('/admin/mcp/*', async (c, next) => {
        c.header('Cache-Control', 'no-store');
        c.header('Referrer-Policy', 'no-referrer');
        const origin = c.req.header('Origin');
        if (origin) {
            input.policy.assertCookieRequestOrigin(origin);
        }

        await next();
    });

    app.onError((error, c) => {
        if (error instanceof AdminMcpError) {
            const status =
                error.code === 'unauthorized'
                    ? 401
                    : error.code === 'not_found'
                      ? 404
                      : 403;

            return c.json(
                {
                    error: {
                        code: error.code,
                        message: error.message,
                        correlationId: randomUUID(),
                    },
                },
                status,
            );
        }

        const mapped = mapAdministrationHttpError(error);

        return c.json(mapped.response(randomUUID()), mapped.status);
    });

    const body = <S extends z.ZodType>(schema: S) => ({
        required: true,
        content: { 'application/json': { schema } },
    });

    const authorize = (header: string | undefined, sensitive: boolean) => {
        const bearer = input.policy.parseBearerAuthorization(header ?? null);

        return sensitive
            ? input.administration.authorizeSensitiveOperation(
                  bearer,
                  randomUUID(),
              )
            : input.administration.authorizeOperation(bearer, randomUUID());
    };
    const assertOrigin = (origin: string | undefined) => {
        if (!origin) {
            throw new InvalidRequestOriginError();
        }

        input.policy.assertCookieRequestOrigin(origin);
    };

    app.openapi(typeSpecRoute(app, 'listAdminMcpTokens', {}), async (c) => {
        const principal = await authorize(c.req.header('Authorization'), false);

        return c.json(
            {
                tokens: await input.credentials.list(principal.actor.id),
            },
            200,
        );
    });

    app.openapi(
        typeSpecRoute(app, 'issueAdminMcpToken', {
            body: body(adminMcpIssueTokenSchema),
        }),
        async (c) => {
            assertOrigin(c.req.header('Origin'));
            const principal = await authorize(
                c.req.header('Authorization'),
                true,
            );
            const result = await input.credentials.issue(
                principal,
                c.req.valid('json'),
            );

            return c.json(result, 201);
        },
    );

    app.openapi(
        typeSpecRoute(app, 'revokeAdminMcpToken', {
            params: z.object({ tokenId: z.uuid() }),
            body: body(adminMcpRevokeTokenSchema),
        }),
        async (c) => {
            assertOrigin(c.req.header('Origin'));
            // Deliberate containment exception: valid admin session, no recent-auth step-up.
            const principal = await authorize(
                c.req.header('Authorization'),
                false,
            );

            await input.credentials.revoke(
                principal,
                c.req.valid('param').tokenId,
                c.req.valid('json').reason,
            );

            return c.json({ success: true as const }, 200);
        },
    );

    app.openapi(
        typeSpecRoute(app, 'listAdminMcpAuditEvents', {
            query: adminMcpAuditQuerySchema,
        }),
        async (c) => {
            const principal = await authorize(
                c.req.header('Authorization'),
                false,
            );

            return c.json(
                await input.credentials.audit(
                    principal.actor.id,
                    c.req.valid('query'),
                ),
                200,
            );
        },
    );

    return app;
}
