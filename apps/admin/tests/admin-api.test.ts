import { setAdminTestToken } from './support/admin-session';
import { AdminUsersResponseSchema } from '@languon/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
    AdminApiError,
    adminApi,
    resolveAdminAccessTokenHeader,
    resolveAdminApiUrl,
} from '../src/shared/api/admin-api';
import { accessTokenStore } from '../src/shared/auth/access-token-store';
import { adminRefreshCoordinator } from '../src/shared/auth/admin-refresh-coordinator';
import { adminAuthProvider } from '../src/shared/auth/admin-auth-provider';
import { adminI18nProvider } from '../src/shared/i18n/admin-i18n-provider';

function requestUrl(input: Parameters<typeof fetch>[0]) {
    return input instanceof Request
        ? new URL(input.url).pathname + new URL(input.url).search
        : String(input);
}

afterEach(() => {
    accessTokenStore.clear();
    vi.unstubAllGlobals();
});

describe('admin API boundary', () => {
    it('clears the actor for a peer owner switch and preserves it for same-owner refresh', async () => {
        const session = authenticationResponse();
        adminRefreshCoordinator.publishAuthenticated(session);
        const actor = {
            id: session.user.id,
            primaryEmail: session.user.primaryEmail,
            role: 'owner',
        };

        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(jsonResponse({ actor })),
        );

        expect(await adminAuthProvider.check()).toMatchObject({
            authenticated: true,
        });

        const revision = accessTokenStore.current().revision;
        adminRefreshCoordinator.publishAuthenticated({
            ...session,
            accessToken: 'new.bbb.ccc',
        });

        expect(accessTokenStore.current()).toMatchObject({ actor, revision });
        const other = otherOwnerSession();
        adminRefreshCoordinator.publishAuthenticated(other);
        expect(accessTokenStore.current()).toMatchObject({
            actor: null,
            ownerId: other.user.id,
            accessToken: other.accessToken,
            revision: revision + 1,
        });

        adminRefreshCoordinator.publishSignedOut();
        expect(accessTokenStore.current()).toMatchObject({
            actor: null,
            ownerId: null,
            accessToken: null,
            revision: revision + 2,
        });
    });

    it('refreshes an expired admin session before replaying the generated actor request', async () => {
        const session = authenticationResponse();
        adminRefreshCoordinator.publishAuthenticated(session);
        const actor = {
            id: session.user.id,
            primaryEmail: session.user.primaryEmail,
            role: 'owner',
        };
        const fetcher = vi
            .fn<typeof fetch>()
            .mockResolvedValueOnce(
                jsonResponse(
                    {
                        error: {
                            code: 'authentication_required',
                            correlationId: 'expired',
                            message: 'Expired session.',
                        },
                    },
                    401,
                ),
            )
            .mockResolvedValueOnce(
                jsonResponse({
                    ...session,
                    accessToken: 'replacement.bbb.ccc',
                }),
            )
            .mockResolvedValueOnce(jsonResponse({ actor }));

        vi.stubGlobal('fetch', fetcher);

        await expect(adminApi.me()).resolves.toEqual({ actor });
        const [first, refresh, replay] = fetcher.mock.calls;
        expect(first?.[0]).toBeInstanceOf(Request);
        expect((first?.[0] as Request).headers.get('Authorization')).toBe(
            'Bearer aaa.bbb.ccc',
        );

        expect(refresh?.[0]).toBeInstanceOf(Request);
        const refreshRequest = refresh?.[0] as Request;
        expect(new URL(refreshRequest.url).pathname).toBe(
            '/api/admin/auth/refresh',
        );

        expect(refreshRequest.method).toBe('POST');
        expect(refreshRequest.credentials).toBe('include');
        expect(refreshRequest.headers.has('authorization')).toBe(false);
        expect(await refreshRequest.json()).toEqual({});
        const request = replay?.[0] as Request;
        expect(request.url).toBe(
            new URL('/api/admin/me', window.location.origin).href,
        );

        expect(request.headers.get('Authorization')).toBe(
            'Bearer replacement.bbb.ccc',
        );

        expect(request.credentials).toBe('include');
    });

    it('discards a delayed /me and leaves the replacement session usable', async () => {
        const session = authenticationResponse();
        adminRefreshCoordinator.publishAuthenticated(session);
        let finish!: (response: Response) => void;
        vi.stubGlobal(
            'fetch',
            vi.fn(
                () =>
                    new Promise<Response>((resolve) => {
                        finish = resolve;
                    }),
            ),
        );

        const check = adminAuthProvider.check();
        await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());
        adminRefreshCoordinator.publishAuthenticated(otherOwnerSession());
        finish(
            jsonResponse({
                actor: {
                    id: session.user.id,
                    primaryEmail: session.user.primaryEmail,
                    role: 'owner',
                },
            }),
        );

        expect(await check).toMatchObject({ authenticated: false });
        expect(accessTokenStore.current()).toMatchObject({
            ownerId: otherOwnerSession().user.id,
            actor: null,
        });
    });

    it.each(['switch', 'logout'])(
        'prevents a late denied mutation from retrying after peer %s',
        async (operation) => {
            adminRefreshCoordinator.publishAuthenticated(
                authenticationResponse(),
            );

            let finish!: (response: Response) => void;
            const fetchMock = vi.fn(
                () =>
                    new Promise<Response>((resolve) => {
                        finish = resolve;
                    }),
            );

            vi.stubGlobal('fetch', fetchMock);
            const save = adminApi.mutateUser(
                '0198c600-52bb-7e53-8ac3-3102668e32ab',
                'disable',
                { expectedVersion: 2, reason: 'Synthetic owner change check' },
            );

            if (operation === 'switch') {
                adminRefreshCoordinator.publishAuthenticated(
                    otherOwnerSession(),
                );
            } else {
                adminRefreshCoordinator.publishSignedOut();
            }

            await vi.waitFor(() => expect(finish).toBeTypeOf('function'));
            finish(
                jsonResponse(
                    {
                        error: {
                            code: 'authentication_required',
                            message: 'Sign in again.',
                            correlationId: 'denied',
                        },
                    },
                    401,
                ),
            );

            await expect(save).rejects.toThrow('administrator changed');
            expect(fetchMock).toHaveBeenCalledTimes(1);
        },
    );

    it('keeps the new owner signed in when an old logout waits behind a login', async () => {
        adminRefreshCoordinator.publishAuthenticated(authenticationResponse());
        let finishLogin!: () => void;
        const gate = new Promise<void>((resolve) => {
            finishLogin = resolve;
        });
        const login = adminRefreshCoordinator.authenticate(
            async () => {
                await gate;

                return otherOwnerSession();
            },
            (session) => session,
        );
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);
        const logout = adminAuthProvider.logout({});
        finishLogin();
        await login;
        await expect(logout).resolves.toMatchObject({
            success: false,
            error: {
                message: expect.stringContaining('administrator changed'),
            },
        });

        expect(fetchMock).not.toHaveBeenCalled();
        expect(accessTokenStore.current().ownerId).toBe(
            otherOwnerSession().user.id,
        );
    });

    it('prevents a mutation retry when the cookie refresh yields a different owner', async () => {
        adminRefreshCoordinator.publishAuthenticated(authenticationResponse());
        const fetchMock = vi.fn(async (url: RequestInfo | URL) =>
            requestUrl(url).endsWith('/refresh')
                ? jsonResponse(otherOwnerSession())
                : jsonResponse(
                      {
                          error: {
                              code: 'authentication_required',
                              message: 'Sign in again.',
                              correlationId: 'expired',
                          },
                      },
                      401,
                  ),
        );

        vi.stubGlobal('fetch', fetchMock);
        await expect(
            adminApi.mutateUser(
                '0198c600-52bb-7e53-8ac3-3102668e32ab',
                'disable',
                { expectedVersion: 2, reason: 'Synthetic cookie change check' },
            ),
        ).rejects.toThrow('administrator changed');

        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(accessTokenStore.current().ownerId).toBe(
            otherOwnerSession().user.id,
        );
    });

    it('retains expiry in memory and refreshes before its safety window', () => {
        setAdminTestToken(
            'valid-token',
            new Date(Date.now() + 60_000).toISOString(),
        );

        expect(accessTokenStore.getUsable()).toBe('valid-token');

        setAdminTestToken(
            'near-expiry',
            new Date(Date.now() + 10_000).toISOString(),
        );

        expect(accessTokenStore.getUsable()).toBeNull();
        expect(accessTokenStore.get()).toBe('near-expiry');

        setAdminTestToken('bad-expiry', 'invalid');
        expect(accessTokenStore.getUsable()).toBeNull();
        accessTokenStore.clear();
        expect(accessTokenStore.getUsable()).toBeNull();
    });

    it('coordinates preflight refresh for concurrent reads and audio previews', async () => {
        const fetchMock = vi.fn(
            async (input: RequestInfo | URL, _init?: RequestInit) => {
                if (requestUrl(input).endsWith('/admin/auth/refresh')) {
                    return jsonResponse(authenticationResponse());
                }

                if (requestUrl(input).endsWith('/content')) {
                    return new Response(new Uint8Array([1, 2]), {
                        headers: { 'Content-Type': 'audio/mpeg' },
                    });
                }

                return jsonResponse({
                    data: [],
                    page: 1,
                    pageSize: 25,
                    total: 0,
                });
            },
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken(
            'expired-token',
            new Date(Date.now() - 1000).toISOString(),
        );

        const [users, audio] = await Promise.all([
            adminApi.users({ page: 1, pageSize: 25 }),
            adminApi.speechRecordingContent(
                '00000000-0000-4000-8000-000000000042',
            ),
        ]);

        expect(users.data).toEqual([]);
        expect(audio.type).toBe('audio/mpeg');
        expect(
            fetchMock.mock.calls.filter(([url]) =>
                requestUrl(url).endsWith('/admin/auth/refresh'),
            ),
        ).toHaveLength(1);

        for (const [input] of fetchMock.mock.calls.slice(1)) {
            expect(input).toBeInstanceOf(Request);
            expect((input as Request).headers.get('authorization')).toBe(
                'Bearer aaa.bbb.ccc',
            );
        }
    });

    it('keeps a shared refresh alive when its first request is cancelled', async () => {
        const controller = new AbortController();
        let beginRefresh!: () => void;
        let finishRefresh!: () => void;
        const started = new Promise<void>((resolve) => {
            beginRefresh = resolve;
        });
        const pendingRefresh = new Promise<void>((resolve) => {
            finishRefresh = resolve;
        });
        const fetchMock = vi.fn(
            async (input: RequestInfo | URL, init?: RequestInit) => {
                if (requestUrl(input).endsWith('/admin/auth/refresh')) {
                    beginRefresh();
                    await Promise.race([
                        pendingRefresh,
                        new Promise<never>((_resolve, reject) => {
                            (input instanceof Request
                                ? input.signal
                                : init?.signal
                            )?.addEventListener(
                                'abort',
                                () => {
                                    reject(
                                        input instanceof Request
                                            ? input.signal.reason
                                            : init?.signal?.reason,
                                    );
                                },
                                { once: true },
                            );
                        }),
                    ]);

                    return jsonResponse(authenticationResponse());
                }

                (input instanceof Request
                    ? input.signal
                    : init?.signal
                )?.throwIfAborted();

                return jsonResponse({
                    data: [],
                    page: 1,
                    pageSize: 25,
                    total: 0,
                });
            },
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken(
            'expired-token',
            new Date(Date.now() - 1000).toISOString(),
        );

        const cancelled = adminApi.users(
            { page: 1, pageSize: 25 },
            controller.signal,
        );
        const surviving = adminApi.users({ page: 1, pageSize: 25 });
        const results = Promise.allSettled([cancelled, surviving]);
        await started;
        controller.abort(new DOMException('Request cancelled', 'AbortError'));
        finishRefresh();

        const [cancelledResult, survivingResult] = await results;
        expect(survivingResult).toMatchObject({
            status: 'fulfilled',
            value: { data: [] },
        });

        expect(cancelledResult).toMatchObject({
            status: 'rejected',
            reason: { name: 'AbortError' },
        });

        expect(accessTokenStore.get()).toBe('aaa.bbb.ccc');
        expect(
            fetchMock.mock.calls.filter(([url]) =>
                requestUrl(url).endsWith('/admin/auth/refresh'),
            ),
        ).toHaveLength(1);
    });

    it('does not treat recent-sign-in denial as access-token expiry', async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            jsonResponse(
                {
                    error: {
                        code: 'recent_authentication_required',
                        message: 'Recent authentication is required.',
                        correlationId: 'recent-auth',
                    },
                },
                403,
            ),
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken(
            'valid-token',
            new Date(Date.now() + 60_000).toISOString(),
        );

        await expect(
            adminApi.publishAccountingSettings({
                expectedVersion: 0,
                defaultMaxCreditsPerAction: '10',
                maxProviderCostUsdPerAction: '0.1',
                maxProviderCostUsdPerAccountDay: '1',
                maxProviderCostUsdPerDay: '5',
                reason: 'Configure local testing budget limits',
            }),
        ).rejects.toMatchObject({
            detail: { code: 'recent_authentication_required' },
        });

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(accessTokenStore.get()).toBe('valid-token');
    });

    it('refreshes once and resends the approved provider check after a rejected access token', async () => {
        const calls: string[] = [];
        const fetchMock = vi.fn(
            async (input: RequestInfo | URL, init?: RequestInit) => {
                if (requestUrl(input).endsWith('/admin/auth/refresh')) {
                    calls.push('refresh');

                    return jsonResponse(authenticationResponse());
                }

                const headers =
                    input instanceof Request
                        ? input.headers
                        : new Headers(init?.headers);

                calls.push(headers.get('authorization')!);
                if (headers.get('authorization') === 'Bearer expired-token') {
                    return jsonResponse(
                        {
                            error: {
                                code: 'authentication_required',
                                message: 'Expired.',
                                correlationId: 'expired-check',
                            },
                        },
                        401,
                    );
                }

                // A provider-check cooldown proves the authenticated request reached the next gate.
                return jsonResponse(
                    {
                        error: {
                            code: 'probe_cooldown',
                            message: 'Cooldown.',
                            correlationId: 'retried-check',
                        },
                    },
                    429,
                );
            },
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken('expired-token');

        await expect(
            adminApi.runTextAiProbe({
                routeId: 'deepseek/deepseek-flash',
                kind: 'quick',
                approvedMaximumCostUsd: '0.01',
            }),
        ).rejects.toMatchObject({ status: 429 });

        expect(calls).toEqual([
            'Bearer expired-token',
            'refresh',
            'Bearer aaa.bbb.ccc',
        ]);
    });

    it('refreshes an expired token before sending a sensitive accounting write once', async () => {
        const settings = {
            version: 1,
            defaultMaxCreditsPerAction: '10',
            maxProviderCostUsdPerAction: '0.1',
            maxProviderCostUsdPerAccountDay: '1',
            maxProviderCostUsdPerDay: '5',
        };
        const fetchMock = vi.fn(
            async (input: RequestInfo | URL, init?: RequestInit) => {
                if (requestUrl(input).endsWith('/admin/auth/refresh')) {
                    return jsonResponse(authenticationResponse());
                }

                const headers =
                    input instanceof Request
                        ? input.headers
                        : new Headers(init?.headers);

                if (headers.get('authorization') === 'Bearer expired-token') {
                    return jsonResponse(
                        {
                            error: {
                                code: 'authentication_required',
                                message: 'Authentication is required.',
                                correlationId: 'expired-sensitive-write',
                            },
                        },
                        401,
                    );
                }

                return jsonResponse(settings);
            },
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken(
            'expired-token',
            new Date(Date.now() - 1000).toISOString(),
        );

        await expect(
            adminApi.publishAccountingSettings({
                ...settings,
                expectedVersion: 0,
                reason: 'Configure local testing budget limits',
            }),
        ).resolves.toEqual(settings);

        expect(
            fetchMock.mock.calls.map(([url]) =>
                requestUrl(url).split('/').pop(),
            ),
        ).toEqual(['refresh', 'accounting-settings']);
    });

    it('provides English labels and interpolated values through Refine i18n', () => {
        expect(adminI18nProvider.getLocale()).toBe('en');
        expect(
            adminI18nProvider.translate('users.matching', { count: 3 }),
        ).toBe('3 matching users');

        expect(adminI18nProvider.translate('user.confirmDisable')).toBe(
            'Confirm disable',
        );
    });

    it('uses the same-origin API proxy by default and supports explicit URLs', () => {
        expect(resolveAdminApiUrl(true, undefined)).toBe('/api');
        expect(resolveAdminApiUrl(false, undefined)).toBe('/api');
        expect(resolveAdminApiUrl(false, 'http://localhost:4000/')).toBe(
            'http://localhost:4000',
        );

        expect(resolveAdminAccessTokenHeader(false)).toBe('Authorization');
        expect(resolveAdminAccessTokenHeader(true)).toBe(
            'X-Languon-Admin-Authorization',
        );
    });

    it('requires a refresh session when no memory-only token is available', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                new Response(
                    JSON.stringify({
                        error: {
                            code: 'authentication_required',
                            correlationId: 'request-1',
                            message: 'Authentication is required.',
                        },
                    }),
                    {
                        headers: { 'Content-Type': 'application/json' },
                        status: 401,
                    },
                ),
            ),
        );

        await expect(
            adminApi.users({ page: 1, pageSize: 25 }),
        ).rejects.toBeInstanceOf(AdminApiError);
    });

    it('coordinates one refresh and retries concurrent expired-token requests once', async () => {
        const fetchMock = vi.fn(
            async (input: RequestInfo | URL, init?: RequestInit) => {
                const url = requestUrl(input);
                const headers =
                    input instanceof Request
                        ? input.headers
                        : new Headers(init?.headers);

                if (url.endsWith('/admin/auth/refresh')) {
                    return jsonResponse(authenticationResponse());
                }

                if (headers.get('authorization') === 'Bearer expired-token') {
                    return jsonResponse(
                        {
                            error: {
                                code: 'authentication_required',
                                correlationId: 'expired-request',
                                message: 'Authentication is required.',
                            },
                        },
                        401,
                    );
                }

                return jsonResponse({
                    data: [],
                    page: 1,
                    pageSize: 25,
                    total: 0,
                });
            },
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken('expired-token');

        await Promise.all([
            adminApi.users({ page: 1, pageSize: 25 }),
            adminApi.users({ page: 1, pageSize: 25 }),
        ]);

        expect(
            fetchMock.mock.calls.filter(([input]) =>
                requestUrl(input).endsWith('/admin/auth/refresh'),
            ),
        ).toHaveLength(1);

        expect(accessTokenStore.get()).toBe('aaa.bbb.ccc');
    });

    it('refreshes and retries a compatibility 403 authentication-required response', async () => {
        const fetchMock = vi.fn(
            async (input: RequestInfo | URL, init?: RequestInit) => {
                const url = requestUrl(input);
                const headers =
                    input instanceof Request
                        ? input.headers
                        : new Headers(init?.headers);

                if (url.endsWith('/admin/auth/refresh')) {
                    return jsonResponse(authenticationResponse());
                }

                if (headers.get('authorization') === 'Bearer expired-token') {
                    return jsonResponse(
                        {
                            error: {
                                code: 'authentication_required',
                                correlationId: 'expired-request',
                                message: 'Authentication is required.',
                            },
                        },
                        403,
                    );
                }

                return jsonResponse({
                    data: [],
                    page: 1,
                    pageSize: 25,
                    total: 0,
                });
            },
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken('expired-token');

        await expect(
            adminApi.users({ page: 1, pageSize: 25 }),
        ).resolves.toMatchObject({ data: [] });

        expect(
            fetchMock.mock.calls.filter(([input]) =>
                requestUrl(input).endsWith('/admin/auth/refresh'),
            ),
        ).toHaveLength(1);

        expect(accessTokenStore.get()).toBe('aaa.bbb.ccc');
    });

    it('does not refresh genuine admin access-denied responses', async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            jsonResponse(
                {
                    error: {
                        code: 'admin_access_denied',
                        correlationId: 'access-denied',
                        message: 'Administrator access is required.',
                    },
                },
                403,
            ),
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken('admin-access-token');

        await expect(
            adminApi.users({ page: 1, pageSize: 25 }),
        ).rejects.toMatchObject({
            detail: { code: 'admin_access_denied' },
            status: 403,
        });

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('refreshes before retrying an expired-token admin mutation', async () => {
        const userId = '0198c600-52bb-7e53-8ac3-3102668e32ab';
        const fetchMock = vi.fn(
            async (input: RequestInfo | URL, init?: RequestInit) => {
                const url = requestUrl(input);
                const headers =
                    input instanceof Request
                        ? input.headers
                        : new Headers(init?.headers);

                if (url.endsWith('/admin/auth/refresh')) {
                    return jsonResponse(authenticationResponse());
                }

                if (headers.get('authorization') === 'Bearer expired-token') {
                    return jsonResponse(
                        {
                            error: {
                                code: 'authentication_required',
                                correlationId: 'expired-mutation',
                                message: 'Authentication is required.',
                            },
                        },
                        403,
                    );
                }

                return jsonResponse({
                    user: {
                        activeSessionCount: 0,
                        createdAt: '2026-08-19T09:00:00.000Z',
                        emailVerified: true,
                        id: userId,
                        isOwner: false,
                        passkeyCount: 0,
                        primaryEmail: 'target@example.com',
                        status: 'disabled',
                        updatedAt: '2026-08-20T09:00:00.000Z',
                        version: 4,
                    },
                });
            },
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken('expired-token');

        await expect(
            adminApi.mutateUser(userId, 'disable', {
                expectedVersion: 3,
                reason: 'Reviewed account policy violation',
            }),
        ).resolves.toMatchObject({
            user: { status: 'disabled', version: 4 },
        });

        expect(
            fetchMock.mock.calls.filter(([input]) =>
                requestUrl(input).endsWith('/admin/auth/refresh'),
            ),
        ).toHaveLength(1);
    });

    it('validates protected list responses and sends the bearer token', async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            new Response(
                JSON.stringify(
                    AdminUsersResponseSchema.parse({
                        data: [],
                        page: 2,
                        pageSize: 10,
                        total: 0,
                    }),
                ),
                { headers: { 'Content-Type': 'application/json' } },
            ),
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken('admin-access-token');

        await adminApi.users({ page: 2, pageSize: 10, status: 'disabled' });

        const request = fetchMock.mock.calls[0]?.[0] as Request;
        expect(request.url).toMatch(
            /\/admin\/users\?page=2&pageSize=10&status=disabled$/,
        );

        expect(request.credentials).toBe('include');
        expect(request.headers.get('authorization')).toBe(
            'Bearer admin-access-token',
        );
    });

    it('preserves administration conflict details for explicit UI handling', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                new Response(
                    JSON.stringify({
                        error: {
                            code: 'user_state_conflict',
                            correlationId: 'request-42',
                            message: 'The user changed since it was loaded.',
                        },
                    }),
                    {
                        headers: { 'Content-Type': 'application/json' },
                        status: 409,
                    },
                ),
            ),
        );

        setAdminTestToken('admin-access-token');

        await expect(
            adminApi.mutateUser(
                '0198c600-52bb-7e53-8ac3-3102668e32ab',
                'disable',
                {
                    expectedVersion: 3,
                    reason: 'Reviewed account policy violation',
                },
            ),
        ).rejects.toMatchObject({
            detail: { code: 'user_state_conflict' },
            status: 409,
        });
    });

    it('sends cancellation to the distinct deletion endpoint with version and reason', async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            jsonResponse({
                user: {
                    activeSessionCount: 0,
                    createdAt: '2026-08-19T09:00:00.000Z',
                    emailVerified: true,
                    id: '0198c600-52bb-7e53-8ac3-3102668e32ab',
                    isOwner: false,
                    passkeyCount: 0,
                    primaryEmail: 'target@example.com',
                    status: 'active',
                    updatedAt: '2026-08-20T09:00:00.000Z',
                    version: 4,
                },
            }),
        );

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken('admin-access-token');

        await expect(
            adminApi.mutateUser(
                '0198c600-52bb-7e53-8ac3-3102668e32ab',
                'deletion/cancel',
                {
                    expectedVersion: 3,
                    reason: 'Support confirmed account restoration',
                },
            ),
        ).resolves.toMatchObject({ user: { status: 'active', version: 4 } });

        const request = fetchMock.mock.calls[0]?.[0] as Request;
        expect(request.url).toMatch(/\/admin\/users\/[^/]+\/deletion\/cancel$/);
        expect(request.method).toBe('POST');
        expect(await request.json()).toEqual({
            expectedVersion: 3,
            reason: 'Support confirmed account restoration',
        });
    });

    it('loads and updates AI settings through the protected admin boundary', async () => {
        const settings = {
            providers: [
                {
                    credentialStatus: 'configured',
                    health: {
                        checkedAt: null,
                        message: null,
                        status: 'unverified',
                    },
                    id: 'deepseek',
                    label: 'DeepSeek',
                    models: [
                        {
                            creditPricing: {
                                inputCreditsPerMillionTokens: 1_000_000,
                                maxCreditsPerAttempt: 400_000,
                                outputCreditsPerMillionTokens: 3_000_000,
                                revision: 1,
                            },
                            id: 'deepseek-flash',
                            label: 'DeepSeek Flash',
                            available: true,
                            supportedFormats: ['card:v1'],
                            unavailableReason: null,
                        },
                    ],
                },
            ],
            settings: {
                activeProvider: 'deepseek',
                defaultModel: 'deepseek-flash',
                enabledModels: ['deepseek-flash'],
                updatedAt: null,
                version: 1,
            },
        };
        const fetchMock = vi
            .fn()
            .mockImplementation(async () => jsonResponse(settings));

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken('admin-access-token');

        await expect(adminApi.aiSettings()).resolves.toEqual(settings);
        await expect(
            adminApi.mutateAiSettings({
                activeProvider: 'deepseek',
                defaultModel: 'deepseek-flash',
                enabledModels: ['deepseek-flash'],
                expectedVersion: 1,
                reason: 'Enable verified dictionary generation',
            }),
        ).resolves.toEqual(settings);

        const request = fetchMock.mock.lastCall?.[0] as Request;
        expect(request.url).toMatch(/\/admin\/ai-settings$/);
        expect(request.method).toBe('PATCH');
        expect(await request.json()).toEqual({
            activeProvider: 'deepseek',
            defaultModel: 'deepseek-flash',
            enabledModels: ['deepseek-flash'],
            expectedVersion: 1,
            reason: 'Enable verified dictionary generation',
        });
    });

    it('loads and mutates a versioned user AI credit account', async () => {
        const response = aiCreditsResponse();
        const fetchMock = vi
            .fn()
            .mockImplementation(async () => jsonResponse(response));

        vi.stubGlobal('fetch', fetchMock);
        setAdminTestToken('admin-access-token');
        const userId = '0198c600-52bb-7e53-8ac3-3102668e32ab';

        await expect(
            adminApi.aiCredits(userId, { page: 2, pageSize: 10 }),
        ).resolves.toEqual(response);

        await adminApi.updateAiCreditPolicy(userId, {
            expectedVersion: 3,
            mode: 'unlimited',
            reason: 'Approved support exception',
            unlimitedUntil: null,
        });

        await adminApi.adjustAiCredits(userId, {
            amountCredits: -250,
            expectedVersion: 3,
            expiresAt: null,
            reason: 'Correct duplicate support grant',
        });

        expect((fetchMock.mock.calls[0]?.[0] as Request).url).toMatch(
            /\/admin\/users\/[^/]+\/ai-credits\?page=2&pageSize=10$/,
        );

        expect(fetchMock.mock.calls[1]?.[0]).toEqual(
            expect.objectContaining({ method: 'PATCH' }),
        );

        const adjustmentRequest = fetchMock.mock.calls[2]?.[0] as Request;
        expect(adjustmentRequest.method).toBe('POST');
        expect(await adjustmentRequest.json()).toEqual({
            amountCredits: -250,
            expectedVersion: 3,
            expiresAt: null,
            reason: 'Correct duplicate support grant',
        });
    });

    it('keeps an active in-memory session available during a transient network failure', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
        setAdminTestToken('aaa.bbb.ccc');

        await expect(adminAuthProvider.check()).resolves.toMatchObject({
            authenticated: true,
            error: expect.objectContaining({ status: 0 }),
        });

        expect(accessTokenStore.get()).toBe('aaa.bbb.ccc');
    });
});

function jsonResponse(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
        headers: { 'Content-Type': 'application/json' },
        status,
    });
}

function aiCreditsResponse() {
    return {
        account: {
            availableCredits: 2_000,
            configuredMode: 'limited',
            effectiveMode: 'limited',
            enforcementEnabled: true,
            lifetimeConsumedCredits: 750,
            managementVersion: 3,
            nextExpirationAt: null,
            reservedCredits: 250,
            unlimitedUntil: null,
            userId: '0198c600-52bb-7e53-8ac3-3102668e32ab',
        },
        history: [],
        page: 1,
        pageSize: 10,
        total: 0,
    };
}

function authenticationResponse() {
    return {
        accessToken: 'aaa.bbb.ccc',
        accessTokenExpiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
        session: {
            authenticatedAt: '2026-08-20T09:00:00.000Z',
            createdAt: '2026-08-20T09:00:00.000Z',
            expiresAt: '2026-08-27T09:00:00.000Z',
            id: '0198c500-0d8d-7d54-b318-5912960bfa4e',
            recentAuthenticationExpiresAt: '2026-08-20T09:05:00.000Z',
        },
        status: 'authenticated',
        tokenType: 'Bearer',
        user: {
            createdAt: '2026-08-19T09:00:00.000Z',
            emailVerified: true,
            handle: null,
            id: '0198c500-2f03-792c-a68d-d6dc0247bba7',
            primaryEmail: 'owner@example.com',
            status: 'active',
        },
    } as const;
}

function otherOwnerSession() {
    const session = authenticationResponse();

    return {
        ...session,
        accessToken: 'other.bbb.ccc',
        user: {
            ...session.user,
            id: '0198c600-52bb-7e53-8ac3-3102668e32ac',
            primaryEmail: 'other@example.test',
        },
    };
}
