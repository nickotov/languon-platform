import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { createModuleApp } from '../../../../interface/http/module-app';
import type { OpenAPIHono } from '@hono/zod-openapi';
import {
    PasskeyAuthenticationOptionsRequestSchema,
    PasskeyAuthenticationVerifyRequestSchema,
    PasskeyIdParamsSchema,
    PasskeyRegistrationOptionsRequestSchema,
    PasskeyRegistrationVerifyRequestSchema,
    RenamePasskeyRequestSchema,
} from '@languon/contracts';
import type { z } from 'zod';

import { authHttpBodyLimit, safeCorrelationId } from './auth-http-body-limit';
import { AuthHttpError } from './auth-http-error';
import { mapAuthenticationHttpError } from './auth-http-error-mapping';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import type { PasskeyHttpOperations } from './passkey-http-operations';

const body = (schema: z.ZodType) => ({
    content: { 'application/json': { schema } },
    required: true,
});

export function createPasskeyAuthRoutes(input: {
    operations: PasskeyHttpOperations;
    policy: AuthHttpPolicy;
}): OpenAPIHono {
    const app = createModuleApp((context) =>
        context.json(
            new AuthHttpError(
                'invalid_request',
                'The request is invalid.',
                400,
            ).response(
                safeCorrelationId(context.req.header('X-Correlation-ID')),
            ),
            400,
        ),
    );
    const bearer = (authorization: string | undefined) =>
        input.policy.parseBearerAuthorization(authorization ?? null);
    const assertOrigin = (origin: string | undefined) =>
        input.policy.assertCookieRequestOrigin(origin ?? null);

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        bearerFormat: 'JWT',
        scheme: 'bearer',
        type: 'http',
    });

    app.onError((error, context) => {
        const correlationId = safeCorrelationId(
            context.req.header('X-Correlation-ID'),
        );
        const mapped = mapAuthenticationHttpError(error);
        if (mapped.retryAfterSeconds) {
            context.header('Retry-After', String(mapped.retryAfterSeconds));
        }

        return context.json(mapped.response(correlationId), mapped.status);
    });

    app.use('/auth/*', async (context, next) => {
        for (const [name, value] of Object.entries(
            input.policy.securityHeaders(),
        )) {
            context.header(name, value);
        }

        const origin = context.req.header('Origin');
        if (origin) {
            try {
                input.policy.assertCookieRequestOrigin(origin);
                context.header('Access-Control-Allow-Origin', origin);
                context.header('Access-Control-Allow-Credentials', 'true');
                context.header('Vary', 'Origin');
            } catch {
                // The operation maps a disallowed origin to a safe response.
            }
        }

        await next();
    });

    app.use('/auth/*', authHttpBodyLimit);

    app.openapi(
        typeSpecRoute(app, 'getPasskeyRegistrationOptions', {
            body: body(PasskeyRegistrationOptionsRequestSchema),
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));

            return context.json(
                await input.operations.registrationOptions(
                    bearer(context.req.header('Authorization')),
                    requestMetadata(context, input.policy),
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'verifyPasskeyRegistration', {
            body: body(PasskeyRegistrationVerifyRequestSchema),
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));

            return context.json(
                await input.operations.verifyRegistration(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('json'),
                    requestMetadata(context, input.policy),
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'getPasskeyAuthenticationOptions', {
            body: body(PasskeyAuthenticationOptionsRequestSchema),
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));

            return context.json(
                await input.operations.authenticationOptions(
                    requestMetadata(context, input.policy),
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'verifyPasskeyAuthentication', {
            body: body(PasskeyAuthenticationVerifyRequestSchema),
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));
            const result = await input.operations.verifyAuthentication(
                context.req.valid('json'),
                requestMetadata(context, input.policy),
            );

            context.header(
                'Set-Cookie',
                input.policy.createRefreshCookie(
                    result.refreshCredential,
                    result.response.session.expiresAt,
                ),
            );

            return context.json(result.response, 200);
        },
    );

    registerManagementRoutes(app, input, bearer, assertOrigin);

    return app;
}

function registerManagementRoutes(
    app: OpenAPIHono,
    input: { operations: PasskeyHttpOperations; policy: AuthHttpPolicy },
    bearer: (authorization: string | undefined) => string,
    assertOrigin: (origin: string | undefined) => void,
): void {
    app.openapi(typeSpecRoute(app, 'listPasskeys', {}), async (context) =>
        context.json(
            await input.operations.list(
                bearer(context.req.header('Authorization')),
                requestMetadata(context, input.policy),
            ),
            200,
        ),
    );

    app.openapi(
        typeSpecRoute(app, 'renamePasskey', {
            params: PasskeyIdParamsSchema,
            body: body(RenamePasskeyRequestSchema),
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));

            return context.json(
                await input.operations.rename(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('param').passkeyId,
                    context.req.valid('json'),
                    requestMetadata(context, input.policy),
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'revokePasskey', { params: PasskeyIdParamsSchema }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));

            return context.json(
                await input.operations.revoke(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('param').passkeyId,
                    requestMetadata(context, input.policy),
                ),
                200,
            );
        },
    );
}
