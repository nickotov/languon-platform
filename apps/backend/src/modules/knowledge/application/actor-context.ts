/** Trusted context supplied after address and actor limits and session verification. */
export interface KnowledgeActorContext {
    actorId: string;
    signal: AbortSignal;
}
