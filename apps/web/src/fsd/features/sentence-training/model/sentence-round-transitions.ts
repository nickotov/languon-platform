import type { SentenceMode } from '@languon/contracts';
import type { Configuration } from '../types';
import type { SentenceSessionState as State } from './sentence-session-state';

export function checkedAttempt(
    state: State,
    attempt: NonNullable<State['attempt']>,
    duplicate: boolean,
): Partial<State> {
    const ratings = { ...state.counts.ratings };
    const key = {
        perfect: 'perfect',
        good: 'good',
        'not-bad': 'notBad',
        'practise-again-later': 'practiseAgainLater',
    } as const;

    if (!duplicate) {
        ratings[key[attempt.feedback.rating]]++;
    }

    return {
        phase: 'exercise',
        attempt,
        acknowledgedAnswer: attempt.answer,
        busy: false,
        counts: {
            ...state.counts,
            checked: state.counts.checked + (duplicate ? 0 : 1),
            assisted:
                state.counts.assisted +
                (!duplicate && attempt.assisted ? 1 : 0),
            ratings,
        },
    };
}

export function presentedExercise(
    state: State,
    exercise: NonNullable<State['exercise']>,
    roundEntryCount: number,
    replayCount: number,
): Partial<State> {
    const seen = state.visitedExerciseIds.includes(exercise.id);
    const replayPosition = state.roundItems.length + 1;
    const roundComplete = state.replaying
        ? replayPosition >= replayCount
        : state.roundEligibleCount !== null &&
          roundEntryCount >= state.roundEligibleCount;

    return {
        phase: 'exercise',
        exercise,
        draft: '',
        submittedAnswer: null,
        acknowledgedAnswer: null,
        revealedHintIds: [],
        attempt: null,
        reference: null,
        comparison: null,
        replayPosition: state.replaying ? replayPosition : null,
        roundItems: seen
            ? state.roundItems
            : [
                  ...state.roundItems,
                  {
                      exercise,
                      answer: '',
                      attempt: null,
                      reference: null,
                      comparison: null,
                      revealedHintIds: [],
                      skipped: false,
                      outcome: 'pending',
                  },
              ],
        referenceLoading: false,
        referenceError: null,
        error: null,
        busy: false,
        uncertain: false,
        canRetry: false,
        visitedExerciseIds: seen
            ? state.visitedExerciseIds
            : [...state.visitedExerciseIds, exercise.id],
        roundEntryCount,
        roundComplete,
        counts: {
            ...state.counts,
            presented: state.counts.presented + (seen ? 0 : 1),
        },
    };
}

export function frozenConfiguration(
    state: State,
    mode: SentenceMode,
): Configuration | null {
    if (!state.configuration || !state.roundItems.length) {
        return null;
    }

    const entryIds = [
        ...new Set(
            state.roundItems.flatMap((item) =>
                item.exercise.segments.flatMap((segment) =>
                    segment.target ? [segment.target.entryId] : [],
                ),
            ),
        ),
    ];

    if (!entryIds.length) {
        return null;
    }

    return {
        ...state.configuration,
        mode,
        scope: { type: 'manual', entryIds },
    };
}

export function skippedExercise(state: State): Partial<State> | null {
    const id = state.exercise?.id;
    const item = state.roundItems.find((entry) => entry.exercise.id === id);

    if (!item || item.skipped) {
        return null;
    }

    return {
        roundItems: state.roundItems.map((entry) =>
            entry.exercise.id === id
                ? { ...entry, skipped: true, outcome: 'skipped' }
                : entry,
        ),
        counts: {
            ...state.counts,
            skipped: state.counts.skipped + 1,
        },
    };
}
