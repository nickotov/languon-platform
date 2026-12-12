import { createModuleApp } from '../../../../interface/http/module-app';
import { speechErrorStatus } from './speech-error-status';
import { randomUUID } from 'node:crypto';
import type { OpenAPIHono } from '@hono/zod-openapi';
import { z } from '@hono/zod-openapi';
import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { bodyLimit } from 'hono/body-limit';
import {
    SpeechAvailabilityRequestSchema,
    SpeechPrepareRequestSchema,
    SpeechConfirmRequestSchema,
    AdminSpeechListQuerySchema,
    AdminSpeechDeleteRequestSchema,
} from '@languon/contracts';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import type { AdministrationHttpOperations } from '../../../administration';
import { mapAdministrationHttpError } from '../../../administration/interface/http/administration-http-error-mapping';
import { mapDictionaryHttpError } from '../../../dictionaries/interface/http/dictionary-http-error-mapping';
import { AiCreditInsufficientBalanceError } from '../../../ai-credits';
import { SpeechError } from '../../domain/speech-policy';
import type { SpeechService } from '../../application/speech-service';
import type { SpeechStore, AudioObjectStorage } from '../../application/ports';

const params = z.object({ id: z.string().uuid() });

export function createSpeechRoutes(options: {
    service: SpeechService;
    policy: AuthHttpPolicy;
    authenticate: (accessToken: string) => Promise<string>;
}): OpenAPIHono {
    const app = createModuleApp();

    app.use(
        '*',
        bodyLimit({
            maxSize: 64 * 1024,
            onError: (c) =>
                c.json(
                    {
                        error: {
                            code: 'request_too_large',
                            message: 'The request is too large.',
                            correlationId: randomUUID(),
                        },
                    },
                    413,
                ),
        }),
    );

    app.use('*', async (c, next) => {
        c.header('Cache-Control', 'private, no-store');
        c.header('X-Content-Type-Options', 'nosniff');
        const origin = c.req.header('Origin');
        if (origin) {
            options.policy.assertCookieRequestOrigin(origin);
            c.header('Access-Control-Allow-Origin', origin);
            c.header('Access-Control-Allow-Credentials', 'true');
            c.header(
                'Access-Control-Expose-Headers',
                'Cache-Control, Content-Type, X-Content-Type-Options',
            );

            c.header('Vary', 'Origin');
        }

        await next();
    });

    app.onError((error, c) => {
        if (error instanceof SpeechError) {
            return c.json(
                {
                    error: {
                        code: error.code,
                        message:
                            'Pronunciation is unavailable for this request.',
                        correlationId: randomUUID(),
                    },
                },
                speechErrorStatus[error.kind],
            );
        }

        if (error instanceof AiCreditInsufficientBalanceError) {
            return c.json(
                {
                    error: {
                        code: 'ai_credits_exhausted',
                        message: 'Your available credits are insufficient.',
                        correlationId: randomUUID(),
                    },
                },
                409,
            );
        }

        const mapped = mapDictionaryHttpError(error);

        return c.json(mapped.response(randomUUID()), mapped.status);
    });

    const actor = (authorization: string | undefined) =>
        options.authenticate(
            options.policy.parseBearerAuthorization(authorization ?? null),
        );

    // Keep preflight scoped to this module so other modules retain their policy.
    app.options('/speech/*', (c) => {
        const origin = c.req.header('Origin');
        options.policy.assertCookieRequestOrigin(origin ?? null);
        c.header('Access-Control-Allow-Origin', origin!);
        c.header('Access-Control-Allow-Credentials', 'true');
        c.header(
            'Access-Control-Allow-Headers',
            'Authorization, Content-Type, X-Correlation-ID',
        );

        c.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        c.header('Vary', 'Origin');

        return c.body(null, 204);
    });

    app.openapi(
        typeSpecRoute(app, 'getSpeechAvailability', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: SpeechAvailabilityRequestSchema,
                    },
                },
            },
        }),
        async (c) =>
            c.json(
                await options.service.availability(
                    await actor(c.req.header('Authorization')),
                    c.req.valid('json').sources,
                ),
                200,
            ),
    );

    app.openapi(
        typeSpecRoute(app, 'prepareSpeechPlayback', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: SpeechPrepareRequestSchema,
                    },
                },
            },
        }),
        async (c) => {
            const result = await options.service.prepare(
                await actor(c.req.header('Authorization')),
                c.req.valid('json'),
                c.req.raw.signal,
            );

            return c.json(
                result,
                ['queued', 'processing'].includes(result.state) ? 202 : 200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'confirmSpeechPlayback', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: SpeechConfirmRequestSchema,
                    },
                },
            },
        }),
        async (c) => {
            const result = await options.service.confirm(
                await actor(c.req.header('Authorization')),
                c.req.valid('json'),
                c.req.raw.signal,
            );

            return c.json(
                result,
                ['queued', 'processing'].includes(result.state) ? 202 : 200,
            );
        },
    );

    app.openapi(typeSpecRoute(app, 'getSpeechRequest', { params }), async (c) =>
        c.json(
            await options.service.status(
                await actor(c.req.header('Authorization')),
                c.req.valid('param').id,
            ),
            200,
        ),
    );

    app.openapi(
        typeSpecRoute(app, 'getSpeechPlaybackContent', { params }),
        async (c) => {
            const result = await options.service.content(
                await actor(c.req.header('Authorization')),
                c.req.valid('param').id,
                c.req.raw.signal,
            );

            c.header('Content-Type', result.audio.mimeType);
            c.header('Content-Length', String(result.audio.bytes.length));
            c.header('X-Speech-Fixture', String(result.fixture));

            return c.body(new Uint8Array(result.audio.bytes), 200);
        },
    );

    return app;
}

export function createAdminSpeechRoutes(options: {
    store: SpeechStore;
    storage: AudioObjectStorage;
    administration: AdministrationHttpOperations;
    policy: AuthHttpPolicy;
    now?: () => Date;
}): OpenAPIHono {
    const now = options.now ?? (() => new Date());
    const app = createModuleApp();

    app.use('*', bodyLimit({ maxSize: 64 * 1024 }));
    app.use('*', async (c, next) => {
        c.header('Cache-Control', 'private, no-store');
        for (const [name, value] of Object.entries(
            options.policy.securityHeaders(),
        )) {
            c.header(name, value);
        }

        const origin = c.req.header('Origin');
        if (origin) {
            options.policy.assertCookieRequestOrigin(origin);
            c.header('Access-Control-Allow-Origin', origin);
            c.header('Access-Control-Allow-Credentials', 'true');
            c.header('Vary', 'Origin');
        }

        await next();
    });

    app.onError((error, c) => {
        if (error instanceof SpeechError) {
            return c.json(
                {
                    error: {
                        code: error.code,
                        message: 'Refresh the audio selection and try again.',
                        correlationId: randomUUID(),
                    },
                },
                speechErrorStatus[error.kind],
            );
        }

        const mapped = mapAdministrationHttpError(error);

        return c.json(mapped.response(randomUUID()), mapped.status);
    });

    const token = (authorization: string | undefined) =>
        options.policy.parseBearerAuthorization(authorization ?? null);

    app.openapi(
        typeSpecRoute(app, 'listAdminSpeechRecordings', {
            query: AdminSpeechListQuerySchema,
        }),
        async (c) => {
            await options.administration.authorizeOperation(
                token(c.req.header('Authorization')),
                randomUUID(),
            );

            return c.json(
                await options.store.listRecordings(c.req.valid('query')),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'getAdminSpeechRecordingContent', { params }),
        async (c) => {
            const accessToken = token(c.req.header('Authorization'));
            await options.administration.authorizeOperation(
                accessToken,
                randomUUID(),
            );

            const reference = await options.store.adminPlayback(
                    c.req.valid('param').id,
                ),
                audio = await options.storage.read(reference, c.req.raw.signal);

            if (!audio) {
                throw new SpeechError('speech_recording_unavailable');
            }

            await options.administration.authorizeOperation(
                accessToken,
                randomUUID(),
            );

            await options.store.adminPlayback(c.req.valid('param').id);
            c.header('Content-Type', audio.mimeType);
            c.header('Content-Length', String(audio.bytes.length));

            return c.body(new Uint8Array(audio.bytes), 200);
        },
    );

    app.openapi(
        typeSpecRoute(app, 'deleteAdminSpeechRecordings', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: AdminSpeechDeleteRequestSchema,
                    },
                },
            },
        }),
        async (c) => {
            options.policy.assertCookieRequestOrigin(
                c.req.header('Origin') ?? null,
            );

            const correlationId = randomUUID();
            const principal =
                await options.administration.authorizeSensitiveOperation(
                    token(c.req.header('Authorization')),
                    correlationId,
                );
            const input = c.req.valid('json');
            const selected = await options.store.markDeleting({
                recordings: input.recordings,
                principal,
                audit: {
                    correlationId,
                    reason: input.reason,
                },
            });

            for (const target of selected) {
                await options.storage.delete(target.storage);
                await options.store.deleted(target.id, now());
            }

            return c.json({ deletedIds: selected.map((item) => item.id) }, 200);
        },
    );

    return app;
}
