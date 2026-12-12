import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import {
    learningTargetGuard,
    type AuthenticateLearner,
} from './learning-target';
import { createModuleApp } from '../../../../interface/http/module-app';
import {
    actionAllowanceRequestMiddleware,
    actionAllowanceErrorResponse,
} from '../../../ai-credits/interface/http/action-allowance';
import {
    SentenceLibraryQuerySchema,
    SentenceLibrarySnapshotRequestSchema,
    SentenceLibraryMutationRequestSchema,
    SentencePreparationStartRequestSchema,
    SentencePreparationBatchesQuerySchema,
    SentencePreparationCommandRequestSchema,
} from '@languon/contracts';
import { randomUUID } from 'node:crypto';
import type { OpenAPIHono } from '@hono/zod-openapi';
import { z } from '@hono/zod-openapi';
import {
    DictionaryIdParamsSchema,
    DictionaryShareKeyHeadersSchema,
    SharedDictionaryParamsSchema,
    SentenceErrorCodeSchema,
    type SentenceErrorCode,
    SentencePrepareRequestSchema,
    SentenceNextRequestSchema,
    SentenceCheckRequestSchema,
    SentenceAttemptsQuerySchema,
    SentenceProgressQuerySchema,
    SentenceReferenceRevealRequestSchema,
    SentenceManualReviewsQuerySchema,
} from '@languon/contracts';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import { mapDictionaryHttpError } from '../../../dictionaries/interface/http/dictionary-http-error-mapping';
import {
    SentenceConflictError,
    SentenceUnavailableError,
    SentenceModelUnavailableError,
    SentenceCreditsExhaustedError,
    SentenceCapacityUnavailableError,
} from '../../domain/sentence-errors';
import {
    LearningAuthenticationRequiredError,
    LearningConflictError,
    LearningEntryUnavailableError,
    LearningInvalidRequestError,
    LearningUnavailableError,
} from '../../domain/errors';
import type { SentencePracticeService } from '../../application/sentence-practice-service';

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
    code: SentenceErrorCode,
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

export function createSentenceRoutes({
    authenticate,
    policy,
    service,
}: {
    authenticate: AuthenticateLearner;
    policy: AuthHttpPolicy;
    service: SentencePracticeService;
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
            maxSize: 32_000,
            onError: (context) =>
                failure(
                    context,
                    'invalid_request',
                    413,
                    'The request body is too large.',
                ),
        }),
    );

    app.use('*', actionAllowanceRequestMiddleware);
    app.onError((error, context) => {
        const allowanceError = actionAllowanceErrorResponse(error, context);
        if (allowanceError) {
            return allowanceError;
        }

        if (!service.capabilities().sentencesEnabled) {
            return failure(
                context,
                'feature_disabled',
                503,
                'Sentence practice is disabled.',
            );
        }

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
                stale_content: 'stale_content',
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

        if (error instanceof SentenceConflictError) {
            return failure(
                context,
                error.reason === 'operation_conflict'
                    ? 'idempotency_conflict'
                    : 'stale_content',
                409,
                'The learning state changed.',
            );
        }

        if (error instanceof SentenceCapacityUnavailableError) {
            return failure(
                context,
                'capacity_unavailable',
                503,
                'Sentence AI capacity is temporarily unavailable. Retry later.',
                error.retryAfterSeconds,
            );
        }

        if (error instanceof SentenceUnavailableError) {
            return failure(
                context,
                context.req.param('jobId')
                    ? 'job_not_found'
                    : 'entry_not_found',
                404,
                'The practice content was not found.',
            );
        }

        if (error instanceof SentenceModelUnavailableError) {
            return failure(
                context,
                'model_unavailable',
                503,
                'AI is unavailable right now. Try again later.',
            );
        }

        if (error instanceof SentenceCreditsExhaustedError) {
            return failure(
                context,
                'ai_credits_exhausted',
                402,
                'Insufficient AI credits.',
            );
        }

        const mapped = mapDictionaryHttpError(error);
        const code = SentenceErrorCodeSchema.safeParse(mapped.code);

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

    app.openapi(
        typeSpecRoute(app, 'getSentencePracticeCapabilities', {}),
        (context) => context.json(service.capabilities(), 200),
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
                shared ? 'listSharedSentences' : 'listOwnerSentences',
                { ...request, query: SentenceLibraryQuerySchema },
            ),
            async (c) =>
                c.json(
                    await service.listLibrary(
                        await target(c),
                        c.req.valid('query'),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared ? 'getSharedSentence' : 'getOwnerSentence',
                {
                    ...request,
                    params: params.extend({ exerciseId: z.uuid() }),
                },
            ),
            async (c) =>
                c.json(
                    await service.detailLibrary(
                        await target(c),
                        c.req.valid('param').exerciseId,
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'createSharedSentenceSnapshot'
                    : 'createOwnerSentenceSnapshot',
                {
                    ...request,
                    body: body(SentenceLibrarySnapshotRequestSchema),
                },
            ),
            async (c) =>
                c.json(
                    await service.snapshotLibrary(
                        await target(c),
                        c.req.valid('json'),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared ? 'mutateSharedSentences' : 'mutateOwnerSentences',
                {
                    ...request,
                    body: body(SentenceLibraryMutationRequestSchema),
                },
            ),
            async (c) =>
                c.json(
                    await service.mutateLibrary(
                        await target(c),
                        c.req.valid('json'),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'createSharedSentencePreparation'
                    : 'createOwnerSentencePreparation',
                {
                    ...request,
                    body: body(SentencePreparationStartRequestSchema),
                },
            ),
            async (c) =>
                c.json(
                    await service.startPreparation(
                        await target(c),
                        c.req.valid('json'),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'getSharedSentencePreparation'
                    : 'getOwnerSentencePreparation',
                {
                    ...request,
                    params: params.extend({ preparationId: z.uuid() }),
                },
            ),
            async (c) =>
                c.json(
                    await service.getPreparation(
                        await target(c),
                        c.req.valid('param').preparationId,
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'commandSharedSentencePreparation'
                    : 'commandOwnerSentencePreparation',
                {
                    ...request,
                    params: params.extend({ preparationId: z.uuid() }),
                    body: body(SentencePreparationCommandRequestSchema),
                },
            ),
            async (c) =>
                c.json(
                    await service.commandPreparation(
                        await target(c),
                        c.req.valid('param').preparationId,
                        c.req.valid('json'),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'listSharedSentencePreparationBatches'
                    : 'listOwnerSentencePreparationBatches',
                {
                    ...request,
                    params: params.extend({ preparationId: z.uuid() }),
                    query: SentencePreparationBatchesQuerySchema,
                },
            ),
            async (c) =>
                c.json(
                    await service.preparationBatches(
                        await target(c),
                        c.req.valid('param').preparationId,
                        c.req.valid('query'),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'getSharedPreparedSentenceBatch'
                    : 'getOwnerPreparedSentenceBatch',
                {
                    ...request,
                    params: params.extend({ batchId: z.uuid() }),
                },
            ),
            async (c) =>
                c.json(
                    await service.preparedBatch(
                        await target(c),
                        c.req.valid('param').batchId,
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'prepareSharedSentencePractice'
                    : 'prepareOwnerSentencePractice',
                {
                    ...request,
                    body: body(SentencePrepareRequestSchema),
                },
            ),
            async (c) =>
                c.json(
                    await service.prepare(
                        await target(c),
                        SentencePrepareRequestSchema.parse(c.req.valid('json')),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'getSharedNextSentenceExercise'
                    : 'getOwnerNextSentenceExercise',
                { ...request, body: body(SentenceNextRequestSchema) },
            ),
            async (c) => {
                const result = await service.next(
                    await target(c),
                    SentenceNextRequestSchema.parse(c.req.valid('json')),
                    metadata(c),
                );

                return c.json(result, result.kind === 'job' ? 202 : 200);
            },
        );

        const jobs = { ...request, params: params.extend({ jobId: z.uuid() }) };
        app.openapi(
            typeSpecRoute(
                app,
                shared ? 'getSharedSentenceJob' : 'getOwnerSentenceJob',
                jobs,
            ),
            async (c) =>
                c.json(
                    await service.getJob(
                        await target(c),
                        c.req.param('jobId')!,
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared ? 'cancelSharedSentenceJob' : 'cancelOwnerSentenceJob',
                jobs,
            ),
            async (c) =>
                c.json(
                    await service.cancelJob(
                        await target(c),
                        c.req.param('jobId')!,
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'checkSharedSentenceExercise'
                    : 'checkOwnerSentenceExercise',
                {
                    ...request,
                    params: params.extend({ exerciseId: z.uuid() }),
                    body: body(SentenceCheckRequestSchema),
                },
            ),
            async (c) =>
                c.json(
                    await service.enqueueCheck(
                        await target(c),
                        c.req.param('exerciseId')!,
                        SentenceCheckRequestSchema.parse(c.req.valid('json')),
                        metadata(c),
                    ),
                    202,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'listSharedSentenceAttempts'
                    : 'listOwnerSentenceAttempts',
                { ...request, query: SentenceAttemptsQuerySchema },
            ),
            async (c) =>
                c.json(
                    await service.attempts(
                        await target(c),
                        SentenceAttemptsQuerySchema.parse(c.req.valid('query')),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'getSharedSentenceProgress'
                    : 'getOwnerSentenceProgress',
                { ...request, query: SentenceProgressQuerySchema },
            ),
            async (c) =>
                c.json(
                    await service.progress(
                        await target(c),
                        SentenceProgressQuerySchema.parse(c.req.valid('query')),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'getSharedSentenceReferenceAnswer'
                    : 'getOwnerSentenceReferenceAnswer',
                {
                    ...request,
                    params: params.extend({ exerciseId: z.uuid() }),
                    body: body(SentenceReferenceRevealRequestSchema),
                },
            ),
            async (c) =>
                c.json(
                    await service.revealReference(
                        await target(c),
                        c.req.param('exerciseId')!,
                        SentenceReferenceRevealRequestSchema.parse(
                            c.req.valid('json'),
                        ),
                        metadata(c),
                    ),
                    200,
                ),
        );

        app.openapi(
            typeSpecRoute(
                app,
                shared
                    ? 'listSharedSentenceReviews'
                    : 'listOwnerSentenceReviews',
                {
                    ...request,
                    query: SentenceManualReviewsQuerySchema,
                },
            ),
            async (c) =>
                c.json(
                    await service.manualReviews(
                        await target(c),
                        SentenceManualReviewsQuerySchema.parse(
                            c.req.valid('query'),
                        ),
                        metadata(c),
                    ),
                    200,
                ),
        );
    };

    register(DictionaryIdParamsSchema, false);

    register(SharedDictionaryParamsSchema, true);

    return app;
}
