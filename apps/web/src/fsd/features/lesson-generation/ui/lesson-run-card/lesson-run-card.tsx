import { LessonRunHeading } from './ui/lesson-run-heading/lesson-run-heading';
import { BookOpen, Square, Pencil, Play } from 'lucide-react';
import type { LessonRunCardProps } from './types';
import { Badge, Button, IconButton } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import {
    continueActionLabel,
    lessonRunTitle,
    partialVocabularyProgress,
} from '../../lib/lesson-run-recovery-label';
import { LessonRunPlan } from '../lesson-run-plan/lesson-run-plan';
import { lessonRunNotice } from '../../lib/lesson-run-notice';
import { lessonRunCopy } from '../../lib/lesson-run-copy';
import styles from './lesson-run-card.module.css';
import {
    RecordingApproval,
    recordingApprovalCopy,
} from '../recording-approval/recording-approval';

export function LessonRunCard({
    run,
    busy,
    stopping,
    reconnecting,
    continueBlocked = false,
    recordingQuote,
    recordingPending = false,
    onRecordingDecision,
    onContinue,
    onStop,
    onAdjust,
    onDiscard,
    onKeepSources,
    onRefreshSources,
    onPreview,
    onInsertPrepared,
    insertingPrepared,
    preparedInserted,
    result,
    children,
}: LessonRunCardProps) {
    const { locale } = useI18n();
    const copy = lessonRunCopy(locale);
    if (run.state === 'discarded') {
        return null;
    }

    const running = run.state === 'running';
    const paused = run.state === 'paused';
    const completed = run.state === 'completed';
    const awaitingRecording =
        paused && run.pauseReason === 'recording-confirmation';
    const sourceChanged = run.pauseReason === 'source-changed';
    const disabled = busy || reconnecting;
    const needsAdjustment =
        (run.failure?.code === 'admission-blocked' &&
            (run.failure.admissionReason === 'context-too-large' ||
                run.failure.admissionReason === 'recording-too-long')) ||
        (run.failure?.code === 'provider-rejected' &&
            run.failure.finishReason === 'content-filter');
    const prepared =
        run.completedTaskCount > 0 ||
        run.tasks.some((task) => (task.completedUnitCount ?? 0) > 0);
    const autoWaiting = paused && run.automation?.enabled === true;
    const uncertain =
        Boolean(run.uncertainTurnId) ||
        run.failure?.code === 'provider-outcome-unknown';
    const vocabulary = partialVocabularyProgress(run);
    const title = awaitingRecording
        ? recordingApprovalCopy(locale).title
        : lessonRunTitle(run, copy);

    const notice = lessonRunNotice(run, copy, stopping, reconnecting);

    if (completed && result) {
        return (
            <article
                className={styles.card}
                aria-label={title}
                data-lesson-run={run.id}
            >
                <div className={styles.result}>{result}</div>
                {children}
            </article>
        );
    }

    return (
        <article
            className={styles.card}
            aria-label={title}
            data-lesson-run={run.id}
        >
            <LessonRunHeading
                run={run}
                title={title}
                awaitingRecording={awaitingRecording}
            />
            <div className={styles.body}>
                {awaitingRecording && (
                    <RecordingApproval
                        quote={recordingQuote ?? run.recordingApproval?.quote}
                        disabled={disabled || continueBlocked}
                        loading={recordingPending}
                        onDecision={onRecordingDecision}
                    />
                )}
                {notice && !awaitingRecording && (
                    <p className={styles.notice} role='status'>
                        {notice}
                    </p>
                )}
                {reconnecting && run.pauseReason === 'technical-failure' && (
                    <p className={styles.notice}>{copy.reconnecting}</p>
                )}
                {run.uncertainTurnId &&
                    run.failure?.code !== 'provider-outcome-unknown' && (
                        <p className={styles.notice}>{copy.outcomeUnknown}</p>
                    )}
                {sourceChanged && (
                    <p className={styles.notice}>{copy.sourceNote}</p>
                )}
                <div className={styles.actions}>
                    {vocabulary &&
                        onInsertPrepared &&
                        (preparedInserted ? (
                            <Badge tone='success' size='sm' role='status'>
                                {copy.preparedInserted}
                            </Badge>
                        ) : (
                            <Button
                                size='compact'
                                variant='primary'
                                onClick={onInsertPrepared}
                                disabled={disabled || insertingPrepared}
                            >
                                {copy.insertEntries(vocabulary.ready)}
                            </Button>
                        ))}
                    {prepared &&
                        onPreview &&
                        (vocabulary && onInsertPrepared ? (
                            <IconButton
                                label={copy.preview}
                                size='compact'
                                variant='outline'
                                icon={<BookOpen size={16} aria-hidden />}
                                onClick={onPreview}
                            />
                        ) : (
                            <Button
                                size='compact'
                                variant='secondary'
                                leadingIcon={
                                    <BookOpen size={14} aria-hidden='true' />
                                }
                                onClick={onPreview}
                            >
                                {copy.preview}
                            </Button>
                        ))}
                    {(running || autoWaiting) && (
                        <Button
                            size='compact'
                            variant='secondary'
                            leadingIcon={
                                <Square size={14} aria-hidden='true' />
                            }
                            onClick={onStop}
                            disabled={disabled || stopping}
                        >
                            {copy.stop}
                        </Button>
                    )}
                    {paused &&
                        !awaitingRecording &&
                        !sourceChanged &&
                        !autoWaiting &&
                        (!run.failure?.recoveryExhausted ||
                            run.canRetryRemainingTranslation) && (
                            <Button
                                size='compact'
                                variant={
                                    vocabulary && onPreview
                                        ? 'secondary'
                                        : 'primary'
                                }
                                leadingIcon={
                                    <Play size={14} aria-hidden='true' />
                                }
                                onClick={onContinue}
                                disabled={
                                    disabled ||
                                    continueBlocked ||
                                    needsAdjustment ||
                                    (uncertain && !run.uncertainTurnId)
                                }
                            >
                                {continueActionLabel(run, copy, uncertain)}
                            </Button>
                        )}
                    {sourceChanged && (
                        <>
                            <Button
                                size='compact'
                                onClick={onKeepSources}
                                disabled={disabled}
                            >
                                {copy.keepSnapshot}
                            </Button>
                            <Button
                                size='compact'
                                variant='secondary'
                                onClick={onRefreshSources}
                                disabled={disabled}
                            >
                                {copy.refreshSources}
                            </Button>
                        </>
                    )}
                    {paused && !awaitingRecording && !autoWaiting && (
                        <Button
                            size='compact'
                            variant='secondary'
                            leadingIcon={
                                <Pencil size={14} aria-hidden='true' />
                            }
                            onClick={onAdjust}
                            disabled={
                                disabled || (uncertain && !run.uncertainTurnId)
                            }
                        >
                            {uncertain ? copy.authorizeAdjustment : copy.adjust}
                        </Button>
                    )}
                </div>
                <LessonRunPlan
                    key={running || autoWaiting ? 'active' : 'idle'}
                    run={run}
                    initiallyOpen={running || autoWaiting}
                    onDiscard={paused && !autoWaiting ? onDiscard : undefined}
                    disabled={disabled}
                />
                {children}
            </div>
            {result && <div className={styles.result}>{result}</div>}
        </article>
    );
}
