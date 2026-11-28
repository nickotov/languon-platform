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
import { createRoute, z } from '@hono/zod-openapi';
import { bodyLimit } from 'hono/body-limit';
import {
    CopyWorkbookRequestSchema,
    CreateWorkbookRequestSchema,
    KnowledgeErrorResponseSchema,
    SetWorkbookNotesRequestSchema,
    SharedWorkbookResponseSchema,
    UpdateWorkbookRequestSchema,
    WorkbookIdParamsSchema,
    WorkbookResponseSchema,
    DeletedResponseSchema,
    DisabledResponseSchema,
    WorkbookListQuerySchema,
    WorkbookListPageSchema,
    WorkbookShareKeySchema,
    WorkbookShareLocatorSchema,
    WorkbookShareSchema,
    WorkbookVersionSchema,
    type KnowledgeErrorCode,
} from '@languon/contracts';
import type { WorkbookService } from '../../application/workbook-service';
import { type AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';

const json = (schema: z.ZodType, description = 'Success') => ({
    content: { 'application/json': { schema } },
    description,
});
const body = <Schema extends z.ZodType>(schema: Schema) => ({
    content: { 'application/json': { schema } },
    required: true as const,
});
const error = httpError<KnowledgeErrorCode>;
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
        createRoute({
            method: 'get',
            path: '/knowledge/workbooks',
            security,
            request: { query: WorkbookListQuerySchema },
            responses: {
                200: json(WorkbookListPageSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                await service.list(await auth(c), c.req.valid('query')),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/workbooks',
            security,
            request: { body: body(CreateWorkbookRequestSchema) },
            responses: { 201: json(WorkbookResponseSchema), ...errors },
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
        createRoute({
            method: 'get',
            path: '/knowledge/workbooks/shared/{locator}',
            request: {
                params: z.object({ locator: WorkbookShareLocatorSchema }),
            },
            responses: {
                200: json(SharedWorkbookResponseSchema),
                ...errors,
            },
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
        createRoute({
            method: 'get',
            path: '/knowledge/workbooks/{workbookId}',
            security,
            request: { params: WorkbookIdParamsSchema },
            responses: { 200: json(WorkbookResponseSchema), ...errors },
        }),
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
        createRoute({
            method: 'patch',
            path: '/knowledge/workbooks/{workbookId}',
            security,
            request: {
                params: WorkbookIdParamsSchema,
                body: body(UpdateWorkbookRequestSchema),
            },
            responses: { 200: json(WorkbookResponseSchema), ...errors },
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
        createRoute({
            method: 'put',
            path: '/knowledge/workbooks/{workbookId}/notes',
            security,
            request: {
                params: WorkbookIdParamsSchema,
                body: body(SetWorkbookNotesRequestSchema),
            },
            responses: { 200: json(WorkbookResponseSchema), ...errors },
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
        createRoute({
            method: 'delete',
            path: '/knowledge/workbooks/{workbookId}',
            security,
            request: {
                params: WorkbookIdParamsSchema,
                body: body(WorkbookVersionSchema),
            },
            responses: { 200: json(DeletedResponseSchema), ...errors },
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
        createRoute({
            method: 'post',
            path: '/knowledge/workbooks/{workbookId}/share',
            security,
            request: {
                params: WorkbookIdParamsSchema,
                body: body(WorkbookVersionSchema),
            },
            responses: { 200: json(WorkbookShareSchema), ...errors },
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
        createRoute({
            method: 'delete',
            path: '/knowledge/workbooks/{workbookId}/share',
            security,
            request: {
                params: WorkbookIdParamsSchema,
                body: body(WorkbookVersionSchema),
            },
            responses: {
                200: json(DisabledResponseSchema),
                ...errors,
            },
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
        createRoute({
            method: 'post',
            path: '/knowledge/workbooks/shared/{locator}/copy',
            security,
            request: {
                params: z.object({ locator: WorkbookShareLocatorSchema }),
                body: body(CopyWorkbookRequestSchema),
            },
            responses: { 201: json(WorkbookResponseSchema), ...errors },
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
        createRoute({
            method: 'post',
            path: '/knowledge/workbooks/{workbookId}/copy',
            security,
            request: {
                params: WorkbookIdParamsSchema,
                body: body(
                    CopyWorkbookRequestSchema.extend({
                        expectedVersion:
                            WorkbookVersionSchema.shape.expectedVersion,
                    }),
                ),
            },
            responses: { 201: json(WorkbookResponseSchema), ...errors },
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
