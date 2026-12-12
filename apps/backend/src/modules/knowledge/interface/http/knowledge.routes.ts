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
    CreateKnowledgeNoteRequestSchema,
    DeleteKnowledgeNoteRequestSchema,
    KnowledgeNoteIdParamsSchema,
    ListKnowledgeQuerySchema,
    RestoreKnowledgeNoteRequestSchema,
    UpdateKnowledgeNoteRequestSchema,
    CreateKnowledgeWorkspaceDraftRequestSchema,
    UpdateKnowledgeWorkingRequestSchema,
    ResolveKnowledgeWorkingRequestSchema,
    SaveKnowledgeWorkspaceRequestSchema,
    SaveKnowledgeCopyRequestSchema,
    CopySharedKnowledgeRequestSchema,
    type KnowledgeErrorCode,
} from '@languon/contracts';
import type { KnowledgeService } from '../../application/knowledge-service';
import { type AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';

const body = <Schema extends z.ZodType>(schema: Schema) => ({
    content: { 'application/json': { schema } },
    required: true,
});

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
        typeSpecRoute(app, 'listKnowledgeWorkspaces', {
            query: ListKnowledgeQuerySchema,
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
        typeSpecRoute(app, 'createKnowledgeDraft', {
            body: body(CreateKnowledgeWorkspaceDraftRequestSchema),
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
        typeSpecRoute(app, 'getSharedKnowledgeNote', {
            params: SharedLocatorParamsSchema,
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
        typeSpecRoute(app, 'copySharedKnowledgeNote', {
            params: SharedLocatorParamsSchema,
            body: body(CopySharedKnowledgeRequestSchema),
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
        typeSpecRoute(app, 'listKnowledgeNotes', {
            query: ListKnowledgeQuerySchema,
        }),
        async (c) =>
            c.json(
                await service.list(await auth(c), c.req.valid('query')),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'createKnowledgeNote', {
            body: body(CreateKnowledgeNoteRequestSchema),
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
        typeSpecRoute(app, 'getKnowledgeNote', {
            params: KnowledgeNoteIdParamsSchema,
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
        typeSpecRoute(app, 'getKnowledgeWorkspace', {
            params: KnowledgeNoteIdParamsSchema,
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
        typeSpecRoute(app, 'updateKnowledgeWorkingEdition', {
            params: KnowledgeNoteIdParamsSchema,
            body: body(UpdateKnowledgeWorkingRequestSchema),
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
        typeSpecRoute(app, 'resolveKnowledgeWorkingEdition', {
            params: KnowledgeNoteIdParamsSchema,
            body: body(ResolveKnowledgeWorkingRequestSchema),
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
        typeSpecRoute(app, 'saveKnowledgeNote', {
            params: KnowledgeNoteIdParamsSchema,
            body: body(SaveKnowledgeWorkspaceRequestSchema),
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
        typeSpecRoute(app, 'saveKnowledgeNoteCopy', {
            params: KnowledgeNoteIdParamsSchema,
            body: body(SaveKnowledgeCopyRequestSchema),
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
        typeSpecRoute(app, 'getKnowledgeShare', {
            params: KnowledgeNoteIdParamsSchema,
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
        typeSpecRoute(app, 'issueKnowledgeShare', {
            params: KnowledgeNoteIdParamsSchema,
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
        typeSpecRoute(app, 'revokeKnowledgeShare', {
            params: KnowledgeNoteIdParamsSchema,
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
        typeSpecRoute(app, 'updateKnowledgeNote', {
            params: KnowledgeNoteIdParamsSchema,
            body: body(UpdateKnowledgeNoteRequestSchema),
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
        typeSpecRoute(app, 'deleteKnowledgeNote', {
            params: KnowledgeNoteIdParamsSchema,
            body: body(DeleteKnowledgeNoteRequestSchema),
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
        typeSpecRoute(app, 'listKnowledgeRevisions', {
            params: KnowledgeNoteIdParamsSchema,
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
        typeSpecRoute(app, 'restoreKnowledgeRevision', {
            params: KnowledgeNoteIdParamsSchema,
            body: body(RestoreKnowledgeNoteRequestSchema),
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
