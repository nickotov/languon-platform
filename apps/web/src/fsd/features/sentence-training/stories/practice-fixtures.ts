import type {
    SentenceExercise,
    SentenceJob,
    SentenceProgressResponse,
    SentenceManualReview,
} from '@languon/contracts';
import { fn } from 'storybook/test';
import { initialSentenceState } from '../model/sentence-session-state';
import { compareReferenceAnswer } from '../lib/reference-comparison';
import type { Configuration, SentenceSessionController } from '../types';
const first = '10000000-0000-4000-8000-000000000001';
const second = '10000000-0000-4000-8000-000000000002';
const third = '10000000-0000-4000-8000-000000000003';
export const configuration: Configuration = {
    direction: 'source-to-target',
    mode: 'saved-first',
    scope: { type: 'all' },
    explanationLanguage: 'fr',
};
export const exercise: SentenceExercise = {
    id: first,
    dictionaryId: second,
    direction: 'source-to-target',
    sourceLanguage: 'fr',
    targetLanguage: 'en',
    sourceText: 'Bonjour',
    segments: [
        {
            id: 'segment-1',
            start: 0,
            end: 7,
            text: 'Bonjour',
            target: {
                entryId: third,
                occurrenceId: 'occurrence-1',
                hintId: 'hint-1',
            },
        },
    ],
    hints: [{ id: 'hint-1', text: 'hello' }],
    generationPolicyVersion: 1,
    createdAt: '2026-10-04T00:00:00.000Z',
};
const progress = (usedCount = 0): SentenceProgressResponse => ({
    direction: 'source-to-target',
    eligibleCount: 10,
    usedCount,
    remainingCount: 10 - usedCount,
    completedCheckCount: 0,
    manualReviewCount: 0,
    assistedCheckCount: 0,
    ratings: { perfect: 0, good: 0, notBad: 0, practiseAgainLater: 0 },
});

export const job = (patch: Partial<SentenceJob> = {}): SentenceJob => ({
    id: second,
    kind: 'sentence-check',
    state: 'queued',
    cancellationRequested: false,
    attemptCount: 0,
    createdAt: '2026-10-04T00:00:00.000Z',
    updatedAt: '2026-10-04T00:00:00.000Z',
    failureCode: null,
    result: null,
    ...patch,
});
export const review: SentenceManualReview = {
    id: third,
    exercise,
    contentState: 'current',
    sessionId: second,
    referenceTranslation: 'Hello',
    createdAt: '2026-10-04T00:00:00.000Z',
};

export const comparison = compareReferenceAnswer(
    'hello!',
    review.referenceTranslation,
    exercise.targetLanguage,
);
export const session: SentenceSessionController = {
    ...initialSentenceState(),
    phase: 'exercise',
    exercise,
    configuration,
    sessionId: second,
    roundEligibleCount: 1,
    draft: 'hello!',
    visitedExerciseIds: [exercise.id],
    roundEntryCount: 1,
    counts: { ...initialSentenceState().counts, presented: 1 },
    progress: progress(1),
    start: fn().mockResolvedValue(undefined),
    changeMode: fn().mockResolvedValue(undefined),
    restartReview: fn().mockResolvedValue(undefined),
    next: fn().mockResolvedValue(undefined),
    check: fn().mockResolvedValue(undefined),
    revealReference: fn().mockResolvedValue(undefined),
    recompare: fn().mockResolvedValue(undefined),
    skip: fn().mockResolvedValue(undefined),
    repeatExact: fn().mockResolvedValue(undefined),
    generateNew: fn().mockResolvedValue(undefined),
    retry: fn().mockResolvedValue(undefined),
    cancel: fn().mockResolvedValue(undefined),
    retryProgress: fn().mockResolvedValue(undefined),
    setDraft: fn(),
    toggleHint: fn(),
    reset: fn(),
};
export const completed: SentenceSessionController = {
    ...session,
    phase: 'completed',
    roundComplete: true,
    reference: review,
    comparison,
    counts: { ...session.counts, manuallyReviewed: 1 },
    roundItems: [
        {
            exercise,
            reference: review,
            comparison,
            answer: session.draft,
            attempt: null,
            revealedHintIds: [],
            skipped: false,
            outcome: 'manual-reviewed',
        },
    ],
};
