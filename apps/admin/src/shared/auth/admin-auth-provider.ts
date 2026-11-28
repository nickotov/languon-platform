import { getPasskey } from '@languon/browser-auth';
import type { AuthProvider } from '@refinedev/core';

import { AdminApiError, adminApi } from '../api/admin-api';
import {
    accessTokenStore,
    AdminPrincipalChangedError,
} from './access-token-store';
import { adminRefreshCoordinator } from './admin-refresh-coordinator';

async function loadActor() {
    const { actor } = await adminApi.me();
    accessTokenStore.acceptActor(actor);
}

export const adminAuthProvider: AuthProvider = {
    login: async (params: {
        email?: string;
        password?: string;
        providerName?: 'passkey';
    }) => {
        try {
            const response = await adminRefreshCoordinator.authenticate(
                () =>
                    params.providerName === 'passkey'
                        ? passkeyLogin()
                        : adminApi.passwordLogin({
                              email: params.email ?? '',
                              password: params.password ?? '',
                          }),
                (result) =>
                    result.status === 'authenticated' ? result : undefined,
            );

            if (response.status !== 'authenticated') {
                return {
                    error: new Error('A verified account is required.'),
                    success: false,
                };
            }

            if (response.user.id !== accessTokenStore.current().ownerId) {
                throw new AdminPrincipalChangedError();
            }

            await loadActor();

            return { redirectTo: '/', success: true };
        } catch (error) {
            return {
                error: normalizeError(error),
                success: false,
            };
        }
    },
    logout: async () => {
        const { revision } = accessTokenStore.current();
        try {
            await adminRefreshCoordinator.signOut(() =>
                revokeAdminSession(revision),
            );

            return { redirectTo: '/login', success: true };
        } catch (error) {
            return { error: normalizeError(error), success: false };
        }
    },
    check: async () => {
        try {
            await loadActor();

            return { authenticated: true };
        } catch (error) {
            if (
                error instanceof AdminPrincipalChangedError ||
                (error instanceof AdminApiError &&
                    error.principalRevision !==
                        accessTokenStore.current().revision)
            ) {
                return { authenticated: false };
            }

            if (
                accessTokenStore.get() &&
                error instanceof AdminApiError &&
                error.status === 0
            ) {
                return { authenticated: true, error };
            }

            adminRefreshCoordinator.publishSignedOut();

            return {
                authenticated: false,
                logout: true,
                redirectTo: '/login',
            };
        }
    },
    getIdentity: async () => accessTokenStore.current().actor,
    getPermissions: async () => accessTokenStore.current().actor?.role ?? null,
    onError: async (error: unknown) => {
        if (
            error instanceof AdminApiError &&
            error.principalRevision === accessTokenStore.current().revision &&
            (error.status === 401 ||
                error.detail.code === 'admin_access_denied')
        ) {
            adminRefreshCoordinator.publishSignedOut();

            return { logout: true, redirectTo: '/login' };
        }

        return {};
    },
};

async function revokeAdminSession(revision: number) {
    // The queue may have finished signing in another owner before this turn.
    accessTokenStore.assertRevision(revision);
    try {
        await adminApi.logout();
    } catch (error) {
        // Preserve a session received while this cookie request was in flight.
        accessTokenStore.assertRevision(revision);
        adminRefreshCoordinator.publishSignedOut();

        throw error;
    }

    accessTokenStore.assertRevision(revision);
}

async function passkeyLogin() {
    const challenge = await adminApi.passkeyOptions();
    const credential = await getPasskey(challenge.options);

    return adminApi.verifyPasskey({ credential, flowId: challenge.flowId });
}

function normalizeError(error: unknown): Error {
    if (error instanceof AdminApiError) {
        return new Error(error.detail.message);
    }

    if (error instanceof Error) {
        return error;
    }

    return new Error('Authentication failed. Please try again.');
}
