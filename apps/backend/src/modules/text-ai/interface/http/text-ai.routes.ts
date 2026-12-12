import { createModuleApp } from '../../../../interface/http/module-app';
import type { OpenAPIHono } from '@hono/zod-openapi';
import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { UpdateTextAiPreferenceRequestSchema } from '@languon/contracts';
import { bodyLimit } from 'hono/body-limit';
import type { AuthenticationService } from '../../../authentication';
import type { AccessTokenSigner } from '../../../authentication';
import { AuthHttpError } from '../../../authentication/interface/http/auth-http-error';
import { mapAuthenticationHttpError } from '../../../authentication/interface/http/auth-http-error-mapping';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import type { TextAiPreferenceService } from '../../application/text-ai-preference-service';
import {
    TextAiModelUnavailableError,
    TextAiPreferenceConflictError,
    TextAiUserUnavailableError,
} from '../../domain/text-ai-preference-store';

export interface TextAiRouteDependencies {
    accessTokens: Pick<AccessTokenSigner, 'verify'>;
    authentication: Pick<AuthenticationService, 'requireActiveSession'>;
    policy: AuthHttpPolicy;
    preferences: Pick<TextAiPreferenceService, 'get' | 'update' | 'models'>;
}
export function createTextAiRoutes(
    dependencies: TextAiRouteDependencies,
): OpenAPIHono {
    const app = createModuleApp((context) =>
        context.json(
            new AuthHttpError(
                'invalid_request',
                'The request is invalid.',
                400,
            ).response(),
            400,
        ),
    );

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
    });

    for (const path of ['/text-ai/models', '/users/me/ai-model-preference']) {
        app.use(path, async (context, next) => {
            for (const [name, value] of Object.entries(
                dependencies.policy.securityHeaders(),
            )) {
                context.header(name, value);
            }

            const origin = context.req.header('Origin');
            if (origin) {
                dependencies.policy.assertCookieRequestOrigin(origin);
                context.header('Access-Control-Allow-Origin', origin);
                context.header('Access-Control-Allow-Credentials', 'true');
                context.header('Vary', 'Origin');
            }

            await next();
        });

        app.use(
            path,
            bodyLimit({
                maxSize: 4096,
                onError: (context) =>
                    context.json(
                        new AuthHttpError(
                            'invalid_request',
                            'The request body is too large.',
                            413,
                        ).response(),
                        413,
                    ),
            }),
        );

        app.options(path, (context) => {
            dependencies.policy.assertCookieRequestOrigin(
                context.req.header('Origin') ?? null,
            );

            context.header('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
            context.header(
                'Access-Control-Allow-Headers',
                'Authorization, Content-Type, X-Correlation-ID',
            );

            return context.body(null, 204);
        });
    }

    app.onError((error, context) => {
        if (error instanceof TextAiModelUnavailableError) {
            return context.json(
                {
                    error: {
                        code: 'model_unavailable' as const,
                        message: error.message,
                        correlationId:
                            context.req.header('X-Correlation-ID') ??
                            crypto.randomUUID(),
                    },
                },
                409,
            );
        }

        const mapped =
            error instanceof TextAiPreferenceConflictError
                ? new AuthHttpError(
                      'conflict',
                      'The preference changed. Reload it and reapply your changes.',
                      409,
                  )
                : error instanceof TextAiUserUnavailableError
                  ? new AuthHttpError(
                        'authentication_required',
                        'Authentication is required.',
                        401,
                    )
                  : mapAuthenticationHttpError(error);

        return context.json(
            mapped.response(context.req.header('X-Correlation-ID')),
            mapped.status,
        );
    });

    const authenticate = async (authorization: string | undefined) => {
        const token = dependencies.policy.parseBearerAuthorization(
            authorization ?? null,
        );
        const claims = await dependencies.accessTokens.verify(token);
        await dependencies.authentication.requireActiveSession({
            sessionId: claims.sessionId,
            userId: claims.userId,
        });

        return claims.userId;
    };

    app.openapi(typeSpecRoute(app, 'getTextAiModels', {}), async (context) =>
        context.json(
            await dependencies.preferences.models(
                await authenticate(context.req.header('Authorization')),
            ),
            200,
        ),
    );

    app.openapi(
        typeSpecRoute(app, 'getTextAiPreference', {}),
        async (context) =>
            context.json(
                await dependencies.preferences.get(
                    await authenticate(context.req.header('Authorization')),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'updateTextAiPreference', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: UpdateTextAiPreferenceRequestSchema,
                    },
                },
            },
        }),
        async (context) =>
            context.json(
                await dependencies.preferences.update(
                    await authenticate(context.req.header('Authorization')),
                    context.req.valid('json'),
                ),
                200,
            ),
    );

    return app;
}
