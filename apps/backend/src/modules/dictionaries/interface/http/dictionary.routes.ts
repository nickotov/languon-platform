import {
    dictionaryActorGuard,
    type AuthenticateDictionaryActor,
} from './dictionary-actor';
import { createModuleApp } from '../../../../interface/http/module-app';
import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import {
    actionAllowanceRequestMiddleware,
    actionAllowanceErrorResponse,
} from '../../../ai-credits/interface/http/action-allowance';
import { randomUUID } from 'node:crypto';

import type { OpenAPIHono, z } from '@hono/zod-openapi';
import {
    CreateDictionaryCardRequestSchema,
    CreateDictionaryRequestSchema,
    DeleteDictionariesRequestSchema,
    DeleteDictionaryCardsRequestSchema,
    DictionaryCardIdParamsSchema,
    DictionaryCardLifecycleMutationRequestSchema,
    ExportDictionaryQuerySchema,
    ImportDictionaryRequestSchema,
    DictionaryIdempotencyHeadersSchema,
    DictionaryIdParamsSchema,
    DictionaryLifecycleMutationRequestSchema,
    DictionaryShareKeyHeadersSchema,
    ForkSharedDictionaryRequestSchema,
    ListDictionariesQuerySchema,
    ListDictionaryCardsQuerySchema,
    ListSharedDictionaryQuerySchema,
    PreviewDictionaryImportRequestSchema,
    ReorderDictionaryCardsRequestSchema,
    RotateDictionaryShareKeyRequestSchema,
    SharedDictionaryParamsSchema,
    UpdateDictionaryCardRequestSchema,
    UpdateDictionaryRequestSchema,
} from '@languon/contracts';
import { bodyLimit } from 'hono/body-limit';

import type { DictionaryService } from '../../application/dictionary-service';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import { DictionaryHttpError } from './dictionary-http-error';
import { mapDictionaryHttpError } from './dictionary-http-error-mapping';

function requestBody(schema: z.ZodType) {
    return { content: { 'application/json': { schema } }, required: true };
}

function correlationId(value: string | undefined): string {
    return value &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            value,
        )
        ? value
        : randomUUID();
}

export interface DictionaryRouteDependencies {
    authenticate: AuthenticateDictionaryActor;
    policy: AuthHttpPolicy;
    service: DictionaryService;
}

export function createDictionaryRoutes({
    authenticate,
    policy,
    service,
}: DictionaryRouteDependencies): OpenAPIHono {
    const requestContext = (context: Parameters<typeof requestMetadata>[0]) => {
        const metadata = requestMetadata(context, policy);

        return {
            clientAddress: metadata.clientAddress,
            signal: metadata.signal,
        };
    };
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

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        bearerFormat: 'JWT',
        scheme: 'bearer',
        type: 'http',
    });

    app.use(
        '*',
        bodyLimit({
            maxSize: 2_250_000,
            onError: (context) =>
                context.json(
                    new DictionaryHttpError(
                        'invalid_request',
                        'The request body is too large.',
                        413,
                    ).response(
                        correlationId(context.req.header('X-Correlation-ID')),
                    ),
                    413,
                ),
        }),
    );

    app.use('*', async (context, next) => {
        for (const [name, value] of Object.entries(policy.securityHeaders())) {
            context.header(name, value);
        }

        context.header('Cache-Control', 'private, no-store');
        context.header('Referrer-Policy', 'no-referrer');
        context.header('X-Robots-Tag', 'noindex, nofollow');
        const origin = context.req.header('Origin');
        if (origin) {
            policy.assertCookieRequestOrigin(origin);
            context.header('Access-Control-Allow-Origin', origin);
            context.header('Access-Control-Allow-Credentials', 'true');
            context.header(
                'Access-Control-Expose-Headers',
                'Cache-Control, Content-Disposition, Content-Type, Referrer-Policy, X-Content-Type-Options',
            );

            context.header('Vary', 'Origin');
        }

        await next();
    });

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

    const actor = dictionaryActorGuard(policy, authenticate);

    app.openapi(
        typeSpecRoute(app, 'previewDictionaryDeletion', {}),
        async (context) =>
            context.json(
                await service.previewDictionaryDeletion(
                    await actor(context),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'deleteDictionaries', {
            body: requestBody(DeleteDictionariesRequestSchema),
            headers: DictionaryIdempotencyHeadersSchema,
        }),
        async (context) =>
            context.json(
                await service.deleteDictionaries(
                    await actor(context),
                    context.req.valid('header')['idempotency-key'],
                    context.req.valid('json'),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'previewDictionaryCardDeletion', {
            params: DictionaryIdParamsSchema,
        }),
        async (context) =>
            context.json(
                await service.previewDictionaryCardDeletion(
                    await actor(context),
                    context.req.valid('param').dictionaryId,
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'deleteDictionaryCards', {
            params: DictionaryIdParamsSchema,
            body: requestBody(DeleteDictionaryCardsRequestSchema),
            headers: DictionaryIdempotencyHeadersSchema,
        }),
        async (context) =>
            context.json(
                await service.deleteDictionaryCards(
                    await actor(context),
                    context.req.valid('param').dictionaryId,
                    context.req.valid('header')['idempotency-key'],
                    context.req.valid('json'),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'previewDictionaryImport', {
            body: requestBody(PreviewDictionaryImportRequestSchema),
        }),
        async (context) =>
            context.json(
                await service.previewDictionaryImport(
                    await actor(context),
                    context.req.valid('json'),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'importDictionary', {
            body: requestBody(ImportDictionaryRequestSchema),
            headers: DictionaryIdempotencyHeadersSchema,
        }),
        async (context) =>
            context.json(
                await service.importDictionary(
                    await actor(context),
                    context.req.valid('header')['idempotency-key'],
                    context.req.valid('json'),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'exportDictionary', {
            params: DictionaryIdParamsSchema,
            query: ExportDictionaryQuerySchema,
        }),
        async (context) => {
            const result = await service.exportDictionary(
                await actor(context),
                context.req.valid('param').dictionaryId,
                context.req.valid('query').format,
                requestContext(context),
            );

            return context.body(result.body, 200, result.headers);
        },
    );

    // A mounted module must not consume another module's preflight. Learning
    // preferences use PUT while dictionary writes do not.
    const preflightPaths = [
        '/languages',
        '/dictionaries',
        '/dictionaries/*',
        '/shared/dictionaries/*',
        '/dictionary-deletions',
        '/dictionary-deletions/*',
        '/dictionary-imports',
        '/dictionary-imports/*',
        '/dictionary-generation-capabilities',
        '/dictionary-generation-jobs/*',
        '/dictionary-document-uploads/*',
    ];

    for (const path of preflightPaths) {
        app.options(path, (context) => {
            const origin = context.req.header('Origin');
            policy.assertCookieRequestOrigin(origin ?? null);
            context.header('Access-Control-Allow-Origin', origin!);
            context.header('Access-Control-Allow-Credentials', 'true');
            context.header(
                'Access-Control-Allow-Headers',
                'Authorization, Content-Type, X-Correlation-ID, Idempotency-Key, X-Languon-Share-Key',
            );

            context.header(
                'Access-Control-Allow-Methods',
                'GET, PATCH, POST, OPTIONS',
            );

            context.header('Vary', 'Origin');

            return context.body(null, 204);
        });
    }

    app.openapi(typeSpecRoute(app, 'listLanguages', {}), (context) =>
        context.json(service.languages(), 200),
    );

    app.openapi(
        typeSpecRoute(app, 'listDictionaries', {
            query: ListDictionariesQuerySchema,
        }),
        async (context) =>
            context.json(
                await service.listDictionaries(
                    await actor(context),
                    context.req.valid('query'),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'createDictionary', {
            headers: DictionaryIdempotencyHeadersSchema.passthrough(),
            body: requestBody(CreateDictionaryRequestSchema),
        }),
        async (context) =>
            context.json(
                {
                    dictionary: await service.createDictionary(
                        await actor(context),
                        context.req.valid('header')['idempotency-key'],
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                201,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'readDictionary', {
            params: DictionaryIdParamsSchema,
        }),
        async (context) =>
            context.json(
                {
                    dictionary: await service.readDictionary(
                        await actor(context),
                        context.req.valid('param').dictionaryId,
                        requestContext(context),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'updateDictionary', {
            params: DictionaryIdParamsSchema,
            body: requestBody(UpdateDictionaryRequestSchema),
        }),
        async (context) =>
            context.json(
                {
                    dictionary: await service.updateDictionary(
                        await actor(context),
                        context.req.valid('param').dictionaryId,
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                200,
            ),
    );

    for (const lifecycle of ['archive', 'restore'] as const) {
        const operationId =
            lifecycle === 'archive' ? 'archiveDictionary' : 'restoreDictionary';

        app.openapi(
            typeSpecRoute(app, operationId, {
                params: DictionaryIdParamsSchema,
                body: requestBody(DictionaryLifecycleMutationRequestSchema),
            }),
            async (context) => {
                const principal = await actor(context);
                const id = context.req.valid('param').dictionaryId;
                const input = context.req.valid('json');
                const dictionary =
                    lifecycle === 'archive'
                        ? await service.archiveDictionary(
                              principal,
                              id,
                              input,
                              requestContext(context),
                          )
                        : await service.restoreDictionary(
                              principal,
                              id,
                              input,
                              requestContext(context),
                          );

                return context.json({ dictionary }, 200);
            },
        );
    }

    app.openapi(
        typeSpecRoute(app, 'listDictionaryCards', {
            params: DictionaryIdParamsSchema,
            query: ListDictionaryCardsQuerySchema,
        }),
        async (context) =>
            context.json(
                await service.listCards(
                    await actor(context),
                    context.req.valid('param').dictionaryId,
                    context.req.valid('query'),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'createDictionaryCard', {
            params: DictionaryIdParamsSchema,
            body: requestBody(CreateDictionaryCardRequestSchema),
        }),
        async (context) =>
            context.json(
                await service.createCard(
                    await actor(context),
                    context.req.valid('param').dictionaryId,
                    context.req.valid('json'),
                    requestContext(context),
                ),
                201,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'readDictionaryCard', {
            params: DictionaryCardIdParamsSchema,
        }),
        async (context) =>
            context.json(
                await service.readCard(
                    await actor(context),
                    context.req.valid('param').dictionaryId,
                    context.req.valid('param').cardId,
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'updateDictionaryCard', {
            params: DictionaryCardIdParamsSchema,
            body: requestBody(UpdateDictionaryCardRequestSchema),
        }),
        async (context) =>
            context.json(
                await service.updateCard(
                    await actor(context),
                    context.req.valid('param').dictionaryId,
                    context.req.valid('param').cardId,
                    context.req.valid('json'),
                    requestContext(context),
                ),
                200,
            ),
    );

    for (const lifecycle of ['archive', 'restore'] as const) {
        const operationId =
            lifecycle === 'archive'
                ? 'archiveDictionaryCard'
                : 'restoreDictionaryCard';

        app.openapi(
            typeSpecRoute(app, operationId, {
                params: DictionaryCardIdParamsSchema,
                body: requestBody(DictionaryCardLifecycleMutationRequestSchema),
            }),
            async (context) => {
                const principal = await actor(context);
                const params = context.req.valid('param');
                const input = context.req.valid('json');
                const response =
                    lifecycle === 'archive'
                        ? await service.archiveCard(
                              principal,
                              params.dictionaryId,
                              params.cardId,
                              input,
                              requestContext(context),
                          )
                        : await service.restoreCard(
                              principal,
                              params.dictionaryId,
                              params.cardId,
                              input,
                              requestContext(context),
                          );

                return context.json(response, 200);
            },
        );
    }

    app.openapi(
        typeSpecRoute(app, 'reorderDictionaryCards', {
            params: DictionaryIdParamsSchema,
            body: requestBody(ReorderDictionaryCardsRequestSchema),
        }),
        async (context) =>
            context.json(
                await service.reorderCards(
                    await actor(context),
                    context.req.valid('param').dictionaryId,
                    context.req.valid('json'),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'rotateDictionaryShareKey', {
            params: DictionaryIdParamsSchema,
            body: requestBody(RotateDictionaryShareKeyRequestSchema),
        }),
        async (context) =>
            context.json(
                await service.rotateShare(
                    await actor(context),
                    context.req.valid('param').dictionaryId,
                    context.req.valid('json').expectedDictionaryVersion,
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'readSharedDictionary', {
            params: SharedDictionaryParamsSchema,
            headers: DictionaryShareKeyHeadersSchema.partial().passthrough(),
            query: ListSharedDictionaryQuerySchema,
        }),
        async (context) =>
            context.json(
                await service.readShared(
                    context.req.valid('param').shareId,
                    context.req.valid('header')['x-languon-share-key'] ?? '',
                    context.req.valid('query'),
                    requestContext(context),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'forkSharedDictionary', {
            params: SharedDictionaryParamsSchema,
            headers: DictionaryShareKeyHeadersSchema.partial()
                .merge(DictionaryIdempotencyHeadersSchema)
                .passthrough(),
            body: requestBody(ForkSharedDictionaryRequestSchema),
        }),
        async (context) =>
            context.json(
                {
                    dictionary: await service.forkShared(
                        await actor(context),
                        context.req.valid('param').shareId,
                        context.req.valid('header')['x-languon-share-key'] ??
                            '',
                        context.req.valid('header')['idempotency-key'],
                        context.req.valid('json'),
                        requestContext(context),
                    ),
                },
                201,
            ),
    );

    return app;
}
