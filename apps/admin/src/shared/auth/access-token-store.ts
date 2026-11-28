import type { AdminActor } from '@languon/contracts';
import { create } from 'zustand';

interface AdminSessionState {
    ownerId: string | null;
    revision: number;
    signedOut: boolean;
    accessToken: string | null;
    accessTokenExpiresAt: number | null;
    actor: AdminActor | null;
}

export const useAccessTokenStore = create<AdminSessionState>(() => ({
    ownerId: null,
    revision: 0,
    signedOut: false,
    accessToken: null,
    accessTokenExpiresAt: null,
    actor: null,
}));

export class AdminPrincipalChangedError extends Error {
    constructor() {
        super('The active administrator changed. Review the operation again.');
    }
}

export const accessTokenStore = {
    clear() {
        useAccessTokenStore.setState((state) => ({
            ownerId: null,
            signedOut: true,
            actor: null,
            accessToken: null,
            accessTokenExpiresAt: null,
            revision: state.revision + (state.signedOut ? 0 : 1),
        }));
    },
    accept(ownerId: string, accessToken: string, expiresAt: string) {
        useAccessTokenStore.setState((state) => ({
            ownerId,
            signedOut: false,
            accessToken,
            accessTokenExpiresAt: Date.parse(expiresAt) || 0,
            actor: ownerId === state.ownerId ? state.actor : null,
            revision: state.revision + (ownerId === state.ownerId ? 0 : 1),
        }));
    },
    get: () => useAccessTokenStore.getState().accessToken,
    current: () => useAccessTokenStore.getState(),
    assertRevision(revision: number) {
        if (revision !== useAccessTokenStore.getState().revision) {
            throw new AdminPrincipalChangedError();
        }
    },
    acceptActor(actor: AdminActor) {
        if (actor.id !== useAccessTokenStore.getState().ownerId) {
            throw new AdminPrincipalChangedError();
        }

        useAccessTokenStore.setState({ actor });
    },
    getUsable() {
        const state = useAccessTokenStore.getState();
        if (
            state.accessTokenExpiresAt === null ||
            state.accessTokenExpiresAt <= Date.now() + 30_000
        ) {
            return null;
        }

        return state.accessToken;
    },
};
