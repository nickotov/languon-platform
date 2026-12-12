import type { Context } from 'hono';
import type { TextActor } from '../../application/text-actor';
import {
    bearerToken,
    createModuleApp,
} from '../../../../interface/http/module-app';
import {
    actionAllowanceRequestMiddleware,
    actionAllowanceErrorResponse,
} from '../../../ai-credits/interface/http/action-allowance';
import type { MiddlewareHandler } from 'hono';
import { randomUUID } from 'node:crypto';
import { z } from '@hono/zod-openapi';
import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';
import {
    TextErrorCodeSchema,
    TextJobIdParamsSchema,
    EnqueueTextDetectionRequestSchema,
    EnqueueTextTranslationRequestSchema,
} from '@languon/contracts';
import { TextsAiError } from '../../application/ports/texts-ai-provider';
import type { TextsJobService } from '../../application/texts-job-service';
import {
    InvalidBearerAuthorizationError,
    InvalidRequestOriginError,
    type AuthHttpPolicy,
} from '../../../../interface/http/auth-http-policy';
import { TextAiSelectionUnavailableError } from '../../../text-ai/application/text-ai-admission-participant';
import { mapDictionaryHttpError } from '../../../dictionaries/interface/http/dictionary-http-error-mapping';

export function createTextsJobRoutes({
    service,
    authenticate,
    policy,
}: {
    service: TextsJobService;
    authenticate: (token: string) => Promise<TextActor>;
    policy: AuthHttpPolicy;
}) {
    const app = createModuleApp();
    const ownedPaths = ['/texts/ai/*'] as const;
    const useOwned = (middleware: MiddlewareHandler) => {
        app.use('*', (context, next) => {
            const owned = ownedPaths.some((path) =>
                path.endsWith('/*')
                    ? context.req.path.startsWith(path.slice(0, -1))
                    : context.req.path === path,
            );

            return owned ? middleware(context, next) : next();
        });
    };

    useOwned(async (c, next) => {
        c.header('Cache-Control', 'private, no-store');
        c.header('Referrer-Policy', 'no-referrer');
        c.header('X-Robots-Tag', 'noindex, nofollow');
        const origin = c.req.header('Origin');
        if (origin) {
            policy.assertCookieRequestOrigin(origin);
            c.header('Access-Control-Allow-Origin', origin);
            c.header('Vary', 'Origin');
        }

        await next();
    });

    for (const path of ownedPaths) {
        app.options(path, (c) => {
            const origin = c.req.header('Origin');
            policy.assertCookieRequestOrigin(origin ?? null);
            c.header('Access-Control-Allow-Origin', origin!);
            c.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
            c.header(
                'Access-Control-Allow-Headers',
                'Authorization, Content-Type, X-Correlation-ID, X-Languon-Share-Key',
            );

            c.header('Vary', 'Origin');

            return c.body(null, 204);
        });
    }

    useOwned(
        bodyLimit({
            maxSize: 512_000,
            onError: (c) =>
                c.json(
                    {
                        error: {
                            code: 'invalid_request',
                            message: 'The request is too large.',
                            correlationId: randomUUID(),
                        },
                    },
                    413,
                ),
        }),
    );

    app.use('*', actionAllowanceRequestMiddleware);
    app.onError((error, c) => {
        const allowanceError = actionAllowanceErrorResponse(error, c);
        if (allowanceError) {
            return allowanceError;
        }

        if (error instanceof InvalidRequestOriginError) {
            return c.json(
                {
                    error: {
                        code: 'invalid_request',
                        message: 'The request origin is not allowed.',
                        correlationId: randomUUID(),
                    },
                },
                403,
            );
        }

        if (error instanceof TextsAiError) {
            const parsed = TextErrorCodeSchema.safeParse(error.code);
            const code = parsed.success
                ? parsed.data
                : error.code === 'model_request_too_large'
                  ? 'invalid_request'
                  : 'service_unavailable';
            const status =
                code === 'authentication_required'
                    ? 401
                    : code === 'ai_credits_exhausted'
                      ? 402
                      : code.endsWith('_not_found')
                        ? 404
                        : code === 'version_conflict' ||
                            code === 'idempotency_conflict' ||
                            code === 'generation_proposal_expired' ||
                            code === 'generation_not_reviewable'
                          ? 409
                          : code === 'rate_limited'
                            ? 429
                            : code === 'invalid_request' ||
                                code === 'model_capacity_exceeded'
                              ? 400
                              : 503;

            return c.json(
                {
                    error: {
                        code,
                        message:
                            error.code === 'model_request_too_large'
                                ? error.message
                                : 'The text AI operation could not be completed.',
                        correlationId: randomUUID(),
                    },
                },
                status,
            );
        }

        if (error instanceof TextAiSelectionUnavailableError) {
            return c.json(
                {
                    error: {
                        code: 'generation_not_available',
                        message:
                            'AI is unavailable right now. Try again later.',
                        correlationId: randomUUID(),
                    },
                },
                503,
            );
        }

        if (
            error instanceof z.ZodError ||
            (error instanceof HTTPException && error.status === 400)
        ) {
            return c.json(
                {
                    error: {
                        code: 'invalid_request',
                        message: 'The request is invalid.',
                        correlationId: randomUUID(),
                    },
                },
                400,
            );
        }

        const mapped = mapDictionaryHttpError(error);
        if (mapped && mapped.status === 401) {
            return c.json(
                {
                    error: {
                        code: 'authentication_required',
                        message: 'Sign in to continue.',
                        correlationId: randomUUID(),
                    },
                },
                401,
            );
        }

        return c.json(
            {
                error: {
                    code: 'internal_error',
                    message: 'The text AI operation could not be completed.',
                    correlationId: randomUUID(),
                },
            },
            500,
        );
    });

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
    });

    const resolveActor = (c: Context) => {
        // Availability has precedence over authentication on disabled Texts AI routes.
        service.assertAvailable();
        try {
            return authenticate(bearerToken(c, policy));
        } catch (error) {
            if (error instanceof InvalidBearerAuthorizationError) {
                throw new TextsAiError('authentication_required');
            }

            throw error;
        }
    };

    app.openapi(
        typeSpecRoute(app, 'enqueueTextLanguageDetection', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: EnqueueTextDetectionRequestSchema,
                    },
                },
            },
        }),
        async (c) =>
            c.json(
                {
                    job: await service.detect(
                        await resolveActor(c),
                        c.req.valid('json'),
                        c.req.raw.signal,
                    ),
                },
                202,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'enqueueTextTranslation', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: EnqueueTextTranslationRequestSchema,
                    },
                },
            },
        }),
        async (c) =>
            c.json(
                {
                    job: await service.translate(
                        await resolveActor(c),
                        c.req.valid('json'),
                        c.req.raw.signal,
                    ),
                },
                202,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'getTextAiJob', { params: TextJobIdParamsSchema }),
        async (c) =>
            c.json(
                {
                    job: await service.get(
                        await resolveActor(c),
                        c.req.valid('param').jobId,
                        c.req.raw.signal,
                    ),
                },
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'cancelTextAiJob', {
            params: TextJobIdParamsSchema,
        }),
        async (c) =>
            c.json(
                {
                    job: await service.cancel(
                        await resolveActor(c),
                        c.req.valid('param').jobId,
                        c.req.raw.signal,
                    ),
                },
                200,
            ),
    );

    return app;
}
