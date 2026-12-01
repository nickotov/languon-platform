import type {
    GenerationRunPreview,
    GenerationRunSummary,
} from '@languon/contracts';
import {
    Badge,
    Button,
    PanelPage,
    InlineAlert,
    LoadingState,
} from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import { partialVocabularyProgress } from '../../lib/lesson-run-recovery-label';
import { lessonRunCopy } from '../../lib/lesson-run-copy';
import { preparedLessonSections } from '../../lib/prepared-lesson-sections';
import type { PreparedLessonRenderer } from '../../types';
import styles from './lesson-run-preview.module.css';

export function LessonRunPreview({
    run,
    preview,
    open,
    loading,
    failed,
    accessDenied = false,
    onClose,
    onRetry,
    renderBody,
    onInsertPrepared,
    insertingPrepared,
    preparedInserted,
    insertPreparedError,
}: {
    run: GenerationRunSummary;
    preview: GenerationRunPreview | undefined;
    open: boolean;
    loading: boolean;
    failed: boolean;
    accessDenied?: boolean | undefined;
    onClose(): void;
    onRetry(): void;
    renderBody: PreparedLessonRenderer;
    onInsertPrepared?: (() => void) | undefined;
    insertingPrepared?: boolean | undefined;
    preparedInserted?: boolean | undefined;
    insertPreparedError?: string | undefined;
}) {
    const { locale } = useI18n();
    const copy = lessonRunCopy(locale);
    if (!open) {
        return null;
    }

    const currentPreview =
        !accessDenied &&
        preview?.runId === run.id &&
        preview.revision === run.revision
            ? preview
            : undefined;
    const sections = currentPreview?.parts.length
        ? preparedLessonSections(run, currentPreview)
        : undefined;
    const vocabulary = partialVocabularyProgress(run);
    const preparedPart = currentPreview?.parts.find(
        (part) => part.taskId === run.tasks[0]?.id,
    );
    const blockNode =
        vocabulary &&
        preparedPart?.body.document.content?.find(
            (node) =>
                node.type === 'learningBlock' &&
                node.attrs?.block?.type === 'vocabulary',
        );
    const materialTitle = blockNode && blockNode.attrs?.block?.title;
    const insertable =
        vocabulary &&
        onInsertPrepared &&
        preparedPart?.completedUnitCount === vocabulary.ready;

    return (
        <PanelPage
            title={materialTitle || copy.previewTitle}
            backLabel={copy.backToChat}
            onBack={onClose}
            footer={
                insertable &&
                (preparedInserted ? (
                    <Badge tone='success' size='sm' role='status'>
                        {copy.preparedInserted}
                    </Badge>
                ) : (
                    <Button
                        size='compact'
                        onClick={onInsertPrepared}
                        disabled={insertingPrepared || loading || failed}
                    >
                        {copy.insertEntries(vocabulary.ready)}
                    </Button>
                ))
            }
        >
            <p className={styles.note}>
                {vocabulary
                    ? copy.entryProgress(vocabulary.ready, vocabulary.total)
                    : copy.progress(run.completedTaskCount, run.totalTaskCount)}
            </p>
            {!vocabulary && <p className={styles.note}>{copy.previewNote}</p>}
            {insertPreparedError && (
                <InlineAlert tone='warning'>{insertPreparedError}</InlineAlert>
            )}
            {loading && !preview && (
                <LoadingState>{copy.previewLoading}</LoadingState>
            )}
            {failed && (
                <InlineAlert tone='warning'>
                    {accessDenied ? copy.previewDenied : copy.previewError}
                    {!accessDenied && (
                        <Button
                            size='compact'
                            variant='ghost'
                            onClick={onRetry}
                        >
                            {copy.previewRetry}
                        </Button>
                    )}
                </InlineAlert>
            )}
            {sections?.map(({ task, part, dependencies }) => (
                <section className={styles.part} key={task.id}>
                    {!materialTitle && <h2 dir='auto'>{task.label}</h2>}
                    {part &&
                        renderBody(
                            part.body,
                            dependencies,
                            Boolean(materialTitle),
                        )}
                    {!part?.complete && !insertable && (
                        <p className={styles.pending}>{copy.previewPending}</p>
                    )}
                </section>
            ))}
            {!loading && !failed && !sections && (
                <p className={styles.note}>{copy.previewEmpty}</p>
            )}
        </PanelPage>
    );
}
