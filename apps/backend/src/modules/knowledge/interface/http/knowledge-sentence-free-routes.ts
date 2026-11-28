import { practiceRoute, practiceBody } from './practice-route';
import { knowledgeActorGuard } from './knowledge-actor';
import { workbookShareAccess } from './workbook-share-access';
import {
    httpError,
    createModuleApp,
    bearerToken,
} from '../../../../interface/http/module-app';
import {
    actionAllowanceRequestMiddleware,
    actionAllowanceErrorResponse,
} from '../../../ai-credits/interface/http/action-allowance';
import {
    SentenceConflictError,
    SentenceUnavailableError,
    SentenceModelUnavailableError,
    SentenceCreditsExhaustedError,
    SentenceCapacityUnavailableError,
} from '../../../learning';
import { z } from '@hono/zod-openapi';
import type { Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import {
    KnowledgeVocabularyPracticeParamsSchema,
    SentenceErrorResponseSchema as LearningErrorResponseSchema,
    SentenceErrorCodeSchema as LearningErrorCodeSchema,
    SentencePrepareRequestSchema,
    SentencePrepareResponseSchema,
    SentenceNextRequestSchema,
    SentenceNextResponseSchema,
    SentenceCapabilitiesResponseSchema,
    SentenceJobSchema,
    SentenceCheckRequestSchema,
    SentenceReferenceRevealRequestSchema,
    SentenceReferenceRevealResponseSchema,
    SentenceAttemptsQuerySchema,
    SentenceAttemptsResponseSchema,
    SentenceManualReviewsQuerySchema,
    SentenceManualReviewsResponseSchema,
    SentenceProgressQuerySchema,
    SentenceProgressResponseSchema,
} from '@languon/contracts';
import type { KnowledgeSentenceService } from '../../application/knowledge-sentence-free-service';
import type { KnowledgeSentenceRequest } from '../../application/knowledge-sentence-free-service';
import type { RateLimiter } from '../../../authentication';
import { KnowledgeDomainError } from '../../domain/knowledge';
import {
    LearningConflictError,
    LearningEntryUnavailableError,
    LearningInvalidRequestError,
    LearningUnavailableError,
} from '../../../learning';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { mapDictionaryHttpError } from '../../../dictionaries/interface/http/dictionary-http-error-mapping';
const json = (schema: z.ZodType) => ({
    content: { 'application/json': { schema } },
    description: 'Result',
});
const errorResponse = json(LearningErrorResponseSchema);
const errors = {
    402: errorResponse,
    400: errorResponse,
    401: errorResponse,
    403: errorResponse,
    404: errorResponse,
    409: errorResponse,
    413: errorResponse,
    429: errorResponse,
    500: errorResponse,
    503: errorResponse,
};
const headers = z.object({
    'x-languon-share-kind': z.enum(['note', 'workbook']).optional(),
    'x-languon-share-locator': z
        .string()
        .regex(/^[A-Za-z0-9_-]{32}$/u)
        .optional(),
    'x-languon-share-key': z
        .string()
        .regex(/^[A-Za-z0-9_-]{43}$/u)
        .optional(),
});
const envelope = httpError;

export function createKnowledgeSentenceRoutes({
    service,
    policy,
    authenticate,
    rateLimiter,
    enabled,
}: {
    service: KnowledgeSentenceService;
    policy: AuthHttpPolicy;
    authenticate(token: string): Promise<{ userId: string }>;
    rateLimiter: RateLimiter;
    enabled: boolean;
}) {
    const app = createModuleApp();

    app.use('/knowledge/:noteId/vocabulary/:blockId/*', async (c, next) => {
        c.header('Cache-Control', 'private, no-store');
        c.header('Referrer-Policy', 'no-referrer');
        const origin = c.req.header('Origin');
        if (origin) {
            policy.assertCookieRequestOrigin(origin);
        }

        await next();
    });

    app.use(
        '/knowledge/:noteId/vocabulary/:blockId/*',
        bodyLimit({
            maxSize: 64_000,
            onError: (c) =>
                c.json(
                    envelope('invalid_request', 'The request is too large.'),
                    413,
                ),
        }),
    );

    app.options('/knowledge/:noteId/vocabulary/:blockId/sentences/*', (c) => {
        const origin = c.req.header('Origin');
        policy.assertCookieRequestOrigin(origin ?? null);
        c.header('Access-Control-Allow-Origin', origin!);
        c.header('Access-Control-Allow-Credentials', 'true');
        c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
        c.header(
            'Access-Control-Allow-Headers',
            'Authorization, Content-Type, X-Correlation-ID, X-Languon-Share-Key, X-Languon-Share-Kind, X-Languon-Share-Locator',
        );

        c.header('Vary', 'Origin');

        return c.body(null, 204);
    });

    app.use(
        '/knowledge/:noteId/vocabulary/:blockId/sentences/*',
        actionAllowanceRequestMiddleware,
    );

    app.onError((error, c) => {
        const consent = actionAllowanceErrorResponse(error, c);
        if (consent) {
            return consent;
        }

        if (error instanceof SentenceConflictError) {
            return c.json(
                envelope(
                    error.reason === 'stale_content'
                        ? 'stale_content'
                        : 'idempotency_conflict',
                    'The learning state changed.',
                ),
                409,
            );
        }

        if (error instanceof SentenceUnavailableError) {
            return c.json(
                envelope(
                    'job_not_found',
                    'The practice content is unavailable.',
                ),
                404,
            );
        }

        if (error instanceof SentenceModelUnavailableError) {
            return c.json(
                envelope('model_unavailable', 'AI is unavailable.'),
                503,
            );
        }

        if (error instanceof SentenceCreditsExhaustedError) {
            return c.json(
                envelope('ai_credits_exhausted', 'Insufficient AI credits.'),
                402,
            );
        }

        if (error instanceof SentenceCapacityUnavailableError) {
            return c.json(
                envelope(
                    'capacity_unavailable',
                    'AI is temporarily unavailable.',
                ),
                503,
            );
        }

        if (
            error instanceof z.ZodError ||
            error instanceof LearningInvalidRequestError
        ) {
            return c.json(
                envelope('invalid_request', 'The request is invalid.'),
                400,
            );
        }

        if (error instanceof LearningEntryUnavailableError) {
            return c.json(
                envelope('entry_not_found', 'The entry is unavailable.'),
                404,
            );
        }

        if (error instanceof LearningUnavailableError) {
            return c.json(
                envelope('source_not_found', 'The material is unavailable.'),
                404,
            );
        }

        if (error instanceof LearningConflictError) {
            const codes = {
                preferences_conflict: 'version_conflict',
                stale_content: 'learning_version_conflict',
                operation_conflict: 'idempotency_conflict',
                undo_conflict: 'undo_conflict',
            };

            return c.json(
                envelope(
                    codes[error.reason],
                    'The learning state changed. Reload or retry.',
                ),
                409,
            );
        }

        if (error instanceof KnowledgeDomainError) {
            if (error.code === 'knowledge_not_found') {
                return c.json(
                    envelope(
                        'source_not_found',
                        'The material is unavailable.',
                    ),
                    404,
                );
            }

            if (error.code === 'version_conflict') {
                return c.json(
                    envelope(
                        'learning_version_conflict',
                        'The material changed.',
                    ),
                    409,
                );
            }

            if (error.code === 'rate_limited') {
                return c.json(
                    envelope('rate_limited', 'Too many requests.'),
                    429,
                );
            }
        }

        const mapped = mapDictionaryHttpError(error);
        const code = LearningErrorCodeSchema.safeParse(mapped.code);

        return c.json(
            envelope(
                code.success ? code.data : 'internal_error',
                code.success ? mapped.message : 'The request failed.',
            ),
            code.success ? mapped.status : 500,
        );
    });

    const auth = knowledgeActorGuard(
        policy,
        { authenticate, rateLimiter },
        {
            address: { scope: 'knowledge-sentence-http', limit: 180 },
            actor: { scope: 'knowledge-sentence-actor', limit: 180 },
            message: 'Too many requests.',
        },
    );
    const request = async (
        c: Context,
        params: z.output<typeof KnowledgeVocabularyPracticeParamsSchema>,
    ): Promise<KnowledgeSentenceRequest> => {
        const token = bearerToken(c, policy);
        const access = workbookShareAccess(c);

        c.req.raw.signal.throwIfAborted();
        if (!enabled) {
            throw new LearningUnavailableError();
        }

        const { actorId, signal } = await auth(c, token);

        return { actor: { actorId, ...params, access }, signal };
    };
    const prefix = '/knowledge/{noteId}/vocabulary/{blockId}/sentences';
    const base = { params: KnowledgeVocabularyPracticeParamsSchema, headers };
    const job = {
        ...base,
        params: KnowledgeVocabularyPracticeParamsSchema.extend({
            jobId: z.uuid(),
        }),
    };
    const exercise = {
        ...base,
        params: KnowledgeVocabularyPracticeParamsSchema.extend({
            exerciseId: z.uuid(),
        }),
    };
    const route = practiceRoute(prefix, (schema) => ({
        200: json(schema),
        202: json(schema),
        ...errors,
    }));

    app.openapi(
        route('get', '/capabilities', base, SentenceCapabilitiesResponseSchema),
        async (c) => {
            const result = SentenceCapabilitiesResponseSchema.parse(
                await service.capabilities(
                    await request(c, c.req.valid('param')),
                ),
            );

            return c.json(result, 200);
        },
    );

    app.openapi(
        route(
            'post',
            '/prepare',
            { ...base, body: practiceBody(SentencePrepareRequestSchema) },
            SentencePrepareResponseSchema,
        ),
        async (c) => {
            const result = SentencePrepareResponseSchema.parse(
                await service.prepare(
                    await request(c, c.req.valid('param')),
                    c.req.valid('json'),
                ),
            );

            return c.json(result, 200);
        },
    );

    app.openapi(
        route(
            'post',
            '/next',
            { ...base, body: practiceBody(SentenceNextRequestSchema) },
            SentenceNextResponseSchema,
        ),
        async (c) => {
            const result = SentenceNextResponseSchema.parse(
                await service.next(
                    await request(c, c.req.valid('param')),
                    c.req.valid('json'),
                ),
            );

            return c.json(result, result.kind === 'job' ? 202 : 200);
        },
    );

    app.openapi(
        route('get', '/jobs/{jobId}', job, SentenceJobSchema),
        async (c) => {
            const result = SentenceJobSchema.parse(
                await service.getJob(
                    await request(c, c.req.valid('param')),
                    c.req.valid('param').jobId,
                ),
            );

            return c.json(result, 200);
        },
    );

    app.openapi(
        route('post', '/jobs/{jobId}/cancel', job, SentenceJobSchema),
        async (c) => {
            const result = SentenceJobSchema.parse(
                await service.cancelJob(
                    await request(c, c.req.valid('param')),
                    c.req.valid('param').jobId,
                ),
            );

            return c.json(result, 200);
        },
    );

    app.openapi(
        route(
            'post',
            '/exercises/{exerciseId}/checks',
            { ...exercise, body: practiceBody(SentenceCheckRequestSchema) },
            SentenceJobSchema,
        ),
        async (c) => {
            const result = SentenceJobSchema.parse(
                await service.enqueueCheck(
                    await request(c, c.req.valid('param')),
                    c.req.valid('param').exerciseId,
                    c.req.valid('json'),
                ),
            );

            return c.json(result, 202);
        },
    );

    app.openapi(
        route(
            'post',
            '/exercises/{exerciseId}/reference-answer',
            {
                ...exercise,
                body: practiceBody(SentenceReferenceRevealRequestSchema),
            },
            SentenceReferenceRevealResponseSchema,
        ),
        async (c) => {
            const result = SentenceReferenceRevealResponseSchema.parse(
                await service.revealReference(
                    await request(c, c.req.valid('param')),
                    c.req.valid('param').exerciseId,
                    c.req.valid('json'),
                ),
            );

            return c.json(result, 200);
        },
    );

    app.openapi(
        route(
            'get',
            '/attempts',
            { ...base, query: SentenceAttemptsQuerySchema },
            SentenceAttemptsResponseSchema,
        ),
        async (c) => {
            const result = SentenceAttemptsResponseSchema.parse(
                await service.attempts(
                    await request(c, c.req.valid('param')),
                    c.req.valid('query'),
                ),
            );

            return c.json(result, 200);
        },
    );

    app.openapi(
        route(
            'get',
            '/reviews',
            { ...base, query: SentenceManualReviewsQuerySchema },
            SentenceManualReviewsResponseSchema,
        ),
        async (c) => {
            const result = SentenceManualReviewsResponseSchema.parse(
                await service.manualReviews(
                    await request(c, c.req.valid('param')),
                    c.req.valid('query'),
                ),
            );

            return c.json(result, 200);
        },
    );

    app.openapi(
        route(
            'get',
            '/progress',
            { ...base, query: SentenceProgressQuerySchema },
            SentenceProgressResponseSchema,
        ),
        async (c) => {
            const result = SentenceProgressResponseSchema.parse(
                await service.progress(
                    await request(c, c.req.valid('param')),
                    c.req.valid('query'),
                ),
            );

            return c.json(result, 200);
        },
    );

    return app;
}
