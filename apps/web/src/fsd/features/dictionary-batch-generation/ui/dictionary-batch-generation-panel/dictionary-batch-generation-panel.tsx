'use client';

import type {
    DictionaryGenerationCandidate,
    LanguageCatalogEntry,
    OwnedDictionary,
} from '@languon/contracts';
import { type FormEvent, useState } from 'react';

import {
    languageDirection,
    useCandidateReview,
    candidateForCommit,
} from '@/fsd/entities/dictionary';
import { useI18n } from '@/fsd/shared/i18n';
import {
    Badge,
    Button,
    Card,
    Checkbox,
    DialogActions,
    Field,
    InlineAlert,
    Progress,
    Textarea,
} from '@/fsd/shared/ui';

import styles from '../styles/dictionary-batch-generation-panel-common.module.css';
import { RetryFailures } from './ui/retry-failures/retry-failures';
import { CandidateRow } from './ui/candidate-row/candidate-row';
import {
    batchTerminalMessageKey,
    type BatchReviewJob,
    type BatchReviewFailure,
} from '../../lib/candidate-review';

export function DictionaryBatchGenerationPanel({
    available,
    conflict = false,
    dictionary,
    error,
    job,
    languages,
    onAccept,
    onCancel,
    onClose,
    onDiscard,
    onReloadConflict,
    onRetryFailures,
    onStart,
    pendingAction,
}: {
    available: boolean;
    conflict?: boolean;
    dictionary: OwnedDictionary;
    error?: string | null;
    job?: BatchReviewJob;
    languages: readonly LanguageCatalogEntry[];
    onAccept(
        selected: readonly {
            candidate: DictionaryGenerationCandidate;
            rowIndex: number;
        }[],
    ): Promise<void>;
    onCancel(): Promise<void>;
    onClose(): void;
    onDiscard(): Promise<void>;
    onReloadConflict(): Promise<void>;
    onRetryFailures(failures: readonly BatchReviewFailure[]): Promise<string>;
    onStart(input: { context?: string; text: string }): Promise<void>;
    pendingAction: boolean;
}) {
    const { t } = useI18n();

    const [text, setText] = useState('');

    const [context, setContext] = useState('');

    const proposal = job?.state === 'review' ? job.proposal : undefined;
    const {
        drafts,
        selectedRows,
        selectedFailures,
        selectedDrafts,
        canCommit,
        updateCandidate,
        removeCandidate,
        selectCandidate,
        selectFailure,
    } = useCandidateReview(
        job?.id,
        () =>
            proposal && {
                drafts: proposal.candidates.map(
                    ({ candidate, rowIndex, ...row }) => ({
                        candidate,
                        rowIndex,
                        input: 'input' in row ? row.input : row.source,
                    }),
                ),
                failures: proposal.failures,
            },
    );

    const retryableFailures =
        proposal?.failures.filter((failure) => failure.retryable) ?? [];

    const selectedRetryFailures = retryableFailures.filter((failure) =>
        selectedFailures.has(failure.rowIndex),
    );

    async function run(action: () => Promise<void>) {
        try {
            await action();
        } catch {
            // The editor-owned mutation keeps the actionable error visible.
        }
    }

    function submitInput(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        void run(() =>
            onStart({
                ...(context.trim() ? { context: context.trim() } : {}),
                text: text.trim(),
            }),
        );
    }

    function reloadConflict() {
        void run(onReloadConflict);
    }

    function changeBatchText(event: React.ChangeEvent<HTMLTextAreaElement>) {
        setText(event.currentTarget.value);
    }

    function changeBatchContext(event: React.ChangeEvent<HTMLTextAreaElement>) {
        setContext(event.currentTarget.value);
    }

    function cancelGeneration() {
        void run(onCancel);
    }

    function focusFailures() {
        document.getElementById(`batch-failures-${job?.id}`)?.focus();
    }

    function discardDrafts() {
        void run(onDiscard);
    }

    function acceptDrafts() {
        void run(() =>
            onAccept(
                selectedDrafts.map((draft) => ({
                    candidate: candidateForCommit(dictionary, draft.candidate),
                    rowIndex: draft.rowIndex,
                })),
            ),
        );
    }

    return (
        <section className={styles.section}>
            {error ? <InlineAlert tone='danger'>{error}</InlineAlert> : null}
            {!available ? (
                <InlineAlert tone='info'>
                    {t('dictionary.batch.error.unavailable')}
                </InlineAlert>
            ) : null}
            {conflict ? (
                <InlineAlert tone='warning'>
                    <strong>{t('dictionary.batch.conflictTitle')}</strong>
                    <p>{t('dictionary.batch.conflictHelp')}</p>
                    <Button
                        disabled={pendingAction}
                        onClick={reloadConflict}
                        size='small'
                        type='button'
                        variant='secondary'
                    >
                        {t('dictionary.batch.reloadVersions')}
                    </Button>
                </InlineAlert>
            ) : null}

            {!job ? (
                <form className={styles.inputForm} onSubmit={submitInput}>
                    <div className={styles.inputIntro}>
                        <p
                            className={[
                                styles.eyebrow,
                                styles.inputDescription,
                            ].join(' ')}
                        >
                            {t('dictionary.batch.eyebrow')}
                        </p>
                        <h3 className={styles.inputTitle}>
                            {t('dictionary.batch.inputTitle')}
                        </h3>
                        <p className={styles.inputDescription}>
                            {t('dictionary.batch.inputHelp')}
                        </p>
                    </div>
                    <Field
                        hint={t('dictionary.batch.termsHelp')}
                        label={t('dictionary.batch.terms')}
                        required
                    >
                        <Textarea
                            dir={languageDirection(
                                languages,
                                dictionary.sourceLanguage,
                            )}
                            disabled={pendingAction}
                            lang={dictionary.sourceLanguage}
                            onChange={changeBatchText}
                            rows={10}
                            value={text}
                        />
                    </Field>
                    <Field
                        hint={t('dictionary.batch.contextHelp')}
                        label={t('dictionary.batch.context')}
                        optionalLabel={t('dictionary.batch.optional')}
                    >
                        <Textarea
                            dir={languageDirection(
                                languages,
                                dictionary.sourceLanguage,
                            )}
                            disabled={pendingAction}
                            lang={dictionary.sourceLanguage}
                            onChange={changeBatchContext}
                            rows={3}
                            value={context}
                        />
                    </Field>
                    <div className={styles.actions}>
                        <Button
                            className={styles.actionButton}
                            disabled={!available || text.trim() === ''}
                            loading={pendingAction}
                            type='submit'
                        >
                            {t('dictionary.batch.generate')}
                        </Button>
                    </div>
                </form>
            ) : null}

            {job && (job.state === 'queued' || job.state === 'running') ? (
                <Card className={styles.progressCard}>
                    <strong>
                        {t(`dictionary.generation.stage.${job.progress.stage}`)}
                    </strong>
                    <p className={styles.progressDescription}>
                        {t('dictionary.batch.persistenceHelp')}
                    </p>
                    <Progress
                        label={t('dictionary.batch.progressLabel')}
                        value={job.progress.percent}
                    />
                    <Button
                        disabled={job.cancellationRequested}
                        loading={pendingAction}
                        onClick={cancelGeneration}
                        type='button'
                        variant='secondary'
                    >
                        {job.cancellationRequested
                            ? t('dictionary.generation.cancelling')
                            : t('dictionary.generation.cancel')}
                    </Button>
                </Card>
            ) : null}

            {job?.state === 'review' && job.proposal ? (
                <div className={styles.review}>
                    <header className={styles.reviewHeader}>
                        <h3 className={styles.reviewTitle}>
                            {t('dictionary.batch.reviewTitle')}
                        </h3>
                        <Badge tone='info'>
                            {t('dictionary.batch.selectedCount', {
                                count: selectedDrafts.length,
                            })}
                        </Badge>
                        {job.proposal.failures.length > 0 && (
                            <Button
                                size='compact'
                                variant='secondary'
                                onClick={focusFailures}
                            >
                                {t('dictionary.batch.reviewFailures', {
                                    count: job.proposal.failures.length,
                                })}
                            </Button>
                        )}
                    </header>

                    {drafts.length ? (
                        <div className={styles.rows}>
                            {drafts.map((draft) => (
                                <CandidateRow
                                    dictionary={dictionary}
                                    draft={draft}
                                    job={job}
                                    key={draft.rowIndex}
                                    languages={languages}
                                    onChange={updateCandidate}
                                    onRemove={removeCandidate}
                                    onSelectedChange={selectCandidate}
                                    pending={pendingAction}
                                    selected={selectedRows.has(draft.rowIndex)}
                                />
                            ))}
                        </div>
                    ) : (
                        <InlineAlert tone='info'>
                            {t('dictionary.batch.noCandidates')}
                        </InlineAlert>
                    )}

                    {job.proposal.failures.length ? (
                        <section
                            aria-labelledby={`batch-failures-${job.id}`}
                            className={styles.failures}
                        >
                            <h3
                                tabIndex={-1}
                                className={styles.failuresTitle}
                                id={`batch-failures-${job.id}`}
                            >
                                {t('dictionary.batch.failuresTitle')}
                            </h3>
                            <div className={styles.failureList}>
                                {job.proposal.failures.map((failure) => {
                                    function selectFailedRow(
                                        event: React.ChangeEvent<HTMLInputElement>,
                                    ) {
                                        const checked =
                                            event.currentTarget.checked;

                                        selectFailure(
                                            failure.rowIndex,
                                            checked,
                                        );
                                    }

                                    return (
                                        <div
                                            className={styles.failure}
                                            key={failure.rowIndex}
                                        >
                                            {failure.retryable ? (
                                                <Checkbox
                                                    aria-label={t(
                                                        'dictionary.batch.retryRow',
                                                        {
                                                            position:
                                                                failure.rowIndex +
                                                                1,
                                                        },
                                                    )}
                                                    checked={selectedFailures.has(
                                                        failure.rowIndex,
                                                    )}
                                                    disabled={pendingAction}
                                                    onChange={selectFailedRow}
                                                >
                                                    <span
                                                        dir={languageDirection(
                                                            languages,
                                                            dictionary.sourceLanguage,
                                                        )}
                                                        lang={
                                                            dictionary.sourceLanguage
                                                        }
                                                    >
                                                        {failure.input}
                                                    </span>
                                                </Checkbox>
                                            ) : (
                                                <strong
                                                    className={
                                                        styles.failureInput
                                                    }
                                                    dir={languageDirection(
                                                        languages,
                                                        dictionary.sourceLanguage,
                                                    )}
                                                    lang={
                                                        dictionary.sourceLanguage
                                                    }
                                                >
                                                    {failure.input}
                                                </strong>
                                            )}
                                            <span
                                                className={
                                                    styles.failureMessage
                                                }
                                            >
                                                {failure.message}
                                            </span>
                                            {job.proposal?.warnings
                                                .filter(
                                                    (warning) =>
                                                        warning.rowIndex ===
                                                        failure.rowIndex,
                                                )
                                                .map((warning) => (
                                                    <InlineAlert
                                                        key={warning.code}
                                                        tone='warning'
                                                    >
                                                        {warning.message}
                                                    </InlineAlert>
                                                ))}
                                        </div>
                                    );
                                })}
                            </div>
                            {retryableFailures.length ? (
                                <RetryFailures
                                    key={job?.id}
                                    available={available}
                                    pending={pendingAction}
                                    failures={selectedRetryFailures}
                                    onRetry={onRetryFailures}
                                />
                            ) : null}
                        </section>
                    ) : null}

                    <DialogActions
                        align='between'
                        className={styles.reviewActions}
                    >
                        <Button
                            className={styles.reviewButton}
                            disabled={pendingAction}
                            onClick={discardDrafts}
                            type='button'
                            variant='secondary'
                        >
                            {t('dictionary.batch.discard')}
                        </Button>
                        <Button
                            className={styles.reviewButton}
                            disabled={conflict || !canCommit}
                            loading={pendingAction}
                            onClick={acceptDrafts}
                            type='button'
                        >
                            {selectedDrafts.length === 1
                                ? t('dictionary.commitOne')
                                : t('dictionary.batch.commit', {
                                      count: selectedDrafts.length,
                                  })}
                        </Button>
                    </DialogActions>
                </div>
            ) : null}

            {job &&
            ['accepted', 'discarded', 'cancelled', 'expired'].includes(
                job.state,
            ) ? (
                <InlineAlert
                    tone={job.state === 'accepted' ? 'success' : 'info'}
                >
                    {t(batchTerminalMessageKey(job.state))}
                </InlineAlert>
            ) : null}

            {job?.state === 'accepted'
                ? job.outcome?.warnings.map((warning) => (
                      <InlineAlert
                          key={`${warning.rowIndex}:${warning.code}`}
                          tone='warning'
                      >
                          {warning.message}
                      </InlineAlert>
                  ))
                : null}

            {job?.state === 'failed' ? (
                <InlineAlert tone='danger'>
                    <strong>{t('dictionary.batch.state.failed')}</strong>
                    <p>{job.failure?.message}</p>
                </InlineAlert>
            ) : null}

            <div className={styles.closeActions}>
                <Button
                    disabled={pendingAction}
                    onClick={onClose}
                    type='button'
                    variant='quiet'
                >
                    {t('dictionary.batch.close')}
                </Button>
            </div>
        </section>
    );
}
