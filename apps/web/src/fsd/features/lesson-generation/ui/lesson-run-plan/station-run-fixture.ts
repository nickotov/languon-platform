import { GenerationRunSummarySchema } from '@languon/contracts';
export const stationRun = GenerationRunSummarySchema.parse({
    id: '11111111-1111-4111-8111-111111111111',
    conversationId: '22222222-2222-4222-8222-222222222222',
    noteId: '33333333-3333-4333-8333-333333333333',
    revision: 2,
    state: 'running',
    activeTurnId: '44444444-4444-4444-8444-444444444444',
    proposalId: null,
    tasks: [
        {
            id: 'dialogue',
            kind: 'prose',
            label: 'Asking for a train ticket',
            status: 'completed',
        },
        {
            id: 'practice',
            kind: 'exercises',
            label: 'Choosing a departure time',
            status: 'running',
        },
    ],
    completedTaskCount: 1,
    totalTaskCount: 2,
    chargedCredits: '0.250',
    createdAt: '2026-11-10T10:00:00.000Z',
    updatedAt: '2026-11-10T10:01:00.000Z',
});
