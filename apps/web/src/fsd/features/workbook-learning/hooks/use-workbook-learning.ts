import { withRecordedEvent } from '../lib/with-recorded-event';
import { contentLocale } from '@/fsd/shared/i18n';
import { useCapabilityScope } from '@/fsd/shared/api/use-capability-scope';
import { knowledgeKeys } from '@/fsd/entities/knowledge';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { LearningBlock, WorkbookLearningState } from '@languon/contracts';
import type {
    LearningAnswer,
    LearningBlockViewProps,
    LearningInteraction,
} from '@/fsd/entities/learning-blocks';
import { useExerciseEvaluation } from './use-exercise-evaluation';
import { learningApi } from '../api/learning-api';
import { attemptAnswer } from '../lib/attempt-answer';
import { learningLabels } from '../lib/labels';
import { useNoteAudio } from './use-note-audio';
import { privateExerciseView } from '../lib/private-exercise-view';
import { exerciseSource } from '@/fsd/entities/learning-blocks';

import type { WorkbookLearningOptions } from '../types';
import { useWorkbookWrites } from './use-workbook-writes';

/** Mount keyed by actor/note/access. Server owns revisions, evaluation and identity. */
export function useWorkbookLearning({
    noteId,
    noteVersion,
    body,
    actorId,
    locale,
    studiedLanguage,
    requestWithSession,
    access,
}: WorkbookLearningOptions) {
    const labels = learningLabels(locale);
    const exerciseLabels = learningLabels(
        contentLocale(studiedLanguage, locale),
    );
    const queryClient = useQueryClient();
    const [localError, setLocalError] = useState(false);
    const capabilityScope = useCapabilityScope(access?.key);
    const queryKey = knowledgeKeys.workbookLearning(
        actorId,
        noteId,
        access?.kind,
        access?.locator,
        capabilityScope,
        noteVersion,
    );
    const query = useQuery({
        queryKey,
        queryFn: ({ signal }) =>
            requestWithSession((token) =>
                learningApi.state(token, noteId, access, signal),
            ),
        enabled: Boolean(actorId),
        retry: false,
        gcTime: 0,
        staleTime: 0,
    });
    const evaluation = useExerciseEvaluation({
        noteId,
        locale,
        requestWithSession,
        access,
        onCompleted: query.refetch,
    });
    const audioUrls = useNoteAudio({
        noteId,
        body,
        access,
        requestWithSession,
        actorId,
        unavailable: Boolean(actorId && query.isError),
    });
    const state = query.data;
    const versionMatches = state?.noteVersion === noteVersion;
    const ready = Boolean(actorId && state && versionMatches && !query.isError);
    const writes = useWorkbookWrites({
        actorId,
        noteId,
        noteVersion,
        access,
        requestWithSession,
        refresh: query.refetch,
        ready,
        evaluationActive: evaluation.isActive,
        clearEvaluation: evaluation.clear,
    });

    function reload() {
        setLocalError(false);
        void query.refetch();
    }

    function complete() {
        if (!ready || !state || writes.busy) {
            return;
        }

        const input = {
            id: crypto.randomUUID(),
            noteVersion: state.noteVersion,
            completed: state.completion === null,
        };

        void writes.run({
            id: input.id,
            execute: () =>
                requestWithSession((token) =>
                    learningApi.completion(token, noteId, input, access),
                ),
        });
    }

    function options(
        block: LearningBlock,
    ): Omit<Partial<LearningBlockViewProps>, 'block' | 'labels'> {
        const source = exerciseSource(block, body);
        const revision = state?.exerciseRevisions.find(
            (item) => item.exerciseId === block.id,
        )?.revision;

        function submit(_id: string, answer: LearningAnswer) {
            if (
                !ready ||
                !state ||
                !revision ||
                block.type !== 'exercise' ||
                writes.isResetting()
            ) {
                return;
            }

            try {
                const input = {
                    id: crypto.randomUUID(),
                    noteVersion: state.noteVersion,
                    exerciseId: block.id,
                    exerciseRevision: revision,
                    answer: attemptAnswer(block, answer),
                };

                void writes.run({
                    exerciseId: block.id,
                    id: input.id,
                    execute: () =>
                        requestWithSession((token) =>
                            learningApi.attempt(token, noteId, input, access),
                        ),
                });
            } catch {
                setLocalError(true);
            }
        }

        function evaluate(_id: string, answer: LearningAnswer) {
            if (
                !ready ||
                !state ||
                !revision ||
                block.type !== 'exercise' ||
                writes.isResetting()
            ) {
                return;
            }

            try {
                void evaluation.run({
                    id: crypto.randomUUID(),
                    noteVersion: state.noteVersion,
                    exerciseId: block.id,
                    exerciseRevision: revision,
                    answer: attemptAnswer(block, answer),
                });
            } catch {
                setLocalError(true);
            }
        }

        function interaction(_id: string, event: LearningInteraction) {
            if (
                !ready ||
                !state ||
                event.kind === 'answer' ||
                event.kind === 'retry'
            ) {
                return;
            }

            const input = {
                id: crypto.randomUUID(),
                noteVersion: state.noteVersion,
                blockId: block.id,
                ...(revision ? { exerciseRevision: revision } : {}),
                kind: event.kind,
            };

            void writes.run({
                id: input.id,
                ...(revision ? { exerciseId: block.id } : {}),
                updatesLearningCache: true,
                execute: async () => {
                    const { event: recorded } = await requestWithSession(
                        (token) =>
                            learningApi.event(token, noteId, input, access),
                    );

                    queryClient.setQueryData<WorkbookLearningState>(
                        queryKey,
                        (current) => withRecordedEvent(current, recorded),
                    );
                },
            });
        }

        let evaluationUnavailableReason: string | undefined;
        if (!actorId) {
            evaluationUnavailableReason = labels.signIn;
        } else if (!ready) {
            evaluationUnavailableReason = labels.loading;
        }

        return {
            interactionsDisabled:
                Boolean(actorId && !ready) || writes.resetting,
            ...(source.transcript ? { hintTranscript: source.transcript } : {}),
            ...(source.videoSource
                ? { hintVideoSource: source.videoSource }
                : {}),
            ...(source.audioAssetId
                ? { audioUrl: audioUrls[source.audioAssetId] }
                : {}),
            ...(block.type === 'audio' && block.assetId
                ? { audioUrl: audioUrls[block.assetId] }
                : {}),
            ...(ready ? { onInteraction: interaction } : {}),
            ...(ready && block.type === 'exercise' && revision
                ? {
                      onSubmitAttempt: submit,
                      attemptPending: writes.busy,
                      onResetExercise: (operationId) =>
                          writes.reset(operationId, block.id),
                      resetDisabled:
                          writes.busy || evaluation.states[block.id]?.pending,
                  }
                : {}),
            ...(ready && block.type === 'exercise'
                ? { onEvaluate: evaluate }
                : {}),
            practiceResetVersion: writes.version(block.id),
            evaluationPending: evaluation.states[block.id]?.pending ?? false,
            evaluationUnavailableReason,
            ...(evaluation.states[block.id]?.failed
                ? { error: labels.aiError }
                : {}),
            ...privateExerciseView({
                blockId: block.id,
                revision,
                state,
                evaluated: evaluation.states[block.id]?.attempt,
                labels: exerciseLabels,
            }),
        };
    }

    return {
        labels,
        evaluationConsent: evaluation.consent,
        query,
        state,
        ready,
        signedIn: Boolean(actorId),
        stale: Boolean(state && !versionMatches),
        busy: writes.busy,
        resetAll: ready ? writes.resetAll : undefined,
        resetBusy: writes.busy || evaluation.pending,
        resetVersion: writes.version,
        hasError: writes.canRetry || localError,
        canRetry: writes.canRetry,
        options,
        complete,
        retry: writes.retry,
        reload,
    };
}
