import { ExerciseReset } from '@/fsd/entities/learning-blocks';
import { useI18n } from '@/fsd/shared/i18n';
import { ActionConsentDialog } from '@/fsd/entities/ai-action';
import { Button, InlineAlert, LoadingState } from '@/fsd/shared/ui';
import type { useWorkbookLearning } from '../../hooks/use-workbook-learning';
import styles from '../styles/learning-progress-common.module.css';

export function LearningProgress({
    model,
}: {
    model: ReturnType<typeof useWorkbookLearning>;
}) {
    const { locale } = useI18n();
    const { labels, state } = model;
    if (!model.signedIn) {
        return <p className={styles.notice}>{labels.signIn}</p>;
    }

    if (model.query.isPending) {
        return <LoadingState>{labels.loading}</LoadingState>;
    }

    if (model.query.isError) {
        return (
            <InlineAlert
                tone='error'
                actions={
                    <Button onClick={model.reload}>{labels.reload}</Button>
                }
            >
                {labels.loadError}
            </InlineAlert>
        );
    }

    if (model.stale) {
        return <InlineAlert tone='warning'>{labels.stale}</InlineAlert>;
    }

    if (!state) {
        return null;
    }

    const hasHistory =
        state.attempts.length > 0 || state.events.length > 0 || state.truncated;
    const completed = state.completion !== null;
    const action = completed ? labels.incomplete : labels.complete;

    return (
        <section className={styles.panel}>
            <ActionConsentDialog
                quote={model.evaluationConsent.quote}
                onSend={model.evaluationConsent.confirm}
                onClose={model.evaluationConsent.cancel}
            />
            <p>{labels.private}</p>
            {completed && <p role='status'>{labels.completed}</p>}
            {state.updatedSinceCompletion && <p>{labels.updated}</p>}
            <div className={styles.actions}>
                <Button
                    variant='secondary'
                    onClick={model.complete}
                    loading={model.busy}
                >
                    {action}
                </Button>
                <Button variant='ghost' onClick={model.reload}>
                    {labels.reload}
                </Button>
                {(state.exerciseRevisions.length > 0 || hasHistory) && (
                    <ExerciseReset
                        scope='document'
                        onReset={model.resetAll}
                        disabled={model.resetBusy}
                        locale={locale}
                    />
                )}
            </div>
            {hasHistory && (
                <p>
                    {labels.attempts}: {state.attempts.length} · {labels.events}
                    : {state.events.length}
                </p>
            )}
            {state.truncated && <p>{labels.truncated}</p>}
            {model.hasError && (
                <InlineAlert
                    tone='error'
                    actions={
                        model.canRetry ? (
                            <Button disabled={model.busy} onClick={model.retry}>
                                {labels.retry}
                            </Button>
                        ) : undefined
                    }
                >
                    {labels.error}
                </InlineAlert>
            )}
        </section>
    );
}
