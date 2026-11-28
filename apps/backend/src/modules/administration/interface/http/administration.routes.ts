import { createModuleApp } from '../../../../interface/http/module-app';
import type { TextAiProbeService } from '../../../text-ai';
import type { AdminMutationPrincipal } from '../../application/admin-mutation-principal';
import { registerAdminTextAiProbeRoutes } from './admin-text-ai-probe.routes';
import { registerAdminAiCatalogRoutes } from './admin-ai-catalog.routes';
import { randomUUID } from 'node:crypto';

import type { OpenAPIHono } from '@hono/zod-openapi';
import { createRoute } from '@hono/zod-openapi';
import {
    AdminAiSettingsMutationRequestSchema,
    AdminAiSettingsMutationResponseSchema,
    AdminAiSettingsResponseSchema,
    AdminAiCreditAdjustmentRequestSchema,
    AdminAiCreditPolicyMutationRequestSchema,
    AdminAiCreditsQuerySchema,
    AdminAiCreditsResponseSchema,
    AdminAuditEventsQuerySchema,
    AdminAuditEventsResponseSchema,
    AdminDashboardResponseSchema,
    AdminErrorResponseSchema,
    AdminMeResponseSchema,
    AdminSentenceDictionaryQuerySchema,
    AdminSentenceDictionaryResponseSchema,
    AdminSentenceLibraryQuerySchema,
    AdminSentenceLibrarySnapshotRequestSchema,
    AdminSentenceLibrarySnapshotResponseSchema,
    AdminSentenceLibraryMutationRequestSchema,
    AdminSentenceLibraryMutationResponseSchema,
    AdminSentenceLibraryListResponseSchema,
    AdminSentenceLibraryDetailSchema,
    AdminUserIdParamsSchema,
    AdminUserResponseSchema,
    AdminUsersQuerySchema,
    AdminUsersResponseSchema,
    AdminUserStatusMutationRequestSchema,
    AdminUserStatusMutationResponseSchema,
    AuthenticationSuccessResponseSchema,
    LogoutRequestSchema,
    LogoutResponseSchema,
    PasskeyAuthenticationOptionsRequestSchema,
    PasskeyAuthenticationOptionsResponseSchema,
    PasskeyAuthenticationVerifyRequestSchema,
    PasswordLoginRequestSchema,
    PasswordLoginResponseSchema,
    RefreshRequestSchema,
} from '@languon/contracts';
import { z } from 'zod';

import type { AuthenticationHttpOperations } from '../../../authentication/interface/http/authentication-http-operations';
import { authHttpBodyLimit } from '../../../authentication/interface/http/auth-http-body-limit';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { InvalidRequestOriginError } from '../../../../interface/http/auth-http-policy';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import type { PasskeyHttpOperations } from '../../../authentication/interface/http/passkey-http-operations';
import { AdminUserNotFoundError } from '../../application/administration-errors';
import type { AdministrationHttpOperations } from './administration-http-operations';
import type { AdminAiCatalogQueries } from '../../application/ports/admin-ai-catalog';
import { AdministrationHttpError } from './administration-http-error';
import { mapAdministrationHttpError } from './administration-http-error-mapping';

const errorResponse = {
    content: { 'application/json': { schema: AdminErrorResponseSchema } },
    description: 'Administration request failed.',
} as const;
const errors = {
    400: errorResponse,
    401: errorResponse,
    403: errorResponse,
    404: errorResponse,
    409: errorResponse,
    413: errorResponse,
    429: errorResponse,
    500: errorResponse,
    503: errorResponse,
} as const;
const bearerSecurity = [{ bearerAuth: [] as string[] }];

export interface AdminProbeHttpOperations {
    list(): ReturnType<TextAiProbeService['list']>;
    run(
        principal: AdminMutationPrincipal,
        request: Parameters<TextAiProbeService['run']>[1],
        signal: AbortSignal,
    ): ReturnType<TextAiProbeService['run']>;
    recover(
        principal: AdminMutationPrincipal,
        probeId: string,
        request: Parameters<TextAiProbeService['recover']>[2],
    ): ReturnType<TextAiProbeService['recover']>;
}

export interface AdministrationRouteDependencies {
    administration: AdministrationHttpOperations;
    aiCatalog: AdminAiCatalogQueries;
    textAiProbes?: AdminProbeHttpOperations;
    authentication: AuthenticationHttpOperations;
    passkeys: PasskeyHttpOperations;
    policy: AuthHttpPolicy;
}

export function createAdministrationRoutes(
    dependencies: AdministrationRouteDependencies,
): OpenAPIHono {
    const app = createModuleApp((context) =>
        context.json(
            new AdministrationHttpError(
                'invalid_request',
                'The request is invalid.',
                400,
            ).response(correlationId(context.req.header('X-Correlation-ID'))),
            400,
        ),
    );

    app.openAPIRegistry.registerComponent('securitySchemes', 'AdminJWT', {
        bearerFormat: 'JWT',
        scheme: 'bearer',
        type: 'http',
    });

    app.use('/admin/*', authHttpBodyLimit);
    app.use('/admin/*', async (context, next) => {
        for (const [name, value] of Object.entries(
            dependencies.policy.securityHeaders(),
        )) {
            context.header(name, value);
        }

        const origin = context.req.header('Origin');
        if (origin) {
            dependencies.policy.assertCookieRequestOrigin(origin);
            context.header('Access-Control-Allow-Origin', origin);
            context.header('Access-Control-Allow-Credentials', 'true');
            context.header('Vary', 'Origin');
        }

        await next();
    });

    app.onError((error, context) => {
        const mapped = mapAdministrationHttpError(error);
        if (mapped.status === 401 && context.req.path.includes('/auth/')) {
            context.header(
                'Set-Cookie',
                dependencies.policy.clearRefreshCookie(),
            );
        }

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

    const assertOrigin = (origin: string | undefined) => {
        if (!origin) {
            throw new InvalidRequestOriginError();
        }

        dependencies.policy.assertCookieRequestOrigin(origin);
    };
    const metadata = (context: Parameters<typeof requestMetadata>[0]) =>
        requestMetadata(context, dependencies.policy);
    const bearer = (value: string | undefined) =>
        dependencies.policy.parseBearerAuthorization(value ?? null);

    app.options('/admin/*', (context) => {
        const origin = context.req.header('Origin');
        assertOrigin(origin);
        context.header('Access-Control-Allow-Origin', origin!);
        context.header('Access-Control-Allow-Credentials', 'true');
        context.header(
            'Access-Control-Allow-Headers',
            'Authorization, Content-Type, X-Correlation-ID, X-Languon-Admin-Authorization',
        );

        context.header('Access-Control-Allow-Methods', 'GET, POST, PATCH');
        context.header('Vary', 'Origin');

        return context.body(null, 204);
    });

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/auth/login/password',
            request: { body: requestBody(PasswordLoginRequestSchema) },
            responses: {
                200: jsonResponse(PasswordLoginResponseSchema, 'Signed in.'),
                ...errors,
            },
            tags: ['Admin authentication'],
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));
            const requestMetadata = metadata(context);
            const result = await dependencies.authentication.loginWithPassword(
                context.req.valid('json'),
                requestMetadata,
            );

            if (
                result.refreshCredential &&
                result.response.status === 'authenticated'
            ) {
                try {
                    await dependencies.administration.assertActiveMembership(
                        result.response.user.id,
                        requestMetadata.correlationId,
                    );
                } catch (error) {
                    await dependencies.authentication.logout(
                        result.refreshCredential,
                        requestMetadata,
                    );

                    throw error;
                }

                context.header(
                    'Set-Cookie',
                    dependencies.policy.createRefreshCookie(
                        result.refreshCredential,
                        result.response.session.expiresAt,
                    ),
                );
            }

            return context.json(result.response, 200);
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/auth/passkeys/authentication/options',
            request: {
                body: requestBody(PasskeyAuthenticationOptionsRequestSchema),
            },
            responses: {
                200: jsonResponse(
                    PasskeyAuthenticationOptionsResponseSchema,
                    'Passkey authentication options.',
                ),
                ...errors,
            },
            tags: ['Admin authentication'],
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));

            return context.json(
                await dependencies.passkeys.authenticationOptions(
                    metadata(context),
                ),
                200,
            );
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/auth/passkeys/authentication/verify',
            request: {
                body: requestBody(PasskeyAuthenticationVerifyRequestSchema),
            },
            responses: {
                200: jsonResponse(
                    AuthenticationSuccessResponseSchema,
                    'Signed in.',
                ),
                ...errors,
            },
            tags: ['Admin authentication'],
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));
            const requestMetadata = metadata(context);
            const result = await dependencies.passkeys.verifyAuthentication(
                context.req.valid('json'),
                requestMetadata,
            );

            try {
                await dependencies.administration.assertActiveMembership(
                    result.response.user.id,
                    requestMetadata.correlationId,
                );
            } catch (error) {
                await dependencies.authentication.logout(
                    result.refreshCredential,
                    requestMetadata,
                );

                throw error;
            }

            context.header(
                'Set-Cookie',
                dependencies.policy.createRefreshCookie(
                    result.refreshCredential,
                    result.response.session.expiresAt,
                ),
            );

            return context.json(result.response, 200);
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/auth/refresh',
            request: { body: requestBody(RefreshRequestSchema) },
            responses: {
                200: jsonResponse(
                    AuthenticationSuccessResponseSchema,
                    'Refreshed.',
                ),
                ...errors,
            },
            tags: ['Admin authentication'],
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));
            const requestMetadata = metadata(context);
            const result = await dependencies.authentication.refresh(
                requireRefreshCookie(
                    context.req.header('Cookie'),
                    dependencies.policy.refreshCookieName(),
                ),
                requestMetadata,
            );

            try {
                await dependencies.administration.assertActiveMembership(
                    result.response.user.id,
                    requestMetadata.correlationId,
                );
            } catch (error) {
                await dependencies.authentication.logout(
                    result.refreshCredential,
                    requestMetadata,
                );

                throw error;
            }

            context.header(
                'Set-Cookie',
                dependencies.policy.createRefreshCookie(
                    result.refreshCredential,
                    result.response.session.expiresAt,
                ),
            );

            return context.json(result.response, 200);
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/auth/logout',
            request: { body: requestBody(LogoutRequestSchema) },
            responses: {
                200: jsonResponse(LogoutResponseSchema, 'Signed out.'),
                ...errors,
            },
            tags: ['Admin authentication'],
        }),
        async (context) => {
            assertOrigin(context.req.header('Origin'));
            const response = await dependencies.authentication.logout(
                getCookie(
                    context.req.header('Cookie'),
                    dependencies.policy.refreshCookieName(),
                ),
                metadata(context),
            );

            context.header(
                'Set-Cookie',
                dependencies.policy.clearRefreshCookie(),
            );

            return context.json(response, 200);
        },
    );

    registerResourceRoutes(app, dependencies, bearer);
    registerAdminTextAiProbeRoutes(app, dependencies);
    registerAdminAiCatalogRoutes(app, dependencies);

    return app;
}

function registerResourceRoutes(
    app: OpenAPIHono,
    dependencies: AdministrationRouteDependencies,
    bearer: (value: string | undefined) => string,
) {
    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/users/{userId}/sentence-dictionaries',
            security: bearerSecurity,
            tags: ['Administration'],
            request: {
                params: AdminUserIdParamsSchema,
                query: AdminSentenceDictionaryQuerySchema,
            },
            responses: {
                200: jsonResponse(
                    AdminSentenceDictionaryResponseSchema,
                    'Saved sentence dictionary discovery',
                ),
                ...errors,
            },
        }),
        async (context) => {
            return context.json(
                await dependencies.administration.sentenceDictionaries(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('param').userId,
                    context.req.valid('query'),
                    correlationId(context.req.header('X-Correlation-ID')),
                ),
                200,
            );
        },
    );

    const libraryParams = z.object({
        userId: z.uuid(),
        dictionaryId: z.uuid(),
    });
    const libraryPath =
        '/admin/users/{userId}/dictionaries/{dictionaryId}/sentences';

    app.openapi(
        createRoute({
            method: 'get',
            path: libraryPath,
            security: bearerSecurity,
            tags: ['Administration'],
            request: {
                params: libraryParams,
                query: AdminSentenceLibraryQuerySchema,
            },
            responses: {
                200: jsonResponse(
                    AdminSentenceLibraryListResponseSchema,
                    'Saved examples',
                ),
                ...errors,
            },
        }),
        async (context) => {
            const { userId, dictionaryId } = context.req.valid('param');

            return context.json(
                await dependencies.administration.sentenceLibraryList(
                    bearer(context.req.header('Authorization')),
                    userId,
                    dictionaryId,
                    context.req.valid('query'),
                    correlationId(context.req.header('X-Correlation-ID')),
                ),
                200,
            );
        },
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: `${libraryPath}/{exerciseId}`,
            security: bearerSecurity,
            tags: ['Administration'],
            request: { params: libraryParams.extend({ exerciseId: z.uuid() }) },
            responses: {
                200: jsonResponse(
                    AdminSentenceLibraryDetailSchema,
                    'Saved example details',
                ),
                ...errors,
            },
        }),
        async (context) => {
            const { userId, dictionaryId, exerciseId } =
                context.req.valid('param');

            return context.json(
                await dependencies.administration.sentenceLibraryDetail(
                    bearer(context.req.header('Authorization')),
                    userId,
                    dictionaryId,
                    exerciseId,
                    correlationId(context.req.header('X-Correlation-ID')),
                ),
                200,
            );
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: `${libraryPath}/snapshots`,
            security: bearerSecurity,
            tags: ['Administration'],
            request: {
                params: libraryParams,
                body: requestBody(AdminSentenceLibrarySnapshotRequestSchema),
            },
            responses: {
                200: jsonResponse(
                    AdminSentenceLibrarySnapshotResponseSchema,
                    'Bounded confirmation',
                ),
                ...errors,
            },
        }),
        async (context) => {
            const { userId, dictionaryId } = context.req.valid('param');

            return context.json(
                await dependencies.administration.sentenceLibrarySnapshot(
                    bearer(context.req.header('Authorization')),
                    userId,
                    dictionaryId,
                    context.req.valid('json'),
                    correlationId(context.req.header('X-Correlation-ID')),
                ),
                200,
            );
        },
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: `${libraryPath}/mutations`,
            security: bearerSecurity,
            tags: ['Administration'],
            request: {
                params: libraryParams,
                body: requestBody(AdminSentenceLibraryMutationRequestSchema),
            },
            responses: {
                200: jsonResponse(
                    AdminSentenceLibraryMutationResponseSchema,
                    'Saved example mutation',
                ),
                ...errors,
            },
        }),
        async (context) => {
            const { userId, dictionaryId } = context.req.valid('param');

            return context.json(
                await dependencies.administration.mutateSentenceLibrary(
                    bearer(context.req.header('Authorization')),
                    userId,
                    dictionaryId,
                    context.req.valid('json'),
                    correlationId(context.req.header('X-Correlation-ID')),
                ),
                200,
            );
        },
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/me',
            responses: {
                200: jsonResponse(
                    AdminMeResponseSchema,
                    'Current administrator.',
                ),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                {
                    actor: await dependencies.administration.currentActor(
                        bearer(context.req.header('Authorization')),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/dashboard',
            responses: {
                200: jsonResponse(
                    AdminDashboardResponseSchema,
                    'Administration summary.',
                ),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                await dependencies.administration.dashboard(
                    bearer(context.req.header('Authorization')),
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/ai-settings',
            responses: {
                200: jsonResponse(
                    AdminAiSettingsResponseSchema,
                    'Dictionary AI provider and model settings.',
                ),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                await dependencies.administration.aiSettings(
                    bearer(context.req.header('Authorization')),
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'patch',
            path: '/admin/ai-settings',
            request: {
                body: requestBody(AdminAiSettingsMutationRequestSchema),
            },
            responses: {
                200: jsonResponse(
                    AdminAiSettingsMutationResponseSchema,
                    'Dictionary AI settings updated.',
                ),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                await dependencies.administration.updateAiSettings(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('json'),
                    correlationId(context.req.header('X-Correlation-ID')),
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/users',
            request: { query: AdminUsersQuerySchema },
            responses: {
                200: jsonResponse(AdminUsersResponseSchema, 'Users.'),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                await dependencies.administration.listUsers(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('query'),
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/users/{userId}',
            request: { params: AdminUserIdParamsSchema },
            responses: {
                200: jsonResponse(AdminUserResponseSchema, 'User detail.'),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) => {
            const user = await dependencies.administration.user(
                bearer(context.req.header('Authorization')),
                context.req.valid('param').userId,
            );

            if (!user) {
                throw new AdminUserNotFoundError();
            }

            return context.json({ user }, 200);
        },
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/users/{userId}/ai-credits',
            request: {
                params: AdminUserIdParamsSchema,
                query: AdminAiCreditsQuerySchema,
            },
            responses: {
                200: jsonResponse(
                    AdminAiCreditsResponseSchema,
                    'User AI credit account and history.',
                ),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                await dependencies.administration.aiCredits(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('param').userId,
                    context.req.valid('query'),
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'patch',
            path: '/admin/users/{userId}/ai-credits/policy',
            request: {
                params: AdminUserIdParamsSchema,
                body: requestBody(AdminAiCreditPolicyMutationRequestSchema),
            },
            responses: {
                200: jsonResponse(
                    AdminAiCreditsResponseSchema,
                    'User AI credit policy updated.',
                ),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                await dependencies.administration.updateAiCreditPolicy(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('param').userId,
                    context.req.valid('json'),
                    correlationId(context.req.header('X-Correlation-ID')),
                ),
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/users/{userId}/ai-credits/adjustments',
            request: {
                params: AdminUserIdParamsSchema,
                body: requestBody(AdminAiCreditAdjustmentRequestSchema),
            },
            responses: {
                200: jsonResponse(
                    AdminAiCreditsResponseSchema,
                    'User AI credits adjusted.',
                ),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                await dependencies.administration.adjustAiCredits(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('param').userId,
                    context.req.valid('json'),
                    correlationId(context.req.header('X-Correlation-ID')),
                ),
                200,
            ),
    );

    for (const operation of ['disable', 'restore'] as const) {
        app.openapi(
            createRoute({
                method: 'post',
                path: `/admin/users/{userId}/${operation}`,
                request: {
                    params: AdminUserIdParamsSchema,
                    body: requestBody(AdminUserStatusMutationRequestSchema),
                },
                responses: {
                    200: jsonResponse(
                        AdminUserStatusMutationResponseSchema,
                        `User ${operation}d.`,
                    ),
                    ...errors,
                },
                security: bearerSecurity,
                tags: ['Administration'],
            }),
            async (context) => {
                const input = context.req.valid('json');
                const userId = context.req.valid('param').userId;
                const token = bearer(context.req.header('Authorization'));
                const id = correlationId(
                    context.req.header('X-Correlation-ID'),
                );
                const user =
                    operation === 'disable'
                        ? await dependencies.administration.disableUser(
                              token,
                              userId,
                              input,
                              id,
                          )
                        : await dependencies.administration.restoreUser(
                              token,
                              userId,
                              input,
                              id,
                          );

                return context.json({ user }, 200);
            },
        );
    }

    app.openapi(
        createRoute({
            method: 'post',
            path: '/admin/users/{userId}/deletion/cancel',
            request: {
                params: AdminUserIdParamsSchema,
                body: requestBody(AdminUserStatusMutationRequestSchema),
            },
            responses: {
                200: jsonResponse(
                    AdminUserStatusMutationResponseSchema,
                    'Scheduled account deletion cancelled.',
                ),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                {
                    user: await dependencies.administration.cancelUserDeletion(
                        bearer(context.req.header('Authorization')),
                        context.req.valid('param').userId,
                        context.req.valid('json'),
                        correlationId(context.req.header('X-Correlation-ID')),
                    ),
                },
                200,
            ),
    );

    app.openapi(
        createRoute({
            method: 'get',
            path: '/admin/audit-events',
            request: { query: AdminAuditEventsQuerySchema },
            responses: {
                200: jsonResponse(
                    AdminAuditEventsResponseSchema,
                    'Administrative audit events.',
                ),
                ...errors,
            },
            security: bearerSecurity,
            tags: ['Administration'],
        }),
        async (context) =>
            context.json(
                await dependencies.administration.listAuditEvents(
                    bearer(context.req.header('Authorization')),
                    context.req.valid('query'),
                ),
                200,
            ),
    );
}

function requestBody(schema: z.ZodType) {
    return { content: { 'application/json': { schema } }, required: true };
}

function jsonResponse(schema: z.ZodType, description: string) {
    return { content: { 'application/json': { schema } }, description };
}

function getCookie(header: string | undefined, name: string): string | null {
    for (const pair of header?.split(';') ?? []) {
        const separator = pair.indexOf('=');
        if (separator > 0 && pair.slice(0, separator).trim() === name) {
            return pair.slice(separator + 1).trim();
        }
    }

    return null;
}

function requireRefreshCookie(
    header: string | undefined,
    name: string,
): string {
    const value = getCookie(header, name);
    if (!value) {
        throw new AdministrationHttpError(
            'authentication_required',
            'Authentication is required.',
            401,
        );
    }

    return value;
}

function correlationId(value: string | undefined): string {
    return value && z.string().uuid().safeParse(value).success
        ? value
        : randomUUID();
}
