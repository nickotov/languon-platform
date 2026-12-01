import type { GenerationFailure, GenerationPlan } from '@languon/contracts';
import type { LearningContentBatch } from './learning-content-batches';
import type { GenerationUnitAttempt } from './ports/generation-run';

export const singleTranslationSchemaVersion = 'vocabulary-translation-entry-v1';

export function translationRecoveryUnits(
    batch: LearningContentBatch,
    attempts: readonly GenerationUnitAttempt[],
    prefix: number,
): LearningContentBatch[] {
    const part = batch.vocabularyPart!;
    const task = batch.brief.tasks[0]!;
    const end = part.offset + task.count!;
    if (prefix >= end) {
        return [];
    }

    // One rejected group may have already produced a partial prefix across
    // worker restarts. Keep the original grouping for all unaffected entries.
    const group = attempts.filter(
        (attempt) =>
            attempt.taskId === task.id &&
            attempt.unitOrdinal === part.offset + 1 &&
            attempt.schemaVersion !== singleTranslationSchemaVersion,
    );

    if (
        group.some((attempt) => attempt.outcome === 'started') ||
        (prefix <= part.offset &&
            !group.some((attempt) => attempt.outcome === 'rejected'))
    ) {
        return [batch];
    }

    const start = Math.max(prefix, part.offset);

    return Array.from({ length: end - start }, (_, i) => {
        const offset = start + i;

        return {
            brief: {
                tasks: [
                    {
                        ...task,
                        count: 1,
                        ...(task.words && {
                            words: task.words.slice(
                                offset - part.offset,
                                offset - part.offset + 1,
                            ),
                        }),
                    },
                ],
            },
            vocabularyPart: { ...part, offset },
            singleTranslationRecovery: true,
        };
    });
}

export function retryableTranslation(
    plan: GenerationPlan,
    failure: GenerationFailure | null | undefined,
    attempts: readonly GenerationUnitAttempt[],
) {
    const [task] = plan.tasks;
    if (
        plan.tasks.length !== 1 ||
        task?.kind !== 'vocabulary' ||
        task.vocabularyEdit !== 'translate' ||
        task.id !== failure?.taskId ||
        !['content-invalid', 'schema-invalid', 'output-limit'].includes(
            failure.code,
        )
    ) {
        return false;
    }

    const latest = attempts.at(-1);

    return (
        latest?.taskId === task.id &&
        latest.outcome === 'rejected' &&
        !attempts.some((attempt) => attempt.outcome === 'started')
    );
}

/** The run-level notice can change while the learner resolves a stale draft source.
 * Its last settled row failure still governs the next explicit continuation. */
export function exhaustedTranslationRow(
    attempts: readonly GenerationUnitAttempt[],
) {
    const last = attempts.at(-1);

    return last?.schemaVersion === singleTranslationSchemaVersion &&
        last.strategy === 'fallback' &&
        last.outcome === 'rejected' &&
        !last.retriedByRequestId
        ? last.diagnostic
        : undefined;
}

/** Keep all receipts. Start a fresh strategy allowance only for the failed row. */
export function reopenTranslationRow(
    history: GenerationUnitAttempt[],
    requestId: string,
) {
    const last = history.at(-1);

    return history.map((attempt) =>
        last &&
        attempt.taskId === last.taskId &&
        attempt.unitOrdinal === last.unitOrdinal &&
        attempt.schemaVersion === singleTranslationSchemaVersion &&
        (attempt.outcome === 'rejected' ||
            attempt.outcome === 'acknowledged' ||
            attempt.outcome === 'abandoned') &&
        !attempt.retriedByRequestId
            ? { ...attempt, retriedByRequestId: requestId }
            : attempt,
    );
}
