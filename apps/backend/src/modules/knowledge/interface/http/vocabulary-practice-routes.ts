import { practiceRoute, practiceBody } from './practice-route';
import { workbookShareAccess } from './workbook-share-access';
import {
    knowledgeActorGuard,
    type KnowledgeHttpAuthority,
} from './knowledge-actor';
import {
    httpError,
    createModuleApp,
    bearerToken,
} from '../../../../interface/http/module-app';
import { z } from '@hono/zod-openapi';
import type { Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import {
    KnowledgeVocabularyPracticeParamsSchema,
    LearningErrorResponseSchema,
    LearningErrorCodeSchema,
    LearningCapabilitiesResponseSchema,
    LearningEntriesQuerySchema,
    LearningEntriesResponseSchema,
    FlashcardPreferencesSchema,
    FlashcardPreferencesPutRequestSchema,
    FlashcardPrepareRequestSchema,
    FlashcardPrepareResponseSchema,
    FlashcardItemsRequestSchema,
    FlashcardItemsResponseSchema,
    FlashcardProgressResponseSchema,
    FlashcardAttemptRequestSchema,
    FlashcardAttemptResponseSchema,
    FlashcardUndoRequestSchema,
    FlashcardUndoResponseSchema,
} from '@languon/contracts';
import type { VocabularyPracticeService } from '../../application/vocabulary-practice-service';
import type { VocabularyPracticeActor } from '../../application/vocabulary-practice-store';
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

export function createVocabularyPracticeRoutes({
    service,
    authority,
    enabled,
    policy,
}: {
    service: VocabularyPracticeService;
    enabled: boolean;
    authority: KnowledgeHttpAuthority;
    policy: AuthHttpPolicy;
}) {
    const auth = knowledgeActorGuard(policy, authority, {
        address: { scope: 'knowledge-vocabulary-http', limit: 180 },
        actor: { scope: 'knowledge-vocabulary-actor', limit: 180 },
        message: 'Too many requests.',
    });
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

    app.options('/knowledge/:noteId/vocabulary/:blockId/learning/*', (c) => {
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

    app.onError((error, c) => {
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

    const request = async (
        c: Context,
        params: z.output<typeof KnowledgeVocabularyPracticeParamsSchema>,
    ): Promise<VocabularyPracticeActor> => {
        const token = bearerToken(c, policy);
        const access = workbookShareAccess(c);

        c.req.raw.signal.throwIfAborted();
        if (!enabled) {
            throw new LearningUnavailableError();
        }

        return {
            actorId: (await auth(c, token)).actorId,
            noteId: params.noteId,
            blockId: params.blockId,
            access,
        };
    };
    const prefix = '/knowledge/{noteId}/vocabulary/{blockId}/learning';
    const base = { params: KnowledgeVocabularyPracticeParamsSchema, headers };
    const attempt = {
        ...base,
        params: KnowledgeVocabularyPracticeParamsSchema.extend({
            attemptId: z.uuid(),
        }),
    };

    const route = practiceRoute(prefix, (schema) => ({
        200: json(schema),
        ...errors,
    }));

    app.openapi(
        route('get', '/capabilities', base, LearningCapabilitiesResponseSchema),
        async (c) =>
            c.json(
                LearningCapabilitiesResponseSchema.parse(
                    await service.capabilities(
                        await request(c, c.req.valid('param')),
                    ),
                ),
                200,
            ),
    );

    app.openapi(
        route(
            'get',
            '/entries',
            { ...base, query: LearningEntriesQuerySchema },
            LearningEntriesResponseSchema,
        ),
        async (c) =>
            c.json(
                LearningEntriesResponseSchema.parse(
                    await service.entries(
                        await request(c, c.req.valid('param')),
                        c.req.valid('query'),
                    ),
                ),
                200,
            ),
    );

    app.openapi(
        route('get', '/preferences', base, FlashcardPreferencesSchema),
        async (c) =>
            c.json(
                FlashcardPreferencesSchema.parse(
                    await service.preferences(
                        await request(c, c.req.valid('param')),
                    ),
                ),
                200,
            ),
    );

    app.openapi(
        route(
            'put',
            '/preferences',
            {
                ...base,
                body: practiceBody(FlashcardPreferencesPutRequestSchema),
            },
            FlashcardPreferencesSchema,
        ),
        async (c) =>
            c.json(
                FlashcardPreferencesSchema.parse(
                    await service.savePreferences(
                        await request(c, c.req.valid('param')),
                        c.req.valid('json'),
                    ),
                ),
                200,
            ),
    );

    app.openapi(
        route(
            'post',
            '/prepare',
            { ...base, body: practiceBody(FlashcardPrepareRequestSchema) },
            FlashcardPrepareResponseSchema,
        ),
        async (c) =>
            c.json(
                FlashcardPrepareResponseSchema.parse(
                    await service.prepare(
                        await request(c, c.req.valid('param')),
                        c.req.valid('json'),
                    ),
                ),
                200,
            ),
    );

    app.openapi(
        route(
            'post',
            '/items',
            { ...base, body: practiceBody(FlashcardItemsRequestSchema) },
            FlashcardItemsResponseSchema,
        ),
        async (c) =>
            c.json(
                FlashcardItemsResponseSchema.parse(
                    await service.items(
                        await request(c, c.req.valid('param')),
                        c.req.valid('json'),
                    ),
                ),
                200,
            ),
    );

    app.openapi(
        route('get', '/progress', base, FlashcardProgressResponseSchema),
        async (c) =>
            c.json(
                FlashcardProgressResponseSchema.parse(
                    await service.progress(
                        await request(c, c.req.valid('param')),
                    ),
                ),
                200,
            ),
    );

    app.openapi(
        route(
            'post',
            '/attempts',
            { ...base, body: practiceBody(FlashcardAttemptRequestSchema) },
            FlashcardAttemptResponseSchema,
        ),
        async (c) =>
            c.json(
                FlashcardAttemptResponseSchema.parse(
                    await service.rate(
                        await request(c, c.req.valid('param')),
                        c.req.valid('json'),
                    ),
                ),
                200,
            ),
    );

    app.openapi(
        route(
            'post',
            '/attempts/{attemptId}/undo',
            { ...attempt, body: practiceBody(FlashcardUndoRequestSchema) },
            FlashcardUndoResponseSchema,
        ),
        async (c) =>
            c.json(
                FlashcardUndoResponseSchema.parse(
                    await service.undo(
                        await request(c, c.req.valid('param')),
                        c.req.valid('param').attemptId,
                        c.req.valid('json'),
                    ),
                ),
                200,
            ),
    );

    return app;
}
