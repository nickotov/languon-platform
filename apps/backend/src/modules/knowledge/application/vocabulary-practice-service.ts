import type {
    FlashcardAttemptRequest,
    FlashcardItemsRequest,
    FlashcardPreferencesPutRequest,
    FlashcardPrepareRequest,
    FlashcardUndoRequest,
    LearningEntriesQuery,
} from '@languon/contracts';
import type {
    VocabularyPracticeActor,
    VocabularyPracticeStore,
} from './vocabulary-practice-store';

export class VocabularyPracticeService {
    constructor(
        private readonly dependencies: {
            store: VocabularyPracticeStore;
        },
    ) {}

    async capabilities(actor: VocabularyPracticeActor) {
        await this.dependencies.store.preferences(actor);

        return { flashcardsEnabled: true };
    }

    async entries(actor: VocabularyPracticeActor, input: LearningEntriesQuery) {
        return this.dependencies.store.entries(actor, input);
    }

    async preferences(actor: VocabularyPracticeActor) {
        return this.dependencies.store.preferences(actor);
    }

    async savePreferences(
        actor: VocabularyPracticeActor,
        input: FlashcardPreferencesPutRequest,
    ) {
        return this.dependencies.store.savePreferences(actor, input);
    }

    async prepare(
        actor: VocabularyPracticeActor,
        input: FlashcardPrepareRequest,
    ) {
        return this.dependencies.store.prepare(actor, input);
    }

    async items(actor: VocabularyPracticeActor, input: FlashcardItemsRequest) {
        return this.dependencies.store.items(actor, input);
    }

    async progress(actor: VocabularyPracticeActor) {
        return this.dependencies.store.progress(actor);
    }

    async rate(actor: VocabularyPracticeActor, input: FlashcardAttemptRequest) {
        return this.dependencies.store.rate(actor, input);
    }

    async undo(
        actor: VocabularyPracticeActor,
        attemptId: string,
        input: FlashcardUndoRequest,
    ) {
        return this.dependencies.store.undo(actor, attemptId, input);
    }
}
