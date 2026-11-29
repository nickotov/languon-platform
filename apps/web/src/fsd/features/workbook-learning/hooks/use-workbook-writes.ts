import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { WorkbookLearningState } from '@languon/contracts';
import { BrowserApiError } from '@languon/browser-auth';
import { ExerciseResetError } from '@/fsd/entities/learning-blocks';
import { knowledgeKeys } from '@/fsd/entities/knowledge';
import { learningApi } from '../api/learning-api';
import type { PendingWrite, WorkbookLearningOptions } from '../types';

type Options = Pick<
    WorkbookLearningOptions,
    'actorId' | 'noteId' | 'noteVersion' | 'access' | 'requestWithSession'
> & {
    ready: boolean;
    evaluationActive(exerciseId?: string): boolean;
    clearEvaluation(exerciseId?: string): void;
    refresh(): Promise<unknown>;
};

export function useWorkbookWrites({
    actorId,
    noteId,
    noteVersion,
    access,
    requestWithSession,
    ready,
    evaluationActive,
    clearEvaluation,
    refresh,
}: Options) {
    const client = useQueryClient();
    const active = useRef(0);
    const resetLock = useRef(false);
    const [busy, setBusy] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [failed, setFailed] = useState<PendingWrite[]>([]);
    const [documentVersion, setDocumentVersion] = useState(0);
    const [exerciseVersions, setExerciseVersions] = useState<
        Record<string, number>
    >({});
    const progress = { queryKey: knowledgeKeys.workbookProgress(actorId) };

    async function run(write: PendingWrite) {
        if (resetLock.current) {
            return;
        }

        active.current++;
        setBusy(true);
        try {
            await write.execute();
            setFailed((writes) =>
                writes.filter((item) => item.id !== write.id),
            );

            if (!write.updatesLearningCache) {
                await refresh();
            }

            await client.invalidateQueries(progress);
        } catch {
            setFailed((writes) =>
                writes.some((item) => item.id === write.id)
                    ? writes
                    : [...writes, write],
            );
        } finally {
            active.current--;
            setBusy(active.current > 0);
        }
    }

    async function reset(id: string, exerciseId?: string) {
        if (
            !ready ||
            resetLock.current ||
            active.current > 0 ||
            evaluationActive(exerciseId)
        ) {
            throw new ExerciseResetError(ready ? 'busy' : 'stale');
        }

        resetLock.current = true;
        setResetting(true);
        try {
            const input = exerciseId
                ? { scope: 'exercise' as const, id, exerciseId, noteVersion }
                : { scope: 'document' as const, id, noteVersion };

            try {
                await requestWithSession((token) =>
                    learningApi.reset(token, noteId, input, access),
                );
            } catch (error) {
                if (error instanceof BrowserApiError && error.status === 409) {
                    if (error.detail.code === 'deletion_busy') {
                        throw new ExerciseResetError('busy');
                    }

                    if (error.detail.code === 'version_conflict') {
                        throw new ExerciseResetError('stale');
                    }
                }

                throw new ExerciseResetError('failed');
            }

            // A reset affects every cached access route and revision for this learner's note.
            const learning = {
                queryKey: knowledgeKeys.workbookLearningPrefix(actorId, noteId),
            };

            await client.cancelQueries(learning);
            client.setQueriesData<WorkbookLearningState>(
                learning,
                (state) =>
                    state && {
                        ...state,
                        attempts: state.attempts.filter(
                            (attempt) =>
                                exerciseId !== undefined &&
                                attempt.exerciseId !== exerciseId,
                        ),
                        events: state.events.filter(
                            (event) =>
                                !event.exerciseRevision ||
                                (exerciseId !== undefined &&
                                    event.blockId !== exerciseId),
                        ),
                    },
            );

            clearEvaluation(exerciseId);
            setFailed((writes) =>
                writes.filter(
                    (write) =>
                        !write.exerciseId ||
                        (exerciseId !== undefined &&
                            write.exerciseId !== exerciseId),
                ),
            );

            if (exerciseId) {
                setExerciseVersions((current) => ({
                    ...current,
                    [exerciseId]: (current[exerciseId] ?? 0) + 1,
                }));
            } else {
                setDocumentVersion((current) => current + 1);
            }

            await Promise.all([
                client.invalidateQueries(learning),
                client.invalidateQueries(progress),
            ]);
        } finally {
            resetLock.current = false;
            setResetting(false);
        }
    }

    function retry() {
        if (!active.current && !resetLock.current) {
            failed.forEach((write) => void run(write));
        }
    }

    return {
        run,
        reset,
        resetAll: (operationId: string) => reset(operationId),
        retry,
        busy: busy || resetting,
        resetting,
        canRetry: failed.length > 0,
        isResetting: () => resetLock.current,
        version: (exerciseId: string) =>
            documentVersion + (exerciseVersions[exerciseId] ?? 0),
    };
}
