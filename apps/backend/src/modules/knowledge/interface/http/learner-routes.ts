import { workbookShareAccess } from './workbook-share-access';
import {
    knowledgeActorGuard,
    type KnowledgeHttpAuthority,
} from './knowledge-actor';
import {
    httpError,
    createModuleApp,
} from '../../../../interface/http/module-app';
import { createRoute, z } from '@hono/zod-openapi';
import { bodyLimit } from 'hono/body-limit';
import {
    KnowledgeErrorResponseSchema,
    WorkbookIdParamsSchema,
    WorkbookProgressSchema,
    KnowledgeNoteIdParamsSchema,
    RecordWorkbookLearningEventRequestSchema,
    SetWorkbookNoteCompletionRequestSchema,
    SubmitWorkbookAttemptRequestSchema,
    ResetWorkbookExercisesRequestSchema,
    ResetWorkbookExercisesResponseSchema,
    WorkbookAttemptResponseSchema,
    WorkbookLearningEventResponseSchema,
    WorkbookLearningStateSchema,
    WorkbookNoteCompletionResponseSchema,
    type KnowledgeErrorCode,
} from '@languon/contracts';
import type { LearnerService } from '../../application/learner-service';
import { KnowledgeDomainError } from '../../domain/knowledge';
import {
    InvalidBearerAuthorizationError,
    InvalidRequestOriginError,
    type AuthHttpPolicy,
} from '../../../../interface/http/auth-http-policy';
import { mapDictionaryHttpError } from '../../../dictionaries/interface/http/dictionary-http-error-mapping';

const json = (schema: z.ZodType, description = 'Success') => ({
    content: { 'application/json': { schema } },
    description,
});
const body = <Schema extends z.ZodType>(schema: Schema) => ({
    content: { 'application/json': { schema } },
    required: true as const,
});
const envelope = httpError<KnowledgeErrorCode>;
const failure = json(KnowledgeErrorResponseSchema, 'Request failed');
const errors = {
    400: failure,
    401: failure,
    403: failure,
    404: failure,
    409: failure,
    413: failure,
    429: failure,
    500: failure,
    503: failure,
};
const security = [{ bearerAuth: [] as string[] }];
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

export function createLearnerRoutes({
    service,
    policy,
    authority,
}: {
    service: LearnerService;
    policy: AuthHttpPolicy;
    authority: KnowledgeHttpAuthority;
}) {
    const app = createModuleApp();

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
    });

    for (const path of [
        '/knowledge/workbooks/:workbookId/progress',
        '/knowledge/:noteId/learning',
        '/knowledge/:noteId/learning/*',
    ]) {
        app.use(path, async (c, next) => {
            c.header('Cache-Control', 'private, no-store');
            c.header('Referrer-Policy', 'no-referrer');
            c.header('X-Content-Type-Options', 'nosniff');
            const origin = c.req.header('Origin');
            if (origin) {
                policy.assertCookieRequestOrigin(origin);
            }

            await next();
        });

        app.use(
            path,
            bodyLimit({
                maxSize: 64_000,
                onError: (c) =>
                    c.json(
                        envelope(
                            'invalid_request',
                            'The request body is too large.',
                        ),
                        413,
                    ),
            }),
        );
    }

    app.onError((error, c) => {
        let code: KnowledgeErrorCode = 'internal_error';
        let message = 'The request could not be completed.';
        let status: 400 | 401 | 403 | 404 | 409 | 429 | 500 | 503 = 500;
        if (error instanceof KnowledgeDomainError) {
            code = error.code;
            message = error.message;
            if (code === 'knowledge_not_found') {
                status = 404;
            } else if (
                code === 'version_conflict' ||
                code === 'idempotency_conflict' ||
                code === 'deletion_busy'
            ) {
                status = 409;
            } else if (code === 'rate_limited') {
                status = 429;
            } else {
                status = 400;
            }
        } else if (error instanceof InvalidBearerAuthorizationError) {
            code = 'authentication_required';
            message = 'Sign in to continue.';
            status = 401;
        } else if (error instanceof InvalidRequestOriginError) {
            code = 'invalid_origin';
            message = 'The request origin is not allowed.';
            status = 403;
        } else if (error instanceof z.ZodError) {
            code = 'invalid_request';
            message = 'The request is invalid.';
            status = 400;
        } else {
            const mapped = mapDictionaryHttpError(error);
            if (mapped.status === 401) {
                code = 'authentication_required';
                message = 'Sign in to continue.';
                status = 401;
            } else if (mapped.status === 503) {
                code = 'service_unavailable';
                message = 'The service is temporarily unavailable.';
                status = 503;
            }
        }

        return c.json(envelope(code, message), status);
    });

    const auth = knowledgeActorGuard(policy, authority, {
        address: { scope: 'workbook-learning-http', limit: 180 },
        actor: { scope: 'workbook-learning-actor', limit: 180 },
        message: 'Too many requests. Please try again shortly.',
    });

    app.openapi(
        createRoute({
            method: 'get',
            path: '/knowledge/workbooks/{workbookId}/progress',
            security,
            request: { params: WorkbookIdParamsSchema, headers },
            responses: { 200: json(WorkbookProgressSchema), ...errors },
        }),
        async (c) =>
            c.json(
                await service.workbookProgress(
                    await auth(c),
                    c.req.valid('param').workbookId,
                    workbookShareAccess(c),
                ),
                200,
            ),
    );

    const request = { params: KnowledgeNoteIdParamsSchema, headers };
    app.openapi(
        createRoute({
            method: 'get',
            path: '/knowledge/{noteId}/learning',
            security,
            request,
            responses: { 200: json(WorkbookLearningStateSchema), ...errors },
        }),
        async (c) =>
            c.json(
                await service.read(
                    await auth(c),
                    c.req.valid('param').noteId,
                    workbookShareAccess(c),
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/learning/attempts',
            security,
            request: {
                ...request,
                body: body(SubmitWorkbookAttemptRequestSchema),
            },
            responses: { 200: json(WorkbookAttemptResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                {
                    attempt: await service.attempt(
                        await auth(c),
                        c.req.valid('param').noteId,
                        c.req.valid('json'),
                        workbookShareAccess(c),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/learning/events',
            security,
            request: {
                ...request,
                body: body(RecordWorkbookLearningEventRequestSchema),
            },
            responses: {
                200: json(WorkbookLearningEventResponseSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                {
                    event: await service.event(
                        await auth(c),
                        c.req.valid('param').noteId,
                        c.req.valid('json'),
                        workbookShareAccess(c),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/learning/reset',
            security,
            request: {
                ...request,
                body: body(ResetWorkbookExercisesRequestSchema),
            },
            responses: {
                200: json(ResetWorkbookExercisesResponseSchema),
                ...errors,
            },
        }),
        async (c) => {
            await service.reset(
                await auth(c),
                c.req.valid('param').noteId,
                c.req.valid('json'),
                workbookShareAccess(c),
            );

            return c.json({ reset: true }, 200);
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/learning/completion',
            security,
            request: {
                ...request,
                body: body(SetWorkbookNoteCompletionRequestSchema),
            },
            responses: {
                200: json(WorkbookNoteCompletionResponseSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                {
                    completion: await service.complete(
                        await auth(c),
                        c.req.valid('param').noteId,
                        c.req.valid('json'),
                        workbookShareAccess(c),
                    ),
                },
                200,
            ),
    );

    return app;
}
