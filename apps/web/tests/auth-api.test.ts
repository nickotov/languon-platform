import { describe, expect, it, vi } from 'vitest';

import {
    authApi,
    AuthApiError,
    authErrorMessage,
    resolveApiUrl,
} from '@/fsd/shared/api/auth-api';

describe('auth API boundary', () => {
    it('uses environment-neutral same-origin routing in every environment', () => {
        expect(resolveApiUrl('production', undefined)).toBe('/api');
        expect(resolveApiUrl('development', undefined)).toBe('/api');
        expect(resolveApiUrl('production', 'https://api.example.test/')).toBe(
            'https://api.example.test',
        );
    });

    it('validates successful remote data against the shared schema', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(JSON.stringify({ email: { signUp: true } }), {
                headers: { 'content-type': 'application/json' },
                status: 200,
            }),
        );

        await expect(
            authApi.capabilities(),
        ).rejects.toMatchObject<AuthApiError>({
            detail: { code: 'service_unavailable' },
            status: 502,
        });
    });

    it('maps malformed server errors to a safe generic message', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('upstream exploded', { status: 500 }),
        );

        await expect(
            authApi.capabilities(),
        ).rejects.toMatchObject<AuthApiError>({
            detail: {
                code: 'service_unavailable',
                message:
                    'Authentication is temporarily unavailable. Please try again.',
            },
            status: 500,
        });
    });

    it('always includes credentials and never puts tokens in a URL', async () => {
        const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(
                JSON.stringify({
                    email: {
                        passwordRecovery: true,
                        signUp: true,
                        verification: true,
                    },
                    passkeys: { authentication: true, registration: true },
                    passwordAuthentication: true,
                }),
                {
                    headers: { 'content-type': 'application/json' },
                    status: 200,
                },
            ),
        );

        await authApi.capabilities();
        expect(fetchMock).toHaveBeenCalledOnce();
        const [request] = fetchMock.mock.calls[0]!;
        expect(request).toBeInstanceOf(Request);
        expect(request).toMatchObject({
            url: new URL('/api/auth/capabilities', window.location.origin).href,
            credentials: 'include',
            cache: 'no-store',
        });
    });

    it("uses the backend's canonical sign-up route", async () => {
        const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(
                JSON.stringify({
                    status: 'verification_pending',
                    verification: {
                        expiresAt: '2026-08-13T10:10:00.000Z',
                        flowId: '10000000-0000-4000-8000-000000000003',
                        resendAvailableAt: '2026-08-13T10:01:00.000Z',
                    },
                }),
                {
                    headers: { 'content-type': 'application/json' },
                    status: 202,
                },
            ),
        );

        await authApi.signUp({
            email: 'learner@example.com',
            password: 'a very secure password',
        });

        const request = fetchMock.mock.calls[0]![0] as Request;
        expect(new URL(request.url).pathname).toBe('/api/auth/sign-up');
    });

    it('renders safe retry metadata for throttled operations', () => {
        const error = new AuthApiError(429, {
            code: 'rate_limited',
            correlationId: 'request-1',
            message: 'Too many attempts.',
            retryAfterSeconds: 45,
        });

        expect(authErrorMessage(error)).toBe(
            'Too many attempts. Try again in 45 seconds.',
        );
    });

    it('preserves current-user authentication errors through the generated client', async () => {
        const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            Response.json(
                {
                    error: {
                        code: 'authentication_required',
                        message: 'Session expired.',
                        correlationId: 'stale-session',
                    },
                },
                { status: 401 },
            ),
        );

        await expect(
            authApi.currentUser('expired-token'),
        ).rejects.toMatchObject({
            status: 401,
            detail: { code: 'authentication_required' },
        });

        const request = fetchMock.mock.calls[0]![0] as Request;
        expect(new URL(request.url).pathname).toBe('/api/users/me');
        expect(request.method).toBe('GET');
        expect(request.headers.get('authorization')).toBe(
            'Bearer expired-token',
        );

        expect(request.credentials).toBe('include');
        expect(request.cache).toBe('no-store');
    });

    it('uses authenticated handle PATCH and empty deletion POST without leaking tokens in URLs', async () => {
        const fetchMock = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ handle: 'learner_42' }), {
                    headers: { 'content-type': 'application/json' },
                    status: 200,
                }),
            )
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        status: 'deletion_scheduled',
                        scheduledAt: '2026-09-15T10:00:00.000Z',
                        purgeAt: '2026-10-15T10:00:00.000Z',
                    }),
                    {
                        headers: { 'content-type': 'application/json' },
                        status: 202,
                    },
                ),
            );

        await expect(
            authApi.updateHandle({ handle: 'learner_42' }, 'aaa.bbb.ccc'),
        ).resolves.toEqual({ handle: 'learner_42' });

        await expect(
            authApi.scheduleAccountDeletion('aaa.bbb.ccc'),
        ).resolves.toMatchObject({ status: 'deletion_scheduled' });

        const update = fetchMock.mock.calls[0]![0] as Request;
        expect(new URL(update.url).pathname).toBe('/api/users/me/handle');
        expect(new URL(update.url).search).toBe('');
        expect(update.method).toBe('PATCH');
        expect(update.headers.get('authorization')).toBe('Bearer aaa.bbb.ccc');
        expect(await update.json()).toEqual({ handle: 'learner_42' });
        const deletion = fetchMock.mock.calls[1]![0] as Request;
        expect(new URL(deletion.url).pathname).toBe('/api/users/me/deletion');
        expect(new URL(deletion.url).search).toBe('');
        expect(deletion.method).toBe('POST');
        expect(deletion.headers.get('authorization')).toBe(
            'Bearer aaa.bbb.ccc',
        );

        expect(await deletion.json()).toEqual({});
    });

    it.each([
        ['refresh', () => authApi.refresh()],
        ['logout', () => authApi.logout()],
        ['logout-all', () => authApi.logoutAll('aaa.bbb.ccc')],
        [
            'passkey authentication options',
            () => authApi.passkeyAuthenticationOptions(),
        ],
        [
            'passkey registration options',
            () => authApi.passkeyRegistrationOptions('aaa.bbb.ccc'),
        ],
    ])('sends required empty JSON for %s', async (_name, operation) => {
        const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(JSON.stringify({}), {
                headers: { 'content-type': 'application/json' },
                status: 500,
            }),
        );

        await expect(operation()).rejects.toBeInstanceOf(AuthApiError);
        const request = fetchMock.mock.calls[0]![0] as Request;
        expect(request.method).toBe('POST');
        expect(request.headers.get('content-type')).toBe('application/json');
        expect(request.credentials).toBe('include');
        expect(await request.json()).toEqual({});
    });
});

it('submits generated verification and recovery requests with browser credentials', async () => {
    const flowId = '0198a941-7824-7de6-8200-e54baa45a926';
    const flow = {
        flowId,
        expiresAt: '2026-10-25T01:00:00Z',
        resendAvailableAt: '2026-10-25T00:01:00Z',
    };
    const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(
            Response.json(
                { status: 'verification_pending', verification: flow },
                { status: 202 },
            ),
        )
        .mockResolvedValueOnce(
            Response.json(
                { status: 'recovery_pending', recovery: flow },
                { status: 202 },
            ),
        )
        .mockResolvedValueOnce(Response.json({ status: 'password_reset' }))
        .mockResolvedValueOnce(
            Response.json(
                {
                    error: {
                        code: 'verification_failed',
                        message: 'Invalid code.',
                        correlationId: 'test-verification',
                    },
                },
                { status: 400 },
            ),
        );

    await expect(authApi.resendVerification({ flowId })).resolves.toMatchObject(
        {
            verification: { flowId },
        },
    );

    await expect(
        authApi.forgotPassword({ email: 'learner@example.test' }),
    ).resolves.toMatchObject({
        recovery: { flowId },
    });

    await expect(
        authApi.resetPassword({
            flowId,
            code: '1234',
            newPassword: 'new-example-password',
        }),
    ).resolves.toEqual({
        status: 'password_reset',
    });

    await expect(
        authApi.verifyEmail({ flowId, code: '1234' }),
    ).rejects.toMatchObject({
        status: 400,
        detail: { code: 'verification_failed' },
    });

    const requests = fetchMock.mock.calls.map(
        ([request]) => request as Request,
    );

    expect(requests.map((request) => new URL(request.url).pathname)).toEqual([
        '/api/auth/email-verification/resend',
        '/api/auth/password/forgot',
        '/api/auth/password/reset',
        '/api/auth/email-verification/verify',
    ]);

    for (const request of requests) {
        expect(request.method).toBe('POST');
        expect(request.credentials).toBe('include');
        expect(request.headers.get('authorization')).toBeNull();
    }

    expect(await requests[2]!.json()).toEqual({
        flowId,
        code: '1234',
        newPassword: 'new-example-password',
    });
});

it('uses generated passkey management operations with the existing bearer session', async () => {
    const id = '0198a941-7824-7de6-8200-e54baa45a926';
    const passkey = {
        id,
        name: 'Laptop',
        createdAt: '2026-10-25T01:00:00Z',
        lastUsedAt: null,
    };
    const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(Response.json({ passkeys: [passkey] }))
        .mockResolvedValueOnce(Response.json({ passkey }))
        .mockResolvedValueOnce(Response.json({ status: 'passkey_revoked' }));

    await expect(authApi.listPasskeys('token')).resolves.toEqual({
        passkeys: [passkey],
    });

    await expect(
        authApi.renamePasskey(id, { name: 'Laptop' }, 'token'),
    ).resolves.toEqual({ passkey });

    await expect(authApi.revokePasskey(id, 'token')).resolves.toEqual({
        status: 'passkey_revoked',
    });

    const requests = fetchMock.mock.calls.map(
        ([request]) => request as Request,
    );

    expect(requests.map((request) => request.method)).toEqual([
        'GET',
        'PATCH',
        'DELETE',
    ]);

    expect(requests.map((request) => new URL(request.url).pathname)).toEqual([
        '/api/auth/passkeys',
        `/api/auth/passkeys/${id}`,
        `/api/auth/passkeys/${id}`,
    ]);

    for (const request of requests) {
        expect(request.headers.get('authorization')).toBe('Bearer token');
    }

    expect(await requests[1]!.json()).toEqual({ name: 'Laptop' });
    expect(requests[2]!.body).toBeNull();
});
