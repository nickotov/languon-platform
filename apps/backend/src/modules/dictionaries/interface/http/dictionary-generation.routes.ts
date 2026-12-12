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
    AcceptDictionaryGenerationJobRequestSchema,
    CancelDictionaryGenerationJobRequestSchema,
    DictionaryCardIdParamsSchema,
    DictionaryGenerationJobIdParamsSchema,
    DictionaryIdParamsSchema,
    DictionaryIdempotencyHeadersSchema,
    DiscardDictionaryGenerationJobRequestSchema,
    EnqueueDictionaryCardAuthoringGenerationRequestSchema,
    EnqueueDictionaryCardAuthoringUpdateGenerationRequestSchema,
    EnqueueDictionaryCardGenerationRequestSchema,
    EnqueueDictionaryPastedTermsGenerationRequestSchema,
    RegenerateDictionaryCardAuthoringGenerationRequestSchema,
    RegenerateDictionaryGenerationJobRequestSchema,
    RetryDictionaryDocumentTermsGenerationRequestSchema,
    RetryDictionaryImportPairsGenerationRequestSchema,
    RetryDictionaryPastedTermsGenerationRequestSchema,
} from '@languon/contracts';
import type { z } from 'zod';

import type { DictionaryGenerationService } from '../../application/dictionary-generation-service';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import { DictionaryHttpError } from './dictionary-http-error';
import { mapDictionaryHttpError } from './dictionary-http-error-mapping';

const requestBody = (schema: z.ZodType) => ({
    content: { 'application/json': { schema } },
    required: true,
});
const correlationId = (value: string | undefined) =>
    value && /^[0-9a-f-]{36}$/i.test(value) ? value : randomUUID();

export function createDictionaryGenerationRoutes(dependencies: {
    authenticate: AuthenticateDictionaryActor;
    policy: AuthHttpPolicy;
    service: DictionaryGenerationService;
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
        typeSpecRoute(app, 'readDictionaryGenerationCapabilities', {}),
        async (context) =>
            context.json(
                await dependencies.service.capabilities(
                    await actor(context),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'enqueueDictionaryCardAuthoringUpdate', {
            body: requestBody(
                EnqueueDictionaryCardAuthoringUpdateGenerationRequestSchema,
            ),
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            params: DictionaryCardIdParamsSchema,
        }),
        async (context) => {
            const params = context.req.valid('param');

            return context.json(
                {
                    job: await dependencies.service.enqueueCardAuthoringUpdate(
                        await actor(context),
                        context.req.valid('header')['idempotency-key'],
                        params.dictionaryId,
                        params.cardId,
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                202,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'enqueueDictionaryPastedTerms', {
            body: requestBody(
                EnqueueDictionaryPastedTermsGenerationRequestSchema,
            ),
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            params: DictionaryIdParamsSchema,
        }),
        async (context) => {
            const params = context.req.valid('param');

            return context.json(
                {
                    job: await dependencies.service.enqueuePastedTerms(
                        await actor(context),
                        context.req.valid('header')['idempotency-key'],
                        params.dictionaryId,
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                202,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'enqueueDictionaryCardAuthoring', {
            body: requestBody(
                EnqueueDictionaryCardAuthoringGenerationRequestSchema,
            ),
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            params: DictionaryIdParamsSchema,
        }),
        async (context) => {
            const params = context.req.valid('param');

            return context.json(
                {
                    job: await dependencies.service.enqueueCardAuthoring(
                        await actor(context),
                        context.req.valid('header')['idempotency-key'],
                        params.dictionaryId,
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                202,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'enqueueDictionaryCardGeneration', {
            body: requestBody(EnqueueDictionaryCardGenerationRequestSchema),
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            params: DictionaryCardIdParamsSchema,
        }),
        async (context) => {
            const params = context.req.valid('param');

            return context.json(
                {
                    job: await dependencies.service.enqueue(
                        await actor(context),
                        context.req.valid('header')['idempotency-key'],
                        params.dictionaryId,
                        params.cardId,
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                202,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'readLatestDictionaryCardGeneration', {
            params: DictionaryCardIdParamsSchema,
        }),
        async (context) => {
            const params = context.req.valid('param');

            return context.json(
                {
                    job: await dependencies.service.latest(
                        await actor(context),
                        params.dictionaryId,
                        params.cardId,
                        requestContext(context),
                    ),
                },
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'readDictionaryGenerationJob', {
            params: DictionaryGenerationJobIdParamsSchema,
        }),
        async (context) =>
            context.json(
                {
                    job: await dependencies.service.read(
                        await actor(context),
                        context.req.valid('param').jobId,
                        requestContext(context),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'retryDictionaryPastedTerms', {
            body: requestBody(
                RetryDictionaryPastedTermsGenerationRequestSchema,
            ),
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            params: DictionaryGenerationJobIdParamsSchema,
        }),
        async (context) =>
            context.json(
                {
                    job: await dependencies.service.retryPastedTerms(
                        await actor(context),
                        context.req.valid('header')['idempotency-key'],
                        context.req.valid('param').jobId,
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                202,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'retryDictionaryDocumentTerms', {
            body: requestBody(
                RetryDictionaryDocumentTermsGenerationRequestSchema,
            ),
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            params: DictionaryGenerationJobIdParamsSchema,
        }),
        async (context) =>
            context.json(
                {
                    job: await dependencies.service.retryDocumentTerms(
                        await actor(context),
                        context.req.valid('header')['idempotency-key'],
                        context.req.valid('param').jobId,
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                202,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'retryDictionaryImportPairs', {
            body: requestBody(
                RetryDictionaryImportPairsGenerationRequestSchema,
            ),
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            params: DictionaryGenerationJobIdParamsSchema,
        }),
        async (context) =>
            context.json(
                {
                    job: await dependencies.service.retryImportPairs(
                        await actor(context),
                        context.req.valid('header')['idempotency-key'],
                        context.req.valid('param').jobId,
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                202,
            ),
    );

    const action = (suffix: 'cancel' | 'discard', body: z.ZodType) => {
        const operationId =
            suffix === 'cancel'
                ? 'cancelDictionaryGenerationJob'
                : 'discardDictionaryGenerationJob';

        app.openapi(
            typeSpecRoute(app, operationId, {
                body: requestBody(body),
                params: DictionaryGenerationJobIdParamsSchema,
            }),
            async (context) =>
                context.json(
                    {
                        job: await dependencies.service[suffix](
                            await actor(context),
                            context.req.valid('param').jobId,
                            requestContext(context),
                        ),
                    },
                    200,
                ),
        );
    };

    action('cancel', CancelDictionaryGenerationJobRequestSchema);

    action('discard', DiscardDictionaryGenerationJobRequestSchema);

    app.openapi(
        typeSpecRoute(app, 'acceptDictionaryGenerationJob', {
            body: requestBody(AcceptDictionaryGenerationJobRequestSchema),
            params: DictionaryGenerationJobIdParamsSchema,
        }),
        async (context) =>
            context.json(
                await dependencies.service.accept(
                    await actor(context),
                    context.req.valid('param').jobId,
                    context.req.valid('json'),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'regenerateDictionaryGenerationJob', {
            body: requestBody(RegenerateDictionaryGenerationJobRequestSchema),
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            params: DictionaryGenerationJobIdParamsSchema,
        }),
        async (context) =>
            context.json(
                {
                    job: await dependencies.service.regenerate(
                        await actor(context),
                        context.req.valid('param').jobId,
                        context.req.valid('header')['idempotency-key'],
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                202,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'regenerateDictionaryCardAuthoring', {
            body: requestBody(
                RegenerateDictionaryCardAuthoringGenerationRequestSchema,
            ),
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            params: DictionaryGenerationJobIdParamsSchema,
        }),
        async (context) =>
            context.json(
                {
                    job: await dependencies.service.regenerateCardAuthoring(
                        await actor(context),
                        context.req.valid('param').jobId,
                        context.req.valid('header')['idempotency-key'],
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                202,
            ),
    );

    return app;
}
