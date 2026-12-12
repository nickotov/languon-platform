import {
    createModuleApp,
    bearerToken,
} from '../../../../interface/http/module-app';
import type { OpenAPIHono } from '@hono/zod-openapi';
import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { z } from 'zod';
import type { AuthenticationService } from '../../../authentication';
import type { AccessTokenSigner } from '../../../authentication';
import { AuthHttpError } from '../../../authentication/interface/http/auth-http-error';
import { mapAuthenticationHttpError } from '../../../authentication/interface/http/auth-http-error-mapping';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import type { LearnerAiCreditBalanceService } from '../../application/learner-ai-credit-balance';

export interface LearnerAiCreditBalanceRouteDependencies {
    accessTokens: Pick<AccessTokenSigner, 'verify'>;
    authentication: Pick<AuthenticationService, 'requireActiveSession'>;
    policy: AuthHttpPolicy;
    balances: LearnerAiCreditBalanceService;
}

export function createLearnerAiCreditBalanceRoutes(
    dependencies: LearnerAiCreditBalanceRouteDependencies,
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
    const path = '/users/me/ai-credits';
    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
    });

    app.use(path, async (context, next) => {
        for (const [name, value] of Object.entries(
            dependencies.policy.securityHeaders(),
        )) {
            context.header(name, value);
        }

        context.header('Cache-Control', 'private, no-store');
        const origin = context.req.header('Origin');
        if (origin) {
            dependencies.policy.assertCookieRequestOrigin(origin);
            context.header('Access-Control-Allow-Origin', origin);
            context.header('Access-Control-Allow-Credentials', 'true');
            context.header('Vary', 'Origin');
        }

        await next();
    });

    app.options(path, (context) => {
        dependencies.policy.assertCookieRequestOrigin(
            context.req.header('Origin') ?? null,
        );

        context.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
        context.header(
            'Access-Control-Allow-Headers',
            'Authorization, Content-Type, X-Correlation-ID',
        );

        return context.body(null, 204);
    });

    app.onError((error, context) => {
        const mapped = mapAuthenticationHttpError(error);

        return context.json(
            mapped.response(context.req.header('X-Correlation-ID')),
            mapped.status,
        );
    });

    app.openapi(
        typeSpecRoute(app, 'getLearnerCreditBalance', {
            query: z.object({}).strict(),
        }),
        async (context) => {
            const token = bearerToken(context, dependencies.policy);
            const claims = await dependencies.accessTokens.verify(token);
            await dependencies.authentication.requireActiveSession({
                sessionId: claims.sessionId,
                userId: claims.userId,
            });

            return context.json(
                await dependencies.balances.get(claims.userId),
                200,
            );
        },
    );

    return app;
}
