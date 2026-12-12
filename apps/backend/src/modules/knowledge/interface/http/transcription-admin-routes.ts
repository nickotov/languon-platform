import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { createModuleApp } from '../../../../interface/http/module-app';
import { randomUUID } from 'node:crypto';
import { z } from '@hono/zod-openapi';
import { bodyLimit } from 'hono/body-limit';
import {
    KnowledgeTranscriptionAdminPreviewRequestSchema,
    KnowledgeTranscriptionAdminApplyRequestSchema,
} from '@languon/contracts';
import type { AdministrationHttpOperations } from '../../../administration';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { mapAdministrationHttpError } from '../../../administration/interface/http/administration-http-error-mapping';
import type { TranscriptionAdminService } from '../../application/transcription-admin-service';

const body = <Schema extends z.ZodType>(schema: Schema) => ({
    required: true as const,
    content: { 'application/json': { schema } },
});
const envelope = () => ({
    error: {
        code: 'invalid_request' as const,
        message: 'The request is invalid.',
        correlationId: randomUUID(),
    },
});

export function createTranscriptionAdminRoutes(options: {
    administration: Pick<
        AdministrationHttpOperations,
        'authorizeOperation' | 'authorizeSensitiveOperation'
    >;
    policy: AuthHttpPolicy;
    service: TranscriptionAdminService;
}) {
    const app = createModuleApp((c) => c.json(envelope(), 400));

    app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
        type: 'http',
        scheme: 'bearer',
    });

    for (const path of [
        '/admin/ai/transcription',
        '/admin/ai/transcription/*',
    ]) {
        app.use(path, async (c, next) => {
            c.header('Cache-Control', 'private, no-store');
            c.header('Referrer-Policy', 'no-referrer');
            const origin = c.req.header('Origin');
            if (origin) {
                options.policy.assertCookieRequestOrigin(origin);
            }

            await next();
        });

        app.use(
            path,
            bodyLimit({
                maxSize: 16_000,
                onError: (c) => c.json(envelope(), 413),
            }),
        );
    }

    app.onError((error, c) => {
        if (error instanceof z.ZodError) {
            return c.json(envelope(), 400);
        }

        const mapped = mapAdministrationHttpError(error);

        return c.json(mapped.response(randomUUID()), mapped.status);
    });

    async function authorize(
        header: string | undefined,
        origin: string | undefined,
        sensitive: boolean,
    ) {
        const correlationId = randomUUID();
        if (sensitive) {
            options.policy.assertCookieRequestOrigin(origin ?? null);
        }

        const token = options.policy.parseBearerAuthorization(header ?? null);
        const principal = sensitive
            ? await options.administration.authorizeSensitiveOperation(
                  token,
                  correlationId,
              )
            : await options.administration.authorizeOperation(
                  token,
                  correlationId,
              );

        return {
            userId: principal.actor.id,
            sessionId: principal.sessionId,
            correlationId,
        };
    }

    app.openapi(typeSpecRoute(app, 'getAdminTranscription', {}), async (c) => {
        await authorize(
            c.req.header('Authorization'),
            c.req.header('Origin'),
            false,
        );

        return c.json(await options.service.read(), 200);
    });

    app.openapi(
        typeSpecRoute(app, 'previewAdminTranscription', {
            body: body(KnowledgeTranscriptionAdminPreviewRequestSchema),
        }),
        async (c) =>
            c.json(
                await options.service.preview(
                    await authorize(
                        c.req.header('Authorization'),
                        c.req.header('Origin'),
                        true,
                    ),
                    c.req.valid('json'),
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'applyAdminTranscription', {
            body: body(KnowledgeTranscriptionAdminApplyRequestSchema),
        }),
        async (c) =>
            c.json(
                await options.service.apply(
                    await authorize(
                        c.req.header('Authorization'),
                        c.req.header('Origin'),
                        true,
                    ),
                    c.req.valid('json'),
                ),
                200,
            ),
    );

    return app;
}
