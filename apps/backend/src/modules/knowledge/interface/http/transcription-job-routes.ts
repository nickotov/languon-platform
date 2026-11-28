import {
    knowledgeActorGuard,
    type KnowledgeHttpAuthority,
} from './knowledge-actor';
import {
    httpError,
    createModuleApp,
    bearerToken,
} from '../../../../interface/http/module-app';
import { createRoute, z } from '@hono/zod-openapi';
import { bodyLimit } from 'hono/body-limit';
import {
    KnowledgeTranscriptionJobResponseSchema,
    SubmitKnowledgeTranscriptionRequestSchema,
} from '@languon/contracts';
import type { KnowledgeTranscriptionJobService } from '../../application/transcription-job-service';
import { KnowledgeDomainError } from '../../domain/knowledge';
import { AiCreditInsufficientBalanceError } from '../../../ai-credits';
import { OperatorBudgetUnavailableError } from '../../../ai-credits';
import {
    InvalidBearerAuthorizationError,
    InvalidRequestOriginError,
    type AuthHttpPolicy,
} from '../../../../interface/http/auth-http-policy';
import { mapDictionaryHttpError } from '../../../dictionaries/interface/http/dictionary-http-error-mapping';
const json = (schema: z.ZodType, description = 'Success') => ({
    description,
    content: { 'application/json': { schema } },
});
const errorSchema = z.object({
    error: z.object({
        code: z.string(),
        message: z.string(),
        correlationId: z.uuid(),
    }),
});
const failure = json(errorSchema, 'Request rejected');
const errors = {
    400: failure,
    401: failure,
    402: failure,
    403: failure,
    404: failure,
    409: failure,
    413: failure,
    429: failure,
    500: failure,
    503: failure,
};
const error = httpError;
const security = [{ bearerAuth: [] as string[] }];
const note = z.object({ noteId: z.uuid() });
const operation = note.extend({ operationId: z.uuid() });
export function createKnowledgeTranscriptionJobRoutes({
    service,
    authority,
    policy,
}: {
    service: KnowledgeTranscriptionJobService;
    authority: KnowledgeHttpAuthority;
    policy: AuthHttpPolicy;
}) {
    const auth = knowledgeActorGuard(policy, authority, {
        address: { scope: 'knowledge-transcription-http', limit: 120 },
        actor: { scope: 'knowledge-transcription', limit: 60 },
        message: 'Too many transcription requests. Try again shortly.',
    });
    const app = createModuleApp();

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        type: 'http',
        scheme: 'bearer',
    });

    for (const path of [
        '/knowledge/:noteId/transcriptions',
        '/knowledge/:noteId/transcriptions/*',
    ]) {
        app.use(path, async (c, next) => {
            c.header('Cache-Control', 'private, no-store');
            c.header('Referrer-Policy', 'no-referrer');
            c.header('X-Content-Type-Options', 'nosniff');
            const origin = c.req.header('Origin');
            if (origin) {
                policy.assertCookieRequestOrigin(origin);
                c.header('Access-Control-Allow-Origin', origin);
                c.header('Access-Control-Allow-Credentials', 'true');
                c.header('Vary', 'Origin');
            }

            await next();
        });

        app.use(
            path,
            bodyLimit({
                maxSize: 16_000,
                onError: (c) =>
                    c.json(
                        error('invalid_request', 'The request is too large.'),
                        413,
                    ),
            }),
        );

        app.options(path, (c) => {
            const origin = c.req.header('Origin');
            policy.assertCookieRequestOrigin(origin ?? null);
            c.header('Access-Control-Allow-Origin', origin!);
            c.header('Access-Control-Allow-Credentials', 'true');
            c.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
            c.header(
                'Access-Control-Allow-Headers',
                'Authorization, Content-Type, X-Correlation-ID',
            );

            return c.body(null, 204);
        });
    }

    app.onError((caught, c) => {
        let code = 'internal_error';
        let message = 'The transcription request could not be completed.';
        let status: 400 | 401 | 402 | 403 | 404 | 409 | 429 | 500 | 503 = 500;
        if (caught instanceof KnowledgeDomainError) {
            code = caught.code;
            message = caught.message;
            if (code === 'knowledge_not_found') {
                status = 404;
            } else if (
                code === 'version_conflict' ||
                code === 'idempotency_conflict'
            ) {
                status = 409;
            } else if (code === 'service_unavailable') {
                status = 503;
            } else if (code === 'rate_limited') {
                status = 429;
            } else {
                status = 400;
            }
        } else if (caught instanceof AiCreditInsufficientBalanceError) {
            code = 'insufficient_credits';
            message = 'There are not enough credits for this transcription.';
            status = 402;
        } else if (caught instanceof OperatorBudgetUnavailableError) {
            code = 'service_unavailable';
            message = 'Transcription is temporarily unavailable.';
            status = 503;
        } else if (caught instanceof InvalidBearerAuthorizationError) {
            code = 'authentication_required';
            message = 'Sign in to continue.';
            status = 401;
        } else if (caught instanceof InvalidRequestOriginError) {
            code = 'invalid_origin';
            message = 'The request origin is not allowed.';
            status = 403;
        } else if (caught instanceof z.ZodError) {
            code = 'invalid_request';
            message = 'The request is invalid.';
            status = 400;
        } else {
            const mapped = mapDictionaryHttpError(caught);
            if (mapped.status === 401) {
                code = 'authentication_required';
                message = 'Sign in to continue.';
                status = 401;
            } else if (mapped.status === 503) {
                code = 'service_unavailable';
                message = 'Transcription is temporarily unavailable.';
                status = 503;
            }
        }

        return c.json(error(code, message), status);
    });

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/transcriptions',
            security,
            request: {
                params: note,
                body: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: SubmitKnowledgeTranscriptionRequestSchema,
                        },
                    },
                },
            },
            responses: {
                200: json(KnowledgeTranscriptionJobResponseSchema),
                ...errors,
            },
        }),
        async (c) => {
            const token = bearerToken(c, policy);
            const input = c.req.valid('json');
            if (c.req.valid('param').noteId !== input.noteId) {
                throw new KnowledgeDomainError(
                    'invalid_request',
                    'The requested note does not match the transcription.',
                );
            }

            return c.json(
                { job: await service.submit(await auth(c, token), input) },
                200,
            );
        },
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/knowledge/{noteId}/transcriptions/{operationId}',
            security,
            request: { params: operation },
            responses: {
                200: json(KnowledgeTranscriptionJobResponseSchema),
                ...errors,
            },
        }),
        async (c) => {
            const params = c.req.valid('param');

            return c.json(
                {
                    job: await service.read(
                        await auth(c),
                        params.noteId,
                        params.operationId,
                    ),
                },
                200,
            );
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/transcriptions/{operationId}/cancel',
            security,
            request: { params: operation },
            responses: {
                200: json(KnowledgeTranscriptionJobResponseSchema),
                ...errors,
            },
        }),
        async (c) => {
            const params = c.req.valid('param');

            return c.json(
                {
                    job: await service.cancel(
                        await auth(c),
                        params.noteId,
                        params.operationId,
                    ),
                },
                200,
            );
        },
    );

    return app;
}
