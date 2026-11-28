export const conversationKeys = {
    lessonPreview: (
        actorId: string,
        conversationId: string,
        runId: string,
        revision: number,
    ) => ['lesson-preview', actorId, conversationId, runId, revision] as const,
    defaults: (actorId: string | undefined | null) =>
        ['conversation-defaults', actorId] as const,
    lessonProposal: (
        actorId: string | undefined,
        conversationId: string | undefined,
        proposalId: string,
    ) => ['lesson-proposal', actorId, conversationId, proposalId] as const,
    lessonRun: (
        ...scope:
            | [actorId: string, conversationId: null | string]
            | [actorId: string, conversationId: string, runId: string]
            | [
                  actorId: string,
                  conversationId: string,
                  runId: string,
                  revision: number,
              ]
    ) => ['lesson-run', ...scope] as const,
    lessonRuns: (actorId: string, conversationId: null | string) =>
        ['lesson-runs', actorId, conversationId] as const,
    list: (actorId: string) => ['conversations', actorId] as const,
    detail: (
        ...scope: [actorId: string] | [actorId: string, id: null | string]
    ) => ['conversation', ...scope] as const,
    speechAvailability: (actorId: string | undefined, resourceKey: string) =>
        ['speech-availability', actorId, resourceKey] as const,
    preferences: (actorId: null | string) =>
        ['text-ai-preference', actorId] as const,
    catalog: (actorId: null | string) => ['text-ai-catalog', actorId] as const,
    context: (actorId: string, conversationId: string, query: string) =>
        ['conversation-context', actorId, conversationId, query] as const,
};
