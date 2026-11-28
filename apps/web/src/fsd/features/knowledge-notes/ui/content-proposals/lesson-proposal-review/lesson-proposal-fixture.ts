import { KnowledgeContentProposalSchema } from '@languon/contracts';
export const stationProposal = KnowledgeContentProposalSchema.parse({
    id: '11111111-1111-4111-8111-111111111111',
    conversationId: '22222222-2222-4222-8222-222222222222',
    noteId: '33333333-3333-4333-8333-333333333333',
    branchId: '44444444-4444-4444-8444-444444444444',
    baseBranchVersion: 2,
    isCompletedLesson: true,
    lessonParts: [
        {
            taskId: 'station-dialogue',
            kind: 'prose',
            startIndex: 0,
            nodeCount: 1,
            present: false,
        },
    ],
    body: {
        schemaVersion: 2,
        document: {
            type: 'doc',
            content: [
                {
                    type: 'paragraph',
                    content: [
                        {
                            type: 'text',
                            text: 'À quelle heure part le prochain train ?',
                        },
                    ],
                },
            ],
        },
    },
    createdAt: '2026-11-10T10:00:00.000Z',
    appliedAt: null,
    appliedBranchVersion: null,
});
