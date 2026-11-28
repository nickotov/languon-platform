import { conversationKeys } from '@/fsd/entities/conversation';
import { useRef, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import type {
    ConversationEditorContext,
    ConversationActionQuote,
    GenerationRunSummary,
} from '@languon/contracts';
import type { ConversationSessionRequest } from '@/fsd/entities/conversation';
import { Button, Dialog, DialogActions, InlineAlert } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import { lessonRunsApi } from '../../api/lesson-runs-api';
import type { LessonRunAction } from '../../types';
import { lessonRunCopy } from '../../lib/lesson-run-copy';
import { LessonRunCard } from '../lesson-run-card/lesson-run-card';
import { LessonRunRevision } from '../lesson-run-revision/lesson-run-revision';
import { LessonRunPreview } from '../lesson-run-preview/lesson-run-preview';
import { useLessonPreview } from '../../hooks/use-lesson-preview';
import type {
    LessonPreviewSelection,
    CompletedLessonRenderer,
    PreparedLessonRenderer,
} from '../../types';

export function LessonRun({
    run,
    result,
    actorId,
    request,
    busy,
    reconnecting,
    stopping,
    updatedRecordingQuote,
    recordingPending = false,
    actionNotice,
    continueBlocked,
    onAction,
    onAdjust,
    captureSourceContext,
    previewSelection,
    renderPreparedBody,
    renderCompletedLesson,
}: {
    run: GenerationRunSummary;
    result?: ReactNode;
    actorId: string;
    request: ConversationSessionRequest;
    busy: boolean;
    reconnecting: boolean;
    stopping: boolean;
    recordingPending?: boolean;
    updatedRecordingQuote?: ConversationActionQuote | null;
    actionNotice?: ReactNode;
    continueBlocked: boolean;
    onAction(action: LessonRunAction, confirmedQuoteId?: string): void;
    onAdjust(run: GenerationRunSummary): void;
    captureSourceContext?:
        (() => Promise<ConversationEditorContext | undefined>) | undefined;
    previewSelection?: LessonPreviewSelection | undefined;
    renderPreparedBody?: PreparedLessonRenderer | undefined;
    renderCompletedLesson?: CompletedLessonRenderer | undefined;
}) {
    const { locale } = useI18n();
    const copy = lessonRunCopy(locale);
    const [dismissedCandidate, setDismissedCandidate] = useState<string | null>(
        null,
    );
    const [discarding, setDiscarding] = useState(false);
    const [capturing, setCapturing] = useState(false);
    const [localPreviewOpen, setPreviewOpen] = useState(false);
    const previewOpen = previewSelection
        ? previewSelection.runId === run.id
        : localPreviewOpen;
    const [captureFailed, setCaptureFailed] = useState(false);
    const captureLock = useRef(false);
    const finalProposalId =
        run.state === 'completed' && renderCompletedLesson
            ? run.proposalId
            : null;
    const preview = useLessonPreview({
        run,
        actorId,
        request,
        open: previewOpen && !finalProposalId,
    });
    const detail = useQuery({
        queryKey: conversationKeys.lessonRun(
            actorId,
            run.conversationId,
            run.id,
            run.revision,
        ),
        queryFn: ({ signal }) =>
            lessonRunsApi.detail(request, run.conversationId, run.id, signal),
        enabled:
            run.state === 'paused' &&
            run.pauseReason !== 'recording-confirmation' &&
            !run.automation?.enabled,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        retry: false,
        gcTime: 0,
    });
    const candidate =
        run.state === 'paused' ? detail.data?.revisionCandidate : undefined;
    const showCandidate = candidate && candidate.id !== dismissedCandidate;
    function continueRun() {
        onAction({
            kind: 'continue',
            run,
            ...(run.uncertainTurnId
                ? { acknowledgedUncertainTurnId: run.uncertainTurnId }
                : {}),
        });
    }

    function submitRecording(quoteId?: string) {
        onAction({ kind: 'continue', run }, quoteId);
    }

    function openPreview() {
        if (previewSelection) {
            previewSelection.select(run.id);
        } else {
            setPreviewOpen(true);
        }
    }

    function closePreview() {
        if (previewSelection) {
            previewSelection.select(null);
        } else {
            setPreviewOpen(false);
        }
    }

    function retryPreview() {
        void preview.refetch();
    }

    function stop() {
        onAction({ kind: 'stop', run });
    }

    function adjust() {
        onAdjust(run);
    }

    function openDiscard() {
        setDiscarding(true);
    }

    function closeDiscard() {
        if (!busy) {
            setDiscarding(false);
        }
    }

    function discard() {
        onAction({ kind: 'discard', run });
        setDiscarding(false);
    }

    function keepSources() {
        onAction({ kind: 'resolveSource', run, choice: 'keep-snapshot' });
    }

    async function refreshSources() {
        if (busy || captureLock.current) {
            return;
        }

        captureLock.current = true;
        setCapturing(true);
        setCaptureFailed(false);
        try {
            const editorContext = await captureSourceContext?.();
            // Current chat selection references share the same captured passage.
            const sourceId = detail.data?.plan?.sources.find(
                (source) => source.reference.kind === 'selection',
            )?.id;

            onAction({
                kind: 'resolveSource',
                run,
                choice: 'refresh',
                ...(sourceId && editorContext
                    ? { sourceId, editorContext }
                    : {}),
            });
        } catch {
            setCaptureFailed(true);
        } finally {
            captureLock.current = false;
            setCapturing(false);
        }
    }

    function applyRevision() {
        if (candidate) {
            onAction({ kind: 'applyRevision', run, candidateId: candidate.id });
        }
    }

    function dismissRevision() {
        setDismissedCandidate(candidate?.id ?? null);
    }

    return (
        <>
            <LessonRunCard
                run={run}
                result={result}
                busy={busy || capturing}
                stopping={stopping}
                reconnecting={reconnecting}
                continueBlocked={continueBlocked}
                onContinue={continueRun}
                recordingQuote={
                    updatedRecordingQuote ?? run.recordingApproval?.quote
                }
                recordingPending={recordingPending}
                onRecordingDecision={submitRecording}
                onStop={stop}
                onAdjust={adjust}
                onDiscard={openDiscard}
                onKeepSources={keepSources}
                onRefreshSources={refreshSources}
                onPreview={
                    !result && (renderPreparedBody || finalProposalId)
                        ? openPreview
                        : undefined
                }
            >
                {actionNotice}
                {captureFailed && (
                    <InlineAlert tone='warning'>
                        {copy.selectionRequired}
                    </InlineAlert>
                )}
                {showCandidate && (
                    <LessonRunRevision
                        candidate={candidate}
                        run={run}
                        busy={busy || reconnecting}
                        onApply={applyRevision}
                        onDismiss={dismissRevision}
                    />
                )}
            </LessonRunCard>
            {finalProposalId &&
                previewOpen &&
                renderCompletedLesson?.(finalProposalId, closePreview)}
            {!finalProposalId && renderPreparedBody && (
                <LessonRunPreview
                    run={run}
                    preview={preview.data}
                    open={previewOpen && run.state !== 'discarded'}
                    loading={preview.isPending}
                    failed={preview.isError}
                    accessDenied={preview.accessDenied}
                    onClose={closePreview}
                    onRetry={retryPreview}
                    renderBody={renderPreparedBody}
                />
            )}
            <Dialog
                open={discarding}
                onClose={closeDiscard}
                closeLabel={copy.cancel}
                title={copy.discardTitle}
                description={copy.discardNote}
                footer={
                    <DialogActions>
                        <Button
                            variant='secondary'
                            onClick={closeDiscard}
                            disabled={busy}
                        >
                            {copy.cancel}
                        </Button>
                        <Button
                            variant='danger'
                            onClick={discard}
                            disabled={busy}
                        >
                            {copy.discard}
                        </Button>
                    </DialogActions>
                }
            />
        </>
    );
}
