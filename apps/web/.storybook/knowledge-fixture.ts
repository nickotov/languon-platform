import type { KnowledgeNote } from '@languon/contracts';
import { storyId } from './session-fixture';

export const stationNote = {
    id: storyId,
    title: 'At the station',
    summary: 'Asking for a ticket in French',
    studiedLanguage: 'fr',
    explanationLanguage: 'en',
    categories: [],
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
                            text: 'Un aller-retour pour Lyon, s’il vous plaît.',
                        },
                    ],
                },
            ],
        },
    },
    version: 3,
    createdAt: '2026-05-03T09:00:00Z',
    updatedAt: '2026-05-06T10:15:00Z',
} satisfies KnowledgeNote;

export const stationExerciseNote = {
    ...stationNote,
    body: {
        schemaVersion: 2,
        document: {
            type: 'doc',
            content: [
                ...stationNote.body.document.content,
                {
                    type: 'learningBlock',
                    attrs: {
                        block: {
                            id: '22222222-2222-4222-8222-222222222222',
                            type: 'exercise',
                            format: 'free-text',
                            question: 'Où va le voyageur ?',
                            referenceAnswer: 'À Lyon.',
                            explanation: 'Il demande un billet pour Lyon.',
                        },
                    },
                },
            ],
        },
    },
} satisfies KnowledgeNote;
