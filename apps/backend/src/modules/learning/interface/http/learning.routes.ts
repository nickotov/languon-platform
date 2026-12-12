import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import {
    learningTargetGuard,
    type AuthenticateLearner,
} from './learning-target';
import { createModuleApp } from '../../../../interface/http/module-app';
import { randomUUID } from 'node:crypto';
import type { OpenAPIHono } from '@hono/zod-openapi';
import { z } from '@hono/zod-openapi';
import {
    DictionaryIdParamsSchema,
    DictionaryShareKeyHeadersSchema,
    SharedDictionaryParamsSchema,
    FlashcardAttemptRequestSchema,
    FlashcardItemsRequestSchema,
    FlashcardPreferencesPutRequestSchema,
    FlashcardPrepareRequestSchema,
    FlashcardUndoRequestSchema,
    LearningEntriesQuerySchema,
    LearningErrorCodeSchema,
    type LearningErrorCode,
} from '@languon/contracts';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import { mapDictionaryHttpError } from '../../../dictionaries/interface/http/dictionary-http-error-mapping';
import {
    LearningAuthenticationRequiredError,
    LearningConflictError,
    LearningEntryUnavailableError,
    LearningInvalidRequestError,
    LearningUnavailableError,
} from '../../domain/errors';
import type { LearningService } from '../../application/learning-service';

const body = (schema: z.ZodType) => ({
    content: { 'application/json': { schema } },
    required: true,
});

const correlation = (context: Context) => {
    const candidate = context.req.header('X-Correlation-ID');

    return candidate && /^[0-9a-f-]{36}$/i.test(candidate)
        ? candidate
        : randomUUID();
};
const failure = (
    context: Context,
    code: LearningErrorCode,
    status: ContentfulStatusCode,
    message: string,
    retryAfterSeconds?: number,
) => {
    if (retryAfterSeconds !== undefined) {
        context.header('Retry-After', String(retryAfterSeconds));
    }

    return context.json(
        {
            error: {
                code,
                message,
                correlationId: correlation(context),
                ...(retryAfterSeconds === undefined
                    ? {}
                    : { retryAfterSeconds }),
            },
        },
        status,
    );
};

export function createLearningRoutes({
    authenticate,
    policy,
    service,
}: {
    authenticate: AuthenticateLearner;
    policy: AuthHttpPolicy;
    service: LearningService;
}): OpenAPIHono {
    const app = createModuleApp((context) =>
        failure(context, 'invalid_request', 400, 'The request is invalid.'),
    );

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
    });

    app.use('*', async (context, next) => {
        context.header('Cache-Control', 'private, no-store');
        context.header('Referrer-Policy', 'no-referrer');
        context.header('X-Robots-Tag', 'noindex, nofollow');
        const origin = context.req.header('Origin');
        if (origin) {
            policy.assertCookieRequestOrigin(origin);
            context.header('Access-Control-Allow-Origin', origin);
            context.header('Vary', 'Origin');
        }

        await next();
    });

    app.use(
        '*',
        bodyLimit({
            maxSize: 600_000,
            onError: (context) =>
                failure(
                    context,
                    'invalid_request',
                    413,
                    'The request body is too large.',
                ),
        }),
    );

    app.onError((error, context) => {
        if (error instanceof HTTPException && error.status === 400) {
            return failure(
                context,
                'invalid_request',
                400,
                'The request is invalid.',
            );
        }

        if (error instanceof LearningEntryUnavailableError) {
            return failure(
                context,
                'entry_not_found',
                404,
                'The entry is no longer available.',
            );
        }

        if (error instanceof LearningUnavailableError) {
            return failure(
                context,
                context.req.path.includes('/shared-dictionaries/')
                    ? 'shared_dictionary_not_found'
                    : 'dictionary_not_found',
                404,
                'The dictionary was not found.',
            );
        }

        if (error instanceof LearningAuthenticationRequiredError) {
            return failure(
                context,
                'authentication_required',
                401,
                'Authentication is required.',
            );
        }

        if (error instanceof LearningInvalidRequestError) {
            return failure(
                context,
                'invalid_request',
                400,
                'The request is invalid.',
            );
        }

        if (error instanceof LearningConflictError) {
            const code = {
                preferences_conflict: 'version_conflict',
                stale_content: 'learning_version_conflict',
                operation_conflict: 'idempotency_conflict',
                undo_conflict: 'undo_conflict',
            } as const;

            return failure(
                context,
                code[error.reason],
                409,
                'The learning state changed. Reload or retry the operation.',
            );
        }

        const mapped = mapDictionaryHttpError(error);
        const code = LearningErrorCodeSchema.safeParse(mapped.code);

        return failure(
            context,
            code.success ? code.data : 'internal_error',
            code.success ? mapped.status : 500,
            code.success ? mapped.message : 'An unexpected error occurred.',
            mapped.retryAfterSeconds,
        );
    });

    app.options('/learning/*', (context) => {
        context.header(
            'Access-Control-Allow-Methods',
            'GET, POST, PUT, OPTIONS',
        );

        context.header(
            'Access-Control-Allow-Headers',
            'Authorization, Content-Type, X-Correlation-ID, X-Languon-Share-Key',
        );

        context.header('Access-Control-Max-Age', '600');

        return context.body(null, 204);
    });

    app.openapi(typeSpecRoute(app, 'getLearningCapabilities', {}), (context) =>
        context.json(service.capabilities(), 200),
    );

    const register = (params: z.ZodObject, shared: boolean) => {
        const request = {
            params,
            ...(shared ? { headers: DictionaryShareKeyHeadersSchema } : {}),
        };
        const target = learningTargetGuard(
            policy,
            service.admission,
            authenticate,
            shared,
        );
        const metadata = (context: Context) => requestMetadata(context, policy);

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'listSharedLearningEntries'
                    : 'listOwnerLearningEntries',
                { ...request, query: LearningEntriesQuerySchema },
            ),
            async (context) =>
                context.json(
                    await service.listEntries(
                        await target(context),
                        context.req.valid('query'),
                        metadata(context),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'getSharedFlashcardPreferences'
                    : 'getOwnerFlashcardPreferences',
                request,
            ),
            async (context) =>
                context.json(
                    await service.getPreferences(
                        await target(context),
                        metadata(context),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'saveSharedFlashcardPreferences'
                    : 'saveOwnerFlashcardPreferences',
                {
                    ...request,
                    body: body(FlashcardPreferencesPutRequestSchema),
                },
            ),
            async (context) =>
                context.json(
                    await service.savePreferences(
                        await target(context),
                        FlashcardPreferencesPutRequestSchema.parse(
                            context.req.valid('json'),
                        ),
                        metadata(context),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared ? 'prepareSharedFlashcards' : 'prepareOwnerFlashcards',
                {
                    ...request,
                    body: body(FlashcardPrepareRequestSchema),
                },
            ),
            async (context) =>
                context.json(
                    await service.prepare(
                        await target(context),
                        FlashcardPrepareRequestSchema.parse(
                            context.req.valid('json'),
                        ),
                        metadata(context),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared ? 'getSharedFlashcardItems' : 'getOwnerFlashcardItems',
                {
                    ...request,
                    body: body(FlashcardItemsRequestSchema),
                },
            ),
            async (context) =>
                context.json(
                    await service.items(
                        await target(context),
                        FlashcardItemsRequestSchema.parse(
                            context.req.valid('json'),
                        ),
                        metadata(context),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'getSharedFlashcardProgress'
                    : 'getOwnerFlashcardProgress',
                request,
            ),
            async (context) =>
                context.json(
                    await service.progress(
                        await target(context),
                        metadata(context),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'submitSharedFlashcardAttempt'
                    : 'submitOwnerFlashcardAttempt',
                {
                    ...request,
                    body: body(FlashcardAttemptRequestSchema),
                },
            ),
            async (context) =>
                context.json(
                    await service.recordAttempt(
                        await target(context),
                        FlashcardAttemptRequestSchema.parse(
                            context.req.valid('json'),
                        ),
                        metadata(context),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'undoSharedFlashcardAttempt'
                    : 'undoOwnerFlashcardAttempt',
                {
                    ...request,
                    params: params.extend({ attemptId: z.uuid() }),
                    body: body(FlashcardUndoRequestSchema),
                },
            ),
            async (context) =>
                context.json(
                    await service.undo(
                        await target(context),
                        context.req.param('attemptId')!,
                        FlashcardUndoRequestSchema.parse(
                            context.req.valid('json'),
                        ),
                        metadata(context),
                    ),
                    200,
                ),
        );
    };

    register(DictionaryIdParamsSchema, false);

    register(SharedDictionaryParamsSchema, true);

    return app;
}
