import type { LearningBlockLabels, LearningBlockViewProps } from '../types';
import { namedExerciseLabels } from './named-exercise-labels';

export function exerciseStatusLabel({
    labels,
    preparedResult,
    preparedUnchecked,
    saved,
    feedback,
}: {
    labels: LearningBlockLabels;
    preparedResult: boolean | undefined;
    preparedUnchecked: boolean;
    saved: LearningBlockViewProps['learnerState'];
    feedback: string | undefined;
}) {
    let status = '';

    if (preparedResult !== undefined) {
        status = preparedResult ? labels.correct : labels.incorrect;
    }

    if (preparedUnchecked) {
        status = namedExerciseLabels(labels.locale).unchecked;
    }

    if (saved?.correct !== undefined) {
        status = saved.correct ? labels.correct : labels.incorrect;
    }

    return feedback ? (feedback.split(':')[0] ?? '') : status;
}
