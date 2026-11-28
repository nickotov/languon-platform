import type { AdminActor } from '@languon/contracts';

/** HTTP authorization binds the current owner and the exact session that authorized the request. */
export interface AdminMutationPrincipal {
    actor: { id: string };
    sessionId: string;
}

export interface AdminSessionIdentity {
    userId: string;
    sessionId: string;
}

export interface AdminPrincipal {
    actor: AdminActor;
    sessionId: string;
}
