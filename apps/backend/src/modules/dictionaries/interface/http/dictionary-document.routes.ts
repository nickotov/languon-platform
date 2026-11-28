import {
    dictionaryActorGuard,
    type AuthenticateDictionaryActor,
} from './dictionary-actor';
import { createModuleApp } from '../../../../interface/http/module-app';
import {
    actionAllowanceRequestMiddleware,
    actionAllowanceErrorResponse,
} from '../../../ai-credits/interface/http/action-allowance';
import { randomUUID } from 'node:crypto';

import { createRoute } from '@hono/zod-openapi';
import {
    CompleteDictionaryDocumentUploadRequestSchema,
    CompleteDictionaryDocumentUploadResponseSchema,
    CreateDictionaryDocumentUploadRequestSchema,
    CreateDictionaryDocumentUploadResponseSchema,
    DictionaryDocumentUploadIdParamsSchema,
    DictionaryErrorResponseSchema,
    DictionaryIdempotencyHeadersSchema,
    DictionaryIdParamsSchema,
} from '@languon/contracts';

import type { DictionaryDocumentService } from '../../application/dictionary-document-service';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import { DictionaryHttpError } from './dictionary-http-error';
import { mapDictionaryHttpError } from './dictionary-http-error-mapping';

const errorResponse = {
    content: { 'application/json': { schema: DictionaryErrorResponseSchema } },
    description: 'Dictionary document request failed.',
} as const;
const errors = {
    400: errorResponse,
    401: errorResponse,
    402: errorResponse,
    404: errorResponse,
    409: errorResponse,
    429: errorResponse,
    500: errorResponse,
    503: errorResponse,
} as const;
const bearerSecurity = [{ bearerAuth: [] as string[] }];
const correlationId = (value: string | undefined) =>
    value && /^[0-9a-f-]{36}$/i.test(value) ? value : randomUUID();

export function createDictionaryDocumentRoutes(dependencies: {
    authenticate: AuthenticateDictionaryActor;
    policy: AuthHttpPolicy;
    service: DictionaryDocumentService;
}) {
    const app = createModuleApp((context) =>
        context.json(
            new DictionaryHttpError(
                'invalid_request',
                'The request is invalid.',
                400,
            ).response(correlationId(context.req.header('X-Correlation-ID'))),
            400,
        ),
    );

    app.use('*', actionAllowanceRequestMiddleware);
    app.onError((error, context) => {
        const allowanceError = actionAllowanceErrorResponse(error, context);
        if (allowanceError) {
            return allowanceError;
        }

        const mapped = mapDictionaryHttpError(error);
        if (mapped.retryAfterSeconds) {
            context.header('Retry-After', String(mapped.retryAfterSeconds));
        }

        return context.json(
            mapped.response(
                correlationId(context.req.header('X-Correlation-ID')),
            ),
            mapped.status,
        );
    });

    const actor = dictionaryActorGuard(
        dependencies.policy,
        dependencies.authenticate,
    );
    const requestContext = (context: Parameters<typeof requestMetadata>[0]) => {
        const metadata = requestMetadata(context, dependencies.policy);

        return {
            clientAddress: metadata.clientAddress,
            signal: metadata.signal,
        };
    };

    app.openapi(
        createRoute({
            method: 'post',
            path: '/dictionaries/{dictionaryId}/document-uploads',
            request: {
                body: {
                    content: {
                        'application/json': {
                            schema: CreateDictionaryDocumentUploadRequestSchema,
                        },
                    },
                    required: true,
                },
                headers: DictionaryIdempotencyHeadersSchema.passthrough(),
                params: DictionaryIdParamsSchema,
            },
            responses: {
                202: {
                    content: {
                        'application/json': {
                            schema: CreateDictionaryDocumentUploadResponseSchema,
                        },
                    },
                    description: 'Document upload authorized.',
                },
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Dictionaries'],
        }),
        async (context) =>
            context.json(
                await dependencies.service.authorizeUpload(
                    await actor(context, () =>
                        dependencies.service.requireUploadAuthorizationEnabled(),
                    ),
                    context.req.valid('header')['idempotency-key'],
                    context.req.valid('param').dictionaryId,
                    context.req.valid('json'),
                    requestContext(context),
                ),
                202,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/dictionary-document-uploads/{uploadId}/complete',
            request: {
                body: {
                    content: {
                        'application/json': {
                            schema: CompleteDictionaryDocumentUploadRequestSchema,
                        },
                    },
                    required: true,
                },
                params: DictionaryDocumentUploadIdParamsSchema,
            },
            responses: {
                200: {
                    content: {
                        'application/json': {
                            schema: CompleteDictionaryDocumentUploadResponseSchema,
                        },
                    },
                    description: 'Document upload completed.',
                },
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Dictionaries'],
        }),
        async (context) =>
            context.json(
                await dependencies.service.completeUpload(
                    await actor(context),
                    context.req.valid('param').uploadId,
                    context.req.valid('json'),
                    requestContext(context),
                ),
                200,
            ),
    );

    return app;
}
