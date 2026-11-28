export type { LearningAccess } from './application/ports/learning-store';
export type { SentenceLibraryStore } from './application/ports/sentence-library-store';
export type { SentenceContext } from './application/ports/sentence-practice-store';
export type {
    SentenceCandidate,
    SentenceCheckInput,
    SentenceEntry,
    SentenceGeneratedContent,
    SentenceGenerationInput,
} from './domain/sentence-types';
export {
    SentenceCapacityUnavailableError,
    SentenceConflictError,
    SentenceCreditsExhaustedError,
    SentenceModelUnavailableError,
    SentenceUnavailableError,
} from './domain/sentence-errors';
export {
    LearningConflictError,
    LearningEntryUnavailableError,
    LearningInvalidRequestError,
    LearningUnavailableError,
} from './domain/errors';
export { sentenceLanguageMatches } from './domain/sentence-language';
export { sentenceGraphemeBoundaries } from './domain/sentence-content';
export {
    canUndoFlashcardAttempt,
    sameFlashcardAttempt,
} from './domain/flashcard-attempt-policy';
