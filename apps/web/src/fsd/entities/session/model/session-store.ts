import type {
    AccountDeletionScheduleResponse,
    AuthenticationSuccessResponse,
    AuthSession,
    AuthUser,
} from '@languon/contracts';
import { create } from 'zustand';

export type SessionStatus = 'authenticated' | 'bootstrapping' | 'signed-out';

interface SessionState {
    cacheGeneration: number;
    accountRemovalReceipt: AccountDeletionScheduleResponse | null;
    accessToken: string | null;
    accessTokenExpiresAt: string | null;
    session: AuthSession | null;
    status: SessionStatus;
    user: AuthUser | null;
    authenticate(response: AuthenticationSuccessResponse): void;
    updateUserHandle(handle: string): void;
    beginBootstrap(): void;
    signOut(receipt?: AccountDeletionScheduleResponse): void;
}

export const useSessionStore = create<SessionState>((set) => ({
    cacheGeneration: 0,
    accountRemovalReceipt: null,
    accessToken: null,
    accessTokenExpiresAt: null,
    session: null,
    status: 'bootstrapping',
    user: null,
    authenticate: (response) =>
        set((state) => ({
            // Initial cookie discovery must not discard input on a public form.
            cacheGeneration:
                state.user?.id === response.user.id ||
                (!state.user && state.status === 'bootstrapping')
                    ? state.cacheGeneration
                    : state.cacheGeneration + 1,
            accountRemovalReceipt: null,
            accessToken: response.accessToken,
            accessTokenExpiresAt: response.accessTokenExpiresAt,
            session: response.session,
            status: 'authenticated',
            user: response.user,
        })),
    updateUserHandle: (handle) =>
        set((state) => ({
            user: state.user ? { ...state.user, handle } : null,
        })),
    beginBootstrap: () => set({ status: 'bootstrapping' }),
    signOut: (receipt) =>
        set((state) => ({
            cacheGeneration: state.user
                ? state.cacheGeneration + 1
                : state.cacheGeneration,
            accountRemovalReceipt: receipt ?? null,
            accessToken: null,
            accessTokenExpiresAt: null,
            session: null,
            status: 'signed-out',
            user: null,
        })),
}));

export function currentAccessToken(): string | null {
    return useSessionStore.getState().accessToken;
}
