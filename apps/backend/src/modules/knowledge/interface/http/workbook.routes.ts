import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { mapDictionaryHttpError } from '../../../dictionaries/interface/http/dictionary-http-error-mapping';
import { workspaceHttpError } from './workspace-http-error';
import {
    knowledgeActorGuard,
    type KnowledgeHttpAuthority,
} from './knowledge-actor';
import {
    httpError,
    createModuleApp,
} from '../../../../interface/http/module-app';
import { z } from '@hono/zod-openapi';
import { bodyLimit } from 'hono/body-limit';
import {
    CopyWorkbookRequestSchema,
    CreateWorkbookRequestSchema,
    SetWorkbookNotesRequestSchema,
    UpdateWorkbookRequestSchema,
    WorkbookIdParamsSchema,
    WorkbookListQuerySchema,
    WorkbookShareKeySchema,
    WorkbookShareLocatorSchema,
    WorkbookVersionSchema,
    type KnowledgeErrorCode,
} from '@languon/contracts';
import type { WorkbookService } from '../../application/workbook-service';
import { type AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';

const body = <Schema extends z.ZodType>(schema: Schema) => ({
    content: { 'application/json': { schema } },
    required: true as const,
});
const error = httpError<KnowledgeErrorCode>;

export function createWorkbookRoutes({
    service,
    policy,
    authority,
}: {
    service: WorkbookService;
    policy: AuthHttpPolicy;
    authority: KnowledgeHttpAuthority;
}) {
    const app = createModuleApp();

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
    });

    for (const path of ['/knowledge/workbooks', '/knowledge/workbooks/*']) {
        app.use(path, async (c, next) => {
            c.header('Cache-Control', 'private, no-store');
            c.header('Referrer-Policy', 'no-referrer');
            c.header('X-Robots-Tag', 'noindex, nofollow');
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
                maxSize: 100_000,
                onError: (c) =>
                    c.json(
                        error(
                            'invalid_request',
                            'The request body is too large.',
                        ),
                        413,
                    ),
            }),
        );

        app.options(path, (c) => {
            const origin = c.req.header('Origin');
            policy.assertCookieRequestOrigin(origin ?? null);
            c.header('Access-Control-Allow-Origin', origin!);
            c.header('Access-Control-Allow-Credentials', 'true');
            c.header(
                'Access-Control-Allow-Methods',
                'GET, POST, PATCH, PUT, DELETE, OPTIONS',
            );

            c.header(
                'Access-Control-Allow-Headers',
                'Authorization, Content-Type, X-Correlation-ID, X-Languon-Share-Key, X-Languon-Share-Kind, X-Languon-Share-Locator',
            );

            c.header('Vary', 'Origin');

            return c.body(null, 204);
        });
    }

    app.onError((error, context) =>
        workspaceHttpError(
            error,
            context,
            (cause) => mapDictionaryHttpError(cause).status,
        ),
    );

    const context = (c: Parameters<typeof requestMetadata>[0]) => {
        const metadata = requestMetadata(c, policy);

        return {
            signal: metadata.signal,
            clientAddress: metadata.clientAddress,
        };
    };
    const auth = knowledgeActorGuard(policy, authority, {
        address: { scope: 'workbook-http', limit: 180 },
        actor: { scope: 'workbook-owner', limit: 180 },
        message: 'Too many requests. Please try again shortly.',
    });

    app.openapi(
        typeSpecRoute(app, 'listWorkbooks', { query: WorkbookListQuerySchema }),
        async (c) =>
            c.json(
                await service.list(await auth(c), c.req.valid('query')),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'createWorkbook', {
            body: body(CreateWorkbookRequestSchema),
        }),
        async (c) =>
            c.json(
                {
                    workbook: await service.create(
                        await auth(c),
                        c.req.valid('json'),
                    ),
                },
                201,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'getSharedWorkbook', {
            params: z.object({ locator: WorkbookShareLocatorSchema }),
        }),
        async (c) =>
            c.json(
                {
                    workbook: await service.readShared(
                        context(c),
                        c.req.valid('param').locator,
                        WorkbookShareKeySchema.parse(
                            c.req.header('X-Languon-Share-Key'),
                        ),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'getWorkbook', { params: WorkbookIdParamsSchema }),
        async (c) =>
            c.json(
                {
                    workbook: await service.get(
                        await auth(c),
                        c.req.valid('param').workbookId,
                    ),
                },
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'updateWorkbook', {
            params: WorkbookIdParamsSchema,
            body: body(UpdateWorkbookRequestSchema),
        }),
        async (c) =>
            c.json(
                {
                    workbook: await service.update(
                        await auth(c),
                        c.req.valid('param').workbookId,
                        c.req.valid('json'),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'replaceWorkbookNotes', {
            params: WorkbookIdParamsSchema,
            body: body(SetWorkbookNotesRequestSchema),
        }),
        async (c) =>
            c.json(
                {
                    workbook: await service.setNotes(
                        await auth(c),
                        c.req.valid('param').workbookId,
                        c.req.valid('json'),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'deleteWorkbook', {
            params: WorkbookIdParamsSchema,
            body: body(WorkbookVersionSchema),
        }),
        async (c) => {
            await service.delete(
                await auth(c),
                c.req.valid('param').workbookId,
                c.req.valid('json'),
            );

            return c.json({ deleted: true as const }, 200);
        },
    );

    app.openapi(
        typeSpecRoute(app, 'issueWorkbookShare', {
            params: WorkbookIdParamsSchema,
            body: body(WorkbookVersionSchema),
        }),
        async (c) =>
            c.json(
                await service.issueShare(
                    await auth(c),
                    c.req.valid('param').workbookId,
                    c.req.valid('json'),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'revokeWorkbookShare', {
            params: WorkbookIdParamsSchema,
            body: body(WorkbookVersionSchema),
        }),
        async (c) => {
            await service.revokeShare(
                await auth(c),
                c.req.valid('param').workbookId,
                c.req.valid('json'),
            );

            return c.json({ disabled: true as const }, 200);
        },
    );

    app.openapi(
        typeSpecRoute(app, 'copySharedWorkbook', {
            params: z.object({ locator: WorkbookShareLocatorSchema }),
            body: body(CopyWorkbookRequestSchema),
        }),
        async (c) =>
            c.json(
                {
                    workbook: await service.copyShared(
                        await auth(c),
                        c.req.valid('param').locator,
                        WorkbookShareKeySchema.parse(
                            c.req.header('X-Languon-Share-Key'),
                        ),
                        c.req.valid('json'),
                    ),
                },
                201,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'copyWorkbook', {
            params: WorkbookIdParamsSchema,
            body: body(
                CopyWorkbookRequestSchema.extend({
                    expectedVersion:
                        WorkbookVersionSchema.shape.expectedVersion,
                }),
            ),
        }),
        async (c) =>
            c.json(
                {
                    workbook: await service.copy(
                        await auth(c),
                        c.req.valid('param').workbookId,
                        c.req.valid('json'),
                    ),
                },
                201,
            ),
    );

    return app;
}
