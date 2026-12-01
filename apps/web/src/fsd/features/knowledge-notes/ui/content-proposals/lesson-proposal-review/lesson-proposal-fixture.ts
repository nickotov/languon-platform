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

export const politicalVocabularyProposal = KnowledgeContentProposalSchema.parse(
    {
        ...stationProposal,
        lessonParts: [
            {
                taskId: 'vocabulary',
                kind: 'vocabulary',
                startIndex: 0,
                nodeCount: 1,
                present: true,
            },
        ],
        body: {
            schemaVersion: 2,
            document: {
                type: 'doc',
                content: [
                    {
                        type: 'learningBlock',
                        attrs: {
                            block: {
                                id: '55555555-5555-4555-8555-555555555555',
                                type: 'vocabulary',
                                language: 'fr',
                                translationLanguage: 'ru',
                                title: 'Lexique politique',
                                entries: [
                                    {
                                        id: '11111111-1111-4111-8111-111111111111',
                                        term: 'Gouvernement',
                                        translation: 'Правительство',
                                        definition:
                                            'Ensemble des institutions qui dirigent un État.',
                                        example:
                                            'Le gouvernement présente son programme.',
                                        exampleTranslation:
                                            'Правительство представляет свою программу.',
                                    },
                                    {
                                        id: '22222222-2222-4222-8222-222222222222',
                                        term: 'Élection',
                                        translation: 'Выборы',
                                    },
                                    {
                                        id: '33333333-3333-4333-8333-333333333333',
                                        term: 'Parti politique',
                                        translation: 'Политическая партия',
                                    },
                                    {
                                        id: '44444444-4444-4444-8444-444444444444',
                                        term: 'Souveraineté',
                                        translation: 'Суверенитет',
                                    },
                                ],
                            },
                        },
                    },
                ],
            },
        },
    },
);
