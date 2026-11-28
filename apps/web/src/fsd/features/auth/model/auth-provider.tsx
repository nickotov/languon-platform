'use client';

import type {
    AccountDeletionScheduleResponse,
    AuthenticationSuccessResponse,
    AuthCapabilitiesResponse,
} from '@languon/contracts';
import {
    BrowserRefreshCoordinator,
    isAuthenticationRequiredError,
} from '@languon/browser-auth';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import { currentAccessToken, useSessionStore } from '@/fsd/entities/session';
import type { RequestWithSession } from '@/fsd/shared/api/session';
import { authApi, AuthApiError } from '@/fsd/shared/api/auth-api';
import { useI18n } from '@/fsd/shared/i18n';
import { useHistoryPositionTracking } from '@/fsd/shared/lib/navigation/history-position';

interface AuthContextValue {
    acceptAuthentication(response: AuthenticationSuccessResponse): void;
    authenticate<T>(
        action: () => Promise<T>,
        outcome: (result: T) => AuthenticationSuccessResponse | undefined,
    ): Promise<T>;
    capabilities: AuthCapabilitiesResponse | null;
    capabilitiesError: string | null;
    refreshCapabilities(): Promise<void>;
    refreshSession(): Promise<AuthenticationSuccessResponse | null>;
    requestWithSession: RequestWithSession;
    signOutEverywhere(): Promise<void>;
    signOutHere(): Promise<void>;
    clearLocalSession(receipt?: AccountDeletionScheduleResponse): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const coordinator = new BrowserRefreshCoordinator({
    namespace: 'languon-auth',
});

const REFRESH_REQUEST_TIMEOUT_MS = 10_000;

async function refreshWithDeadline(): Promise<AuthenticationSuccessResponse> {
    const controller = new AbortController();

    const timer = setTimeout(
        () => controller.abort(),
        REFRESH_REQUEST_TIMEOUT_MS,
    );

    try {
        return await authApi.refresh(controller.signal);
    } finally {
        clearTimeout(timer);
    }
}

function sessionChanged() {
    return new AuthApiError(401, {
        code: 'authentication_required',
        correlationId: 'client-session-changed',
        message: 'Your session changed.',
    });
}

async function revokeForOwner(
    owner: string | undefined,
    revoke: () => Promise<void>,
) {
    function assertPrincipal() {
        const active = useSessionStore.getState().user?.id;
        // A peer's local logout may still require revoking this owner's other sessions.
        if (active !== undefined && active !== owner) {
            throw sessionChanged();
        }
    }

    await coordinator.signOut(async () => {
        assertPrincipal();
        await revoke();
        assertPrincipal();
    });
}

function SessionQueries({ children }: { children: ReactNode }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: { retry: false, staleTime: 30_000 },
                },
            }),
    );

    useEffect(() => () => queryClient.clear(), [queryClient]);

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}

export function AuthProvider({ children }: { children: ReactNode }) {
    useHistoryPositionTracking();
    const { t } = useI18n();

    const cacheGeneration = useSessionStore((state) => state.cacheGeneration);

    const authenticate = useSessionStore((state) => state.authenticate);

    const signOut = useSessionStore((state) => state.signOut);

    const [capabilities, setCapabilities] =
        useState<AuthCapabilitiesResponse | null>(null);

    const [capabilitiesFailed, setCapabilitiesFailed] = useState(false);

    const capabilitiesError = capabilitiesFailed
        ? t('auth.capabilitiesUnavailable')
        : null;

    const bootstrapped = useRef(false);

    useEffect(
        () =>
            coordinator.subscribe((outcome) => {
                if (outcome) {
                    authenticate(outcome);
                } else {
                    signOut();
                }
            }),
        [authenticate, signOut],
    );

    const refreshSession = useCallback(
        () => coordinator.refresh(refreshWithDeadline),
        [],
    );

    const refreshCapabilities = useCallback(async () => {
        setCapabilitiesFailed(false);

        try {
            setCapabilities(await authApi.capabilities());
        } catch {
            setCapabilities(null);

            setCapabilitiesFailed(true);
        }
    }, []);

    useEffect(() => {
        if (bootstrapped.current) {
            return;
        }

        bootstrapped.current = true;

        void refreshSession();

        void refreshCapabilities();
    }, [refreshCapabilities, refreshSession]);

    const acceptAuthentication = useCallback(
        (response: AuthenticationSuccessResponse) => {
            coordinator.publishAuthenticated(response);
        },
        [],
    );

    const authenticateOperation = useCallback(
        <T,>(
            action: () => Promise<T>,
            outcome: (result: T) => AuthenticationSuccessResponse | undefined,
        ) => coordinator.authenticate(action, outcome),
        [],
    );

    const clearLocalSession = useCallback(
        (receipt?: AccountDeletionScheduleResponse) => {
            coordinator.publishSignedOut();
            if (receipt) {
                useSessionStore.getState().signOut(receipt);
            }
        },
        [],
    );

    const requestWithSession = useCallback(
        async <T,>(
            operation: (accessToken: string) => Promise<T>,
        ): Promise<T> => {
            let ownerId = useSessionStore.getState().user?.id ?? null;
            let token = currentAccessToken();

            if (!token) {
                token = (await refreshSession())?.accessToken ?? null;
            }

            ownerId ??= useSessionStore.getState().user?.id ?? null;
            function assertOwner() {
                if (
                    !ownerId ||
                    useSessionStore.getState().user?.id !== ownerId
                ) {
                    throw new AuthApiError(401, {
                        code: 'authentication_required',
                        correlationId: 'client-session-changed',
                        message: 'Your account changed. Please try again.',
                    });
                }
            }

            if (!token) {
                throw new AuthApiError(401, {
                    code: 'authentication_required',
                    correlationId: 'client-session-required',
                    message: 'Please sign in to continue.',
                });
            }

            assertOwner();
            try {
                const result = await operation(token);
                assertOwner();

                return result;
            } catch (error) {
                assertOwner();
                if (!isAuthenticationRequiredError(error)) {
                    throw error;
                }

                const refreshed = await refreshSession();

                if (!refreshed) {
                    throw error;
                }

                assertOwner();
                const result = await operation(refreshed.accessToken);
                assertOwner();

                return result;
            }
        },
        [refreshSession],
    );

    const signOutHere = useCallback(async () => {
        const owner = useSessionStore.getState().user?.id;
        await revokeForOwner(owner, async () => {
            await authApi.logout(currentAccessToken() ?? undefined);
        });
    }, []);

    const signOutEverywhere = useCallback(async () => {
        let owner = useSessionStore.getState().user?.id;
        let token = currentAccessToken();
        if (!token) {
            const refreshed = await refreshSession();
            if (owner && refreshed && refreshed.user.id !== owner) {
                throw sessionChanged();
            }

            owner ??= refreshed?.user.id;
            token = refreshed?.accessToken ?? null;
        }

        if (!token) {
            throw new AuthApiError(401, {
                code: 'authentication_required',
                correlationId: 'client-session-required',
                message: 'Please sign in to continue.',
            });
        }

        await revokeForOwner(owner, async () => {
            await authApi.logoutAll(token);
        });
    }, [refreshSession]);

    const value = useMemo<AuthContextValue>(
        () => ({
            acceptAuthentication,
            authenticate: authenticateOperation,
            clearLocalSession,
            capabilities,
            capabilitiesError,
            refreshCapabilities,
            refreshSession,
            requestWithSession,
            signOutEverywhere,
            signOutHere,
        }),
        [
            acceptAuthentication,
            authenticateOperation,
            clearLocalSession,
            capabilities,
            capabilitiesError,
            refreshCapabilities,
            refreshSession,
            requestWithSession,
            signOutEverywhere,
            signOutHere,
        ],
    );

    return (
        <AuthContext.Provider value={value}>
            <SessionQueries key={cacheGeneration}>{children}</SessionQueries>
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }

    return context;
}
