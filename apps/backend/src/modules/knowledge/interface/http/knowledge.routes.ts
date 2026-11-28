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
    CreateKnowledgeNoteRequestSchema,
    DeleteKnowledgeNoteRequestSchema,
    DeletedResponseSchema,
    KnowledgeErrorResponseSchema,
    KnowledgeNoteIdParamsSchema,
    KnowledgeNoteResponseSchema,
    KnowledgeRevisionsResponseSchema,
    ListKnowledgeQuerySchema,
    ListKnowledgeResponseSchema,
    RestoreKnowledgeNoteRequestSchema,
    UpdateKnowledgeNoteRequestSchema,
    CreateKnowledgeWorkspaceDraftRequestSchema,
    UpdateKnowledgeWorkingRequestSchema,
    ResolveKnowledgeWorkingRequestSchema,
    SaveKnowledgeWorkspaceRequestSchema,
    SaveKnowledgeCopyRequestSchema,
    CopySharedKnowledgeRequestSchema,
    KnowledgeWorkspaceResponseSchema,
    ListKnowledgeWorkspacesResponseSchema,
    UpdateKnowledgeWorkingResponseSchema,
    KnowledgeShareResponseSchema,
    DisabledResponseSchema,
    type KnowledgeErrorCode,
} from '@languon/contracts';
import type { KnowledgeService } from '../../application/knowledge-service';
import { type AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';

const json = (schema: z.ZodType, description = 'Success') => ({
    content: { 'application/json': { schema } },
    description,
});
const body = <Schema extends z.ZodType>(schema: Schema) => ({
    content: { 'application/json': { schema } },
    required: true,
});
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
const envelope = httpError<KnowledgeErrorCode>;
const SharedLocatorParamsSchema = z.object({
    locator: z.string().regex(/^[A-Za-z0-9_-]{32}$/),
});
const SharedKeySchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

export function createKnowledgeRoutes({
    service,
    policy,
    authority,
}: {
    service: KnowledgeService;
    policy: AuthHttpPolicy;
    authority: KnowledgeHttpAuthority;
}) {
    const app = createModuleApp();

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
    });

    // Scoped middleware is essential: root mounts multiple routers at '/'.
    for (const path of ['/knowledge', '/knowledge/*']) {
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
                maxSize: 1_000_000,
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

        app.options(path, (c) => {
            const origin = c.req.header('Origin');
            policy.assertCookieRequestOrigin(origin ?? null);
            c.header('Access-Control-Allow-Origin', origin!);
            c.header('Access-Control-Allow-Credentials', 'true');
            c.header(
                'Access-Control-Allow-Methods',
                'GET, POST, PATCH, DELETE, OPTIONS',
            );

            c.header(
                'Access-Control-Allow-Headers',
                'Authorization, Content-Type, X-Correlation-ID, X-Languon-Share-Key',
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

    const auth = knowledgeActorGuard(policy, authority, {
        address: { scope: 'knowledge-http', limit: 180 },
        actor: { scope: 'knowledge-owner', limit: 180 },
        message: 'Too many requests. Please try again shortly.',
    });
    const requestContext = (c: Parameters<typeof requestMetadata>[0]) => {
        const metadata = requestMetadata(c, policy);

        return {
            signal: metadata.signal,
            clientAddress: metadata.clientAddress,
        };
    };
    const shareKey = (c: Parameters<typeof requestMetadata>[0]) =>
        SharedKeySchema.parse(c.req.header('X-Languon-Share-Key'));

    app.openapi(
        createRoute({
            method: 'get',
            path: '/knowledge/workspaces',
            security,
            request: { query: ListKnowledgeQuerySchema },
            responses: {
                200: json(ListKnowledgeWorkspacesResponseSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                await service.listWorkspaces(
                    await auth(c),
                    c.req.valid('query'),
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/drafts',
            security,
            request: { body: body(CreateKnowledgeWorkspaceDraftRequestSchema) },
            responses: {
                201: json(KnowledgeWorkspaceResponseSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                {
                    workspace: await service.createDraft(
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
            path: '/knowledge/shared/{locator}',
            request: { params: SharedLocatorParamsSchema },
            responses: { 200: json(KnowledgeNoteResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                {
                    note: await service.readShared(
                        requestContext(c),
                        c.req.valid('param').locator,
                        shareKey(c),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/shared/{locator}/copy',
            security,
            request: {
                params: SharedLocatorParamsSchema,
                body: body(CopySharedKnowledgeRequestSchema),
            },
            responses: { 201: json(KnowledgeNoteResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                {
                    note: await service.copyShared(
                        await auth(c),
                        c.req.valid('param').locator,
                        shareKey(c),
                        c.req.valid('json'),
                    ),
                },
                201,
            ),
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/knowledge',
            security,
            request: { query: ListKnowledgeQuerySchema },
            responses: { 200: json(ListKnowledgeResponseSchema), ...errors },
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
            path: '/knowledge',
            security,
            request: { body: body(CreateKnowledgeNoteRequestSchema) },
            responses: { 201: json(KnowledgeNoteResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                {
                    note: await service.create(
                        await auth(c),
                        CreateKnowledgeNoteRequestSchema.parse(
                            c.req.valid('json'),
                        ),
                    ),
                },
                201,
            ),
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/knowledge/{noteId}',
            security,
            request: { params: KnowledgeNoteIdParamsSchema },
            responses: { 200: json(KnowledgeNoteResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                {
                    note: await service.get(
                        await auth(c),
                        c.req.valid('param').noteId,
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/knowledge/{noteId}/workspace',
            security,
            request: { params: KnowledgeNoteIdParamsSchema },
            responses: {
                200: json(KnowledgeWorkspaceResponseSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                {
                    workspace: await service.getWorkspace(
                        await auth(c),
                        c.req.valid('param').noteId,
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'patch',
            path: '/knowledge/{noteId}/working',
            security,
            request: {
                params: KnowledgeNoteIdParamsSchema,
                body: body(UpdateKnowledgeWorkingRequestSchema),
            },
            responses: {
                200: json(UpdateKnowledgeWorkingResponseSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                await service.updateWorking(
                    await auth(c),
                    c.req.valid('param').noteId,
                    c.req.valid('json'),
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/resolve-working',
            security,
            request: {
                params: KnowledgeNoteIdParamsSchema,
                body: body(ResolveKnowledgeWorkingRequestSchema),
            },
            responses: {
                200: json(KnowledgeWorkspaceResponseSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                {
                    workspace: await service.resolveWorking(
                        await auth(c),
                        c.req.valid('param').noteId,
                        c.req.valid('json'),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/save',
            security,
            request: {
                params: KnowledgeNoteIdParamsSchema,
                body: body(SaveKnowledgeWorkspaceRequestSchema),
            },
            responses: { 200: json(KnowledgeNoteResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                {
                    note: await service.saveWorkspace(
                        await auth(c),
                        c.req.valid('param').noteId,
                        c.req.valid('json'),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/save-copy',
            security,
            request: {
                params: KnowledgeNoteIdParamsSchema,
                body: body(SaveKnowledgeCopyRequestSchema),
            },
            responses: { 201: json(KnowledgeNoteResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                {
                    note: await service.saveWorkspaceCopy(
                        await auth(c),
                        c.req.valid('param').noteId,
                        c.req.valid('json'),
                    ),
                },
                201,
            ),
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/knowledge/{noteId}/share',
            security,
            request: { params: KnowledgeNoteIdParamsSchema },
            responses: { 200: json(KnowledgeShareResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                await service.getShare(
                    await auth(c),
                    c.req.valid('param').noteId,
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/share',
            security,
            request: { params: KnowledgeNoteIdParamsSchema },
            responses: { 200: json(KnowledgeShareResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                await service.issueShare(
                    await auth(c),
                    c.req.valid('param').noteId,
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'delete',
            path: '/knowledge/{noteId}/share',
            security,
            request: { params: KnowledgeNoteIdParamsSchema },
            responses: {
                200: json(DisabledResponseSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                await service.revokeShare(
                    await auth(c),
                    c.req.valid('param').noteId,
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'patch',
            path: '/knowledge/{noteId}',
            security,
            request: {
                params: KnowledgeNoteIdParamsSchema,
                body: body(UpdateKnowledgeNoteRequestSchema),
            },
            responses: { 200: json(KnowledgeNoteResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                {
                    note: await service.update(
                        await auth(c),
                        c.req.valid('param').noteId,
                        UpdateKnowledgeNoteRequestSchema.parse(
                            c.req.valid('json'),
                        ),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'delete',
            path: '/knowledge/{noteId}',
            security,
            request: {
                params: KnowledgeNoteIdParamsSchema,
                body: body(DeleteKnowledgeNoteRequestSchema),
            },
            responses: { 200: json(DeletedResponseSchema), ...errors },
        }),
        async (c) => {
            await service.delete(
                await auth(c),
                c.req.valid('param').noteId,
                DeleteKnowledgeNoteRequestSchema.parse(c.req.valid('json')),
            );

            return c.json({ deleted: true as const }, 200);
        },
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/knowledge/{noteId}/revisions',
            security,
            request: { params: KnowledgeNoteIdParamsSchema },
            responses: {
                200: json(KnowledgeRevisionsResponseSchema),
                ...errors,
            },
        }),
        async (c) =>
            c.json(
                {
                    revisions: await service.revisions(
                        await auth(c),
                        c.req.valid('param').noteId,
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/knowledge/{noteId}/restore',
            security,
            request: {
                params: KnowledgeNoteIdParamsSchema,
                body: body(RestoreKnowledgeNoteRequestSchema),
            },
            responses: { 200: json(KnowledgeNoteResponseSchema), ...errors },
        }),
        async (c) =>
            c.json(
                {
                    note: await service.restore(
                        await auth(c),
                        c.req.valid('param').noteId,
                        RestoreKnowledgeNoteRequestSchema.parse(
                            c.req.valid('json'),
                        ),
                    ),
                },
                200,
            ),
    );

    return app;
}
