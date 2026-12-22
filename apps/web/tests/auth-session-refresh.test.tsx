import type { AuthenticationSuccessResponse } from '@languon/contracts';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DictionaryApiError, dictionaryKeys } from '@/fsd/entities/dictionary';
import { useSessionStore } from '@/fsd/entities/session';
import { AuthProvider, useAuth } from '@/fsd/features/auth';
import { authApi } from '@/fsd/shared/api/auth-api';

import { render } from './render';

const expiredSession = authenticationResponse('expired-access-token');
const refreshedSession = authenticationResponse('refreshed-access-token');

function authenticationResponse(
    accessToken: string,
): AuthenticationSuccessResponse {
    return {
        accessToken,
        accessTokenExpiresAt: '2026-09-28T12:15:00.000Z',
        session: {
            authenticatedAt: '2026-09-28T12:00:00.000Z',
            createdAt: '2026-09-28T12:00:00.000Z',
            expiresAt: '2026-10-12T12:00:00.000Z',
            id: '10000000-0000-4000-8000-000000000002',
            recentAuthenticationExpiresAt: '2026-09-28T12:05:00.000Z',
        },
        status: 'authenticated',
        tokenType: 'Bearer',
        user: {
            createdAt: '2026-09-28T11:00:00.000Z',
            emailVerified: true,
            handle: 'learner',
            id: '10000000-0000-4000-8000-000000000001',
            primaryEmail: 'refresh-test@example.test',
            status: 'active',
        },
    };
}

function RequestHarness({
    operation,
    onRejected,
}: {
    onRejected?: (error: unknown) => void;
    operation(accessToken: string): Promise<string>;
}) {
    const { requestWithSession } = useAuth();
    const [result, setResult] = useState('idle');

    async function runRequest() {
        try {
            setResult(await requestWithSession(operation));
        } catch (error) {
            onRejected?.(error);
            setResult('failed');
        }
    }

    return (
        <>
            <button onClick={runRequest} type='button'>
                Run protected request
            </button>
            <output>{result}</output>
        </>
    );
}

describe('web access-token refresh', () => {
    beforeEach(() => {
        useSessionStore.getState().signOut();
        vi.spyOn(authApi, 'capabilities').mockResolvedValue({
            email: { passwordRecovery: true, signUp: true, verification: true },
            passkeys: { authentication: false, registration: false },
            passwordAuthentication: true,
        });

        vi.spyOn(authApi, 'refresh').mockRejectedValue(
            new Error('bootstrap has no session'),
        );
    });

    it('refreshes and retries a dictionary request rejected as authentication required', async () => {
        const operation = vi
            .fn<(accessToken: string) => Promise<string>>()
            .mockRejectedValueOnce(
                new DictionaryApiError(403, {
                    code: 'authentication_required',
                    correlationId: 'expired-access-token',
                    message: 'Authentication is required.',
                }),
            )
            .mockResolvedValueOnce('request completed');
        const user = userEvent.setup();

        render(
            <AuthProvider>
                <RequestHarness operation={operation} />
            </AuthProvider>,
        );

        await waitFor(() => expect(authApi.refresh).toHaveBeenCalledTimes(1));
        await act(async () => {
            useSessionStore.getState().authenticate(expiredSession);
        });

        vi.mocked(authApi.refresh).mockResolvedValueOnce(refreshedSession);

        await user.click(
            screen.getByRole('button', { name: 'Run protected request' }),
        );

        await expect(
            screen.findByText('request completed'),
        ).resolves.toBeVisible();

        expect(operation).toHaveBeenNthCalledWith(1, 'expired-access-token');
        expect(operation).toHaveBeenNthCalledWith(2, 'refreshed-access-token');
        expect(authApi.refresh).toHaveBeenCalledTimes(2);
    });

    it('keeps a public draft entered while the initial cookie is being restored', async () => {
        const bootstrap =
            Promise.withResolvers<AuthenticationSuccessResponse>();

        useSessionStore.setState({ status: 'bootstrapping', user: null });
        vi.mocked(authApi.refresh).mockReturnValueOnce(bootstrap.promise);
        function RecoveryDraft() {
            const [email, setEmail] = useState('');

            return (
                <input
                    aria-label='Recovery email'
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />
            );
        }

        render(
            <AuthProvider>
                <RecoveryDraft />
            </AuthProvider>,
        );

        const user = userEvent.setup();
        await user.type(
            screen.getByLabelText('Recovery email'),
            'recovery@example.test',
        );

        await act(async () => {
            bootstrap.resolve(expiredSession);
        });

        expect(screen.getByLabelText('Recovery email')).toHaveValue(
            'recovery@example.test',
        );
    });

    it('retires fresh dictionary data and outstanding reads when the active principal changes', async () => {
        const secondOwner = {
            ...refreshedSession,
            user: {
                ...refreshedSession.user,
                id: '20000000-0000-4000-8000-000000000001',
            },
        };

        vi.mocked(authApi.refresh).mockResolvedValueOnce(expiredSession);
        const delayed = Promise.withResolvers<string>();
        const seenBySecond: Array<string | undefined> = [];
        let retired: ReturnType<typeof useQueryClient> | undefined;
        let retiredSignal: AbortSignal | undefined;
        function DictionaryProbe() {
            const owner = useSessionStore((state) => state.user?.id);
            const client = useQueryClient();
            const { acceptAuthentication } = useAuth();
            const query = useQuery({
                queryKey: dictionaryKeys.list(),
                enabled: Boolean(owner),
                staleTime: Infinity,
                queryFn: async () =>
                    owner === expiredSession.user.id
                        ? 'First private dictionary'
                        : 'Second private dictionary',
            });

            useQuery({
                queryKey: dictionaryKeys.detail('pending'),
                enabled: owner === expiredSession.user.id,
                queryFn: ({ signal }) => {
                    retiredSignal = signal;

                    return delayed.promise;
                },
            });

            if (owner === expiredSession.user.id) {
                retired = client;
            }

            if (owner === secondOwner.user.id) {
                seenBySecond.push(query.data);
            }

            return (
                <>
                    <button onClick={() => acceptAuthentication(secondOwner)}>
                        Switch account
                    </button>
                    <output>{query.data}</output>
                </>
            );
        }

        const user = userEvent.setup();
        render(
            <AuthProvider>
                <DictionaryProbe />
            </AuthProvider>,
        );

        await screen.findByText('First private dictionary');
        await user.click(
            screen.getByRole('button', { name: 'Switch account' }),
        );

        await screen.findByText('Second private dictionary');
        await act(async () => delayed.resolve('late first-owner data'));
        expect(seenBySecond).not.toContain('First private dictionary');
        expect(retiredSignal?.aborted).toBe(true);
        expect(retired?.getQueryCache().getAll()).toHaveLength(0);
    });

    it.each(['signOutHere', 'signOutEverywhere'] as const)(
        'refuses queued %s from A after a login completes as B',
        async (method) => {
            const ownerA = {
                ...expiredSession,
                accessTokenExpiresAt: new Date(
                    Date.now() + 300_000,
                ).toISOString(),
            };
            const ownerB = {
                ...ownerA,
                user: {
                    ...ownerA.user,
                    id: '20000000-0000-4000-8000-000000000001',
                },
            };

            vi.mocked(authApi.refresh).mockResolvedValueOnce(ownerA);
            const local = vi.spyOn(authApi, 'logout');
            const global = vi.spyOn(authApi, 'logoutAll');
            let actions!: ReturnType<typeof useAuth>;
            function SessionProbe() {
                actions = useAuth();

                return null;
            }

            render(
                <AuthProvider>
                    <SessionProbe />
                </AuthProvider>,
            );

            await waitFor(() =>
                expect(useSessionStore.getState().user?.id).toBe(
                    ownerA.user.id,
                ),
            );

            const login =
                Promise.withResolvers<AuthenticationSuccessResponse>();
            const arrangedLogin =
                actions.authenticate<AuthenticationSuccessResponse>(
                    () => login.promise,
                    (response) => response,
                );
            const revocation = actions[method]().catch(
                (error: unknown) => error,
            );

            await act(async () => {
                login.resolve(ownerB);
                await arrangedLogin;
            });

            await expect(revocation).resolves.toMatchObject({
                detail: { correlationId: 'client-session-changed' },
            });

            expect(local).not.toHaveBeenCalled();
            expect(global).not.toHaveBeenCalled();
            expect(useSessionStore.getState().user?.id).toBe(ownerB.user.id);
        },
    );

    it('never retries an earlier owner request after the account switches', async () => {
        let rejectRequest!: (error: unknown) => void;
        const operation = vi.fn(
            () =>
                new Promise<string>((_resolve, reject) => {
                    rejectRequest = reject;
                }),
        );
        const rejected = vi.fn();
        const user = userEvent.setup();
        render(
            <AuthProvider>
                <RequestHarness operation={operation} onRejected={rejected} />
            </AuthProvider>,
        );

        await waitFor(() => expect(authApi.refresh).toHaveBeenCalledTimes(1));
        await act(async () => {
            useSessionStore.getState().authenticate(expiredSession);
        });

        await user.click(
            screen.getByRole('button', { name: 'Run protected request' }),
        );

        await act(async () => {
            useSessionStore.getState().authenticate({
                ...refreshedSession,
                user: {
                    ...refreshedSession.user,
                    id: '20000000-0000-4000-8000-000000000001',
                },
            });

            rejectRequest(
                new DictionaryApiError(401, {
                    code: 'authentication_required',
                    correlationId: 'expired',
                    message: 'Sign in.',
                }),
            );
        });

        await waitFor(() => expect(rejected).toHaveBeenCalledOnce());
        expect(screen.getByText('idle')).toBeVisible();
        expect(operation).toHaveBeenCalledTimes(1);
        expect(authApi.refresh).toHaveBeenCalledTimes(1);
    });

    it('rejects a refresh for a different owner before retrying the operation', async () => {
        const operation = vi.fn(async () => {
            throw new DictionaryApiError(401, {
                code: 'authentication_required',
                correlationId: 'expired',
                message: 'Sign in.',
            });
        });
        const rejected = vi.fn();
        const user = userEvent.setup();
        render(
            <AuthProvider>
                <RequestHarness operation={operation} onRejected={rejected} />
            </AuthProvider>,
        );

        await waitFor(() => expect(authApi.refresh).toHaveBeenCalledTimes(1));
        await act(async () => {
            useSessionStore.getState().authenticate(expiredSession);
        });

        vi.mocked(authApi.refresh).mockResolvedValueOnce({
            ...refreshedSession,
            user: {
                ...refreshedSession.user,
                id: '20000000-0000-4000-8000-000000000001',
            },
        });

        await user.click(
            screen.getByRole('button', { name: 'Run protected request' }),
        );

        await waitFor(() => expect(rejected).toHaveBeenCalledOnce());
        expect(screen.getByText('idle')).toBeVisible();
        expect(operation).toHaveBeenCalledTimes(1);
        expect(authApi.refresh).toHaveBeenCalledTimes(2);
    });

    it('discards a completed private response after the account switches', async () => {
        let finishRequest!: (value: string) => void;
        const operation = vi.fn(
            () =>
                new Promise<string>((resolve) => {
                    finishRequest = resolve;
                }),
        );
        const rejected = vi.fn();
        const user = userEvent.setup();
        render(
            <AuthProvider>
                <RequestHarness operation={operation} onRejected={rejected} />
            </AuthProvider>,
        );

        await waitFor(() => expect(authApi.refresh).toHaveBeenCalledTimes(1));
        await act(async () => {
            useSessionStore.getState().authenticate(expiredSession);
        });

        await user.click(
            screen.getByRole('button', { name: 'Run protected request' }),
        );

        await act(async () => {
            useSessionStore.getState().authenticate({
                ...refreshedSession,
                user: {
                    ...refreshedSession.user,
                    id: '20000000-0000-4000-8000-000000000001',
                },
            });

            finishRequest('private earlier-owner response');
        });

        await waitFor(() => expect(rejected).toHaveBeenCalledOnce());
        expect(screen.getByText('idle')).toBeVisible();
        expect(
            screen.queryByText('private earlier-owner response'),
        ).not.toBeInTheDocument();

        expect(operation).toHaveBeenCalledTimes(1);
    });

    it('does not refresh a genuine forbidden dictionary response', async () => {
        const operation = vi.fn(async () => {
            throw new DictionaryApiError(403, {
                code: 'recent_authentication_required',
                correlationId: 'recent-auth-required',
                message: 'Recent authentication is required.',
            });
        });
        const rejected = vi.fn();
        const user = userEvent.setup();

        render(
            <AuthProvider>
                <RequestHarness operation={operation} onRejected={rejected} />
            </AuthProvider>,
        );

        await waitFor(() => expect(authApi.refresh).toHaveBeenCalledTimes(1));
        await act(async () => {
            useSessionStore.getState().authenticate(expiredSession);
        });

        await user.click(
            screen.getByRole('button', { name: 'Run protected request' }),
        );

        await waitFor(() => expect(rejected).toHaveBeenCalledOnce());
        expect(screen.getByText('failed')).toBeVisible();
        expect(operation).toHaveBeenCalledTimes(1);
        expect(authApi.refresh).toHaveBeenCalledTimes(1);
    });
});
