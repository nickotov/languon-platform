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

import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import {
    CompleteDictionaryDocumentUploadRequestSchema,
    CreateDictionaryDocumentUploadRequestSchema,
    DictionaryDocumentUploadIdParamsSchema,
    DictionaryIdempotencyHeadersSchema,
    DictionaryIdParamsSchema,
} from '@languon/contracts';

import type { DictionaryDocumentService } from '../../application/dictionary-document-service';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import { DictionaryHttpError } from './dictionary-http-error';
import { mapDictionaryHttpError } from './dictionary-http-error-mapping';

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
        typeSpecRoute(app, 'createDictionaryDocumentUpload', {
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
        typeSpecRoute(app, 'completeDictionaryDocumentUpload', {
            body: {
                content: {
                    'application/json': {
                        schema: CompleteDictionaryDocumentUploadRequestSchema,
                    },
                },
                required: true,
            },
            params: DictionaryDocumentUploadIdParamsSchema,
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
