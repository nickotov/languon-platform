import type {
    Configuration,
    FlashcardItem,
    LearningApi,
    StartPayload,
} from '../../types';

const entries = [
    {
        entryId: '11111111-1111-4111-8111-111111111111',
        source: 'le quai',
        translation: 'the platform',
    },
    {
        entryId: '22222222-2222-4222-8222-222222222222',
        source: 'le billet',
        translation: 'the ticket',
    },
];
const configuration: Configuration = {
    front: ['source'],
    back: ['translation'],
};

function item(entry: (typeof entries)[number]): FlashcardItem {
    return {
        entryId: entry.entryId,
        learningVersion: 1,
        front: [
            {
                field: 'source',
                requestedFields: ['source'],
                text: entry.source,
                language: 'fr',
                direction: 'ltr',
                fallback: false,
            },
        ],
        back: [
            {
                field: 'translation',
                requestedFields: ['translation'],
                text: entry.translation,
                language: 'en',
                direction: 'ltr',
                fallback: false,
            },
        ],
    };
}

function preparation(entryIds: string[]) {
    return {
        entryIds,
        eligibleCount: entryIds.length,
        skippedCount: 0,
        fallbackCount: 0,
    };
}

const entryIds = entries.map((entry) => entry.entryId);
export const practicePayload: StartPayload = {
    configuration,
    shuffle: false,
    entryIds,
    prepared: preparation(entryIds),
};

/** Both the setup dialog and the anonymous session consume these same dictionary entries. */
export const practiceApi: LearningApi = {
    async capabilities() {
        return { flashcardsEnabled: true };
    },
    async getPreferences() {
        return { configuration, shuffle: false, version: 1 };
    },
    async putPreferences({ configuration, shuffle, expectedVersion }) {
        return { configuration, shuffle, version: expectedVersion + 1 };
    },
    async prepare({ scope }) {
        return preparation(scope.type === 'manual' ? scope.entryIds : entryIds);
    },
    async listEntries({ search }) {
        return {
            entries: entries.filter((entry) =>
                [entry.source, entry.translation].some((word) =>
                    word.includes(search ?? ''),
                ),
            ),
            nextCursor: null,
        };
    },
    async getItems({ entryIds: requested }) {
        return {
            items: entries
                .filter((entry) => requested.includes(entry.entryId))
                .map(item),
            unavailableEntryIds: [],
        };
    },
    async getProgress() {
        return { total: 2, known: 0, again: 0, unstudied: 2 };
    },
    async rate() {
        throw new Error('This practice story runs as a guest');
    },
    async undo() {
        throw new Error('This practice story runs as a guest');
    },
};
