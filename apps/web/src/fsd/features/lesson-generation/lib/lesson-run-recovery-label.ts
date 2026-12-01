import type { GenerationRunSummary } from '@languon/contracts';
import type { lessonRunCopy } from './lesson-run-copy';
import { failedLessonExercise } from './failed-lesson-exercise';

export function pausedVocabularyCount(run: GenerationRunSummary) {
    const [task] = run.tasks;
    if (
        run.state === 'paused' &&
        run.tasks.length === 1 &&
        task?.kind === 'vocabulary'
    ) {
        return task.totalUnitCount;
    }
}

export function continueActionLabel(
    run: GenerationRunSummary,
    copy: ReturnType<typeof lessonRunCopy>,
    uncertain: boolean,
) {
    if (uncertain) {
        return copy.authorizeAttempt;
    }

    if (
        run.failure?.code === 'admission-blocked' &&
        run.failure.admissionReason === 'allowance-required'
    ) {
        return copy.reviewBudget;
    }

    if (
        run.pauseReason === 'technical-failure' ||
        run.pauseReason === 'interrupted'
    ) {
        const exercise = failedLessonExercise(run);

        return exercise
            ? copy.retryExercise(exercise.index)
            : copy.retryRemaining;
    }

    const count = pausedVocabularyCount(run);
    if (run.pauseReason === 'stopped' && count !== undefined) {
        return copy.resumeVocabulary(count);
    }

    return copy.continue;
}
