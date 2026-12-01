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

export function partialVocabularyProgress(run: GenerationRunSummary) {
    const total = pausedVocabularyCount(run);
    const ready = run.tasks[0]?.completedUnitCount;
    if (total && ready && ready < total) {
        return { total, ready, remaining: total - ready };
    }
}

export function lessonRunTitle(
    run: GenerationRunSummary,
    copy: ReturnType<typeof lessonRunCopy>,
) {
    if (run.state === 'completed') {
        return copy.complete;
    }

    const count = pausedVocabularyCount(run);
    if (count !== undefined && run.pauseReason === 'stopped') {
        return copy.stoppedVocabulary(count);
    }

    if (count !== undefined && run.pauseReason === 'technical-failure') {
        return partialVocabularyProgress(run)
            ? copy.partialVocabulary
            : copy.failedVocabulary(count);
    }

    return run.failure?.recoveryExhausted ? copy.planChangeNeeded : copy.title;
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

    const partial = partialVocabularyProgress(run);
    if (run.canRetryRemainingTranslation && partial) {
        return copy.finishEntries(partial.remaining);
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
