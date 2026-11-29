import { useId, useRef, type FormEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { getExerciseActivity } from '@languon/contracts';
import type { ExerciseLearningBlock } from '@languon/contracts';
import type { LearningAnswer, LearningBlockViewProps } from '../../types';
import { useBlockExpansion } from '../../hooks/use-block-expansion';
import { useExercisePractice } from '../../hooks/use-exercise-practice';
import { checkPreparedAnswer } from '../../lib/check-prepared-answer';
import { learningAnswerEquals } from '../../lib/learning-answer-equals';
import { ExerciseAnswerFields } from './ui/exercise-answer-fields/exercise-answer-fields';
import { ListeningReplay } from './ui/listening-replay/listening-replay';
import { ListeningResponse } from './ui/listening-response/listening-response';
import { ExerciseResults } from './ui/exercise-results/exercise-results';
import { ExercisePreview } from './ui/exercise-preview/exercise-preview';
import { ExerciseActions } from './ui/exercise-actions/exercise-actions';
import { exerciseStatusLabel } from '../../lib/exercise-status-label';
import styles from '../styles/exercise-block-common.module.css';

export function ExerciseBlock(
    props: LearningBlockViewProps & { block: ExerciseLearningBlock },
) {
    const { block, labels } = props;
    const listening =
        block.semantics &&
        getExerciseActivity(block.semantics.activity.id)?.category ===
            'listening';
    const readOnly = props.disclosureOnly && !listening;
    const form = useRef<HTMLFormElement>(null);
    const expansion = useBlockExpansion(
        props.expandAll,
        props.variant === undefined || props.disclosureOnly,
    );
    const practice = useExercisePractice(props);
    const { answer, gaps, revealed, hintVisible, preparedResult } = practice;
    const response: LearningAnswer =
        block.format === 'fill-in-the-blank' ? gaps : answer;

    function handleExpansion() {
        expansion.toggle();
        props.onExpansionChange?.(!expansion.open);
    }

    function handleReveal() {
        if (props.interactionsDisabled) {
            return;
        }

        if (props.disclosureOnly) {
            practice.setAnswerRevealed(!revealed);

            return;
        }

        props.onInteraction?.(block.id, { kind: 'answer-revealed' });
        practice.setAnswerRevealed(true);
    }

    function handleHint() {
        if (props.interactionsDisabled) {
            return;
        }

        if (!hintVisible && !props.disclosureOnly) {
            props.onInteraction?.(block.id, { kind: 'hint-used' });
        }

        practice.toggleHint();
    }

    function handleRetry() {
        if (props.interactionsDisabled) {
            return;
        }

        practice.retry();
        props.onInteraction?.(block.id, { kind: 'retry' });
        props.onAttemptedChange?.(
            block.id,
            props.learnerState !== undefined &&
                (practice.attempted || props.learnerState.attempted),
        );
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (
            readOnly ||
            props.interactionsDisabled ||
            props.attemptPending ||
            !form.current?.reportValidity()
        ) {
            return;
        }

        if (
            !props.onSubmitAttempt &&
            block.format === 'free-text' &&
            !block.semantics
        ) {
            return;
        }

        if (props.disclosureOnly) {
            practice.completePreparedCheck(
                checkPreparedAnswer(block, response),
            );

            return;
        }

        practice.markAttempted();
        props.onAttemptedChange?.(block.id, true);
        if (props.onSubmitAttempt) {
            props.onSubmitAttempt(block.id, response);
        } else {
            practice.completePreparedCheck(
                checkPreparedAnswer(block, response),
            );
        }
    }

    function handleEvaluate() {
        if (
            props.interactionsDisabled ||
            props.evaluationPending ||
            props.evaluationUnavailableReason !== undefined ||
            !props.onEvaluate ||
            !form.current?.reportValidity()
        ) {
            return;
        }

        practice.markAttempted();
        props.onAttemptedChange?.(block.id, true);
        props.onEvaluate(block.id, response);
    }

    const canSubmit =
        block.format !== 'free-text' ||
        listening ||
        block.semantics?.checking.policy === 'hybrid' ||
        (props.variant === undefined && props.onSubmitAttempt !== undefined);
    const submitLabel =
        props.submitAttemptLabel ?? labels.check ?? labels.answer;
    const hasResponse =
        block.format === 'fill-in-the-blank'
            ? block.parts.every(
                  (part) =>
                      part.kind === 'text' || Boolean(gaps[part.id]?.trim()),
              )
            : Boolean(answer.trim());
    const panelId = useId();
    const canRetry =
        practice.preparedChecked ||
        revealed ||
        (hasResponse && practice.attempted);
    const matchesSaved =
        !props.learnerState?.answer ||
        learningAnswerEquals(props.learnerState.answer, response);
    const checked =
        preparedResult !== undefined ||
        (matchesSaved && props.learnerState?.correct !== undefined);
    const visibleFeedback = matchesSaved ? props.feedback : undefined;
    const preparedUnchecked =
        practice.preparedChecked &&
        preparedResult === undefined &&
        block.semantics?.checking.policy === 'hybrid';
    const status = exerciseStatusLabel({
        labels,
        preparedResult,
        preparedUnchecked,
        saved: matchesSaved ? props.learnerState : undefined,
        feedback: visibleFeedback,
    });

    if (props.variant === 'compact' || props.variant === 'review') {
        return <ExercisePreview {...props} />;
    }

    return (
        <div className={styles.root}>
            <button
                type='button'
                className={styles.summary}
                aria-expanded={expansion.open}
                aria-controls={panelId}
                onClick={handleExpansion}
            >
                {props.exerciseIndex !== undefined ? (
                    <span className={styles.index}>{props.exerciseIndex}.</span>
                ) : null}
                <span
                    className={styles.summaryQuestion}
                    dir='auto'
                    lang={block.semantics?.language}
                >
                    {block.question}
                </span>
                {status && (
                    <span key={status} className={styles.status}>
                        {status}
                    </span>
                )}
                <ChevronDown
                    size={16}
                    className={styles.chevron}
                    aria-hidden='true'
                />
            </button>
            <div
                id={panelId}
                className={styles.panel}
                data-open={expansion.open}
                inert={!expansion.open}
                aria-hidden={!expansion.open}
            >
                <div className={styles.panelInner}>
                    <form
                        ref={form}
                        className={styles.form}
                        onSubmit={handleSubmit}
                    >
                        {!props.disclosureOnly &&
                            props.checkingLabelOverride && (
                                <p className={styles.secondary}>
                                    {props.checkingLabelOverride}
                                </p>
                            )}
                        {listening && (
                            <ListeningReplay
                                block={block}
                                labels={labels}
                                transcript={props.hintTranscript}
                                checked={checked}
                                available={
                                    Boolean(props.audioUrl) &&
                                    !props.interactionsDisabled
                                }
                            />
                        )}
                        <ExerciseAnswerFields
                            block={block}
                            labels={labels}
                            answer={answer}
                            gaps={gaps}
                            disabled={readOnly}
                            onAnswer={practice.handleAnswer}
                            onGap={practice.handleGap}
                        />
                        <ExerciseActions
                            options={props}
                            canSubmit={canSubmit && !readOnly}
                            canRetry={canRetry}
                            submitLabel={submitLabel}
                            hasResponse={hasResponse}
                            hasHint={Boolean(
                                props.hintTranscript || block.hint,
                            )}
                            revealed={revealed}
                            hintVisible={hintVisible}
                            onEvaluate={handleEvaluate}
                            onHint={handleHint}
                            onReveal={handleReveal}
                            onRetry={handleRetry}
                        />
                        <ExerciseResults
                            block={block}
                            labels={labels}
                            selectedChoice={
                                listening && block.format === 'multiple-choice'
                                    ? answer
                                    : undefined
                            }
                            preparedResult={preparedResult}
                            visibleFeedback={visibleFeedback}
                            feedbackKind={props.feedbackKind}
                            hintVisible={hintVisible}
                            revealed={revealed}
                            disclosureOnly={props.disclosureOnly}
                            hintOptions={
                                listening
                                    ? { ...props, audioUrl: undefined }
                                    : props
                            }
                            error={props.error}
                            evaluation={
                                matchesSaved ? props.evaluation : undefined
                            }
                            preparedUnchecked={preparedUnchecked}
                        />
                        {listening && checked && (
                            <ListeningResponse
                                block={block}
                                response={response}
                                labels={labels}
                            />
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}
