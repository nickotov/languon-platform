import {
    Ellipsis,
    Eye,
    EyeOff,
    Lightbulb,
    RotateCcw,
    Sparkles,
} from 'lucide-react';
import { ExerciseReset } from '../../../exercise-reset/exercise-reset';
import type { MenuItem } from '@/fsd/shared/ui/menu/types';
import { Button } from '@/fsd/shared/ui/button';
import type { LearningBlockViewProps } from '../../../../types';
import { IconButton } from '@/fsd/shared/ui/icon-button/icon-button';
import { Menu } from '@/fsd/shared/ui/menu/menu';
import { Spinner } from '@/fsd/shared/ui/spinner/spinner';
import { namedExerciseLabels } from '../../../../lib/named-exercise-labels';
import styles from './exercise-actions.module.css';

type ActionOptions = Pick<
    LearningBlockViewProps,
    | 'disclosureOnly'
    | 'labels'
    | 'interactionsDisabled'
    | 'attemptPending'
    | 'evaluationPending'
    | 'evaluationUnavailableReason'
    | 'onResetExercise'
    | 'resetDisabled'
    | 'onEvaluate'
>;
export function ExerciseActions({
    options: props,
    canSubmit,
    canRetry,
    submitLabel,
    hasResponse,
    hasHint,
    revealed,
    hintVisible,
    onEvaluate: handleEvaluate,
    onHint: handleHint,
    onReveal: handleReveal,
    onRetry: handleRetry,
}: {
    options: ActionOptions;
    canSubmit: boolean;
    canRetry: boolean;
    submitLabel: string;
    hasResponse: boolean;
    hasHint: boolean;
    revealed: boolean;
    hintVisible: boolean;
    onEvaluate: () => void;
    onHint: () => void;
    onReveal: () => void;
    onRetry: () => void;
}) {
    const labels = props.labels;
    const canEvaluate =
        props.onEvaluate !== undefined ||
        props.evaluationUnavailableReason !== undefined;
    const aiDisabled =
        !hasResponse ||
        Boolean(props.interactionsDisabled) ||
        !props.onEvaluate ||
        props.evaluationUnavailableReason !== undefined ||
        Boolean(props.evaluationPending);
    const optionalAi = canEvaluate && canSubmit && !props.disclosureOnly;
    const revealDisabled = Boolean(
        props.interactionsDisabled || (!props.disclosureOnly && revealed),
    );
    const hideReference = props.disclosureOnly && revealed;
    const revealLabel = hideReference ? labels.hideAnswer : labels.showAnswer;

    function renderDisclosureActions(reset: MenuItem | undefined) {
        if (!optionalAi && !reset) {
            return (
                <IconButton
                    size='compact'
                    variant='ghost'
                    label={revealLabel}
                    icon={
                        hideReference ? <EyeOff size={16} /> : <Eye size={16} />
                    }
                    onClick={handleReveal}
                    aria-expanded={props.disclosureOnly ? revealed : undefined}
                    disabled={revealDisabled}
                />
            );
        }

        const items: MenuItem[] = [];
        if (optionalAi) {
            items.push({
                label: labels.checkWithAi,
                icon: <Sparkles size={16} />,
                onSelect: handleEvaluate,
                disabled: aiDisabled,
                ...(props.evaluationUnavailableReason && {
                    hint: props.evaluationUnavailableReason,
                }),
            });
        }

        items.push({
            label: revealLabel,
            icon: <Eye size={16} />,
            onSelect: handleReveal,
            disabled: revealDisabled,
        });

        if (reset) {
            items.push(reset);
        }

        return (
            <Menu
                iconOnly
                showTooltip
                label={namedExerciseLabels(labels.locale).moreActions}
                trigger={<Ellipsis size={16} />}
                items={items}
            />
        );
    }

    return (
        <div className={styles.actions}>
            {canSubmit ? (
                <Button
                    type='submit'
                    size='compact'
                    loading={props.attemptPending ?? false}
                    disabled={!hasResponse || props.interactionsDisabled}
                >
                    {submitLabel}
                </Button>
            ) : null}
            {canEvaluate && !canSubmit && !props.disclosureOnly ? (
                <Button
                    type='button'
                    size='compact'
                    variant='primary'
                    leadingIcon={<Sparkles size={14} />}
                    onClick={handleEvaluate}
                    loading={props.evaluationPending ?? false}
                    disabled={aiDisabled}
                    title={props.evaluationUnavailableReason}
                >
                    {labels.checkWithAi}
                </Button>
            ) : null}
            <div className={styles.secondary}>
                {optionalAi && props.evaluationPending && (
                    <Spinner label={labels.checkWithAi} />
                )}
                {hasHint && (
                    <IconButton
                        size='compact'
                        variant='ghost'
                        label={labels.hint}
                        icon={<Lightbulb size={16} />}
                        onClick={handleHint}
                        aria-expanded={hintVisible}
                        disabled={props.interactionsDisabled}
                    />
                )}
                <ExerciseReset
                    scope='exercise'
                    onReset={props.onResetExercise}
                    disabled={props.resetDisabled}
                    locale={labels.locale}
                >
                    {renderDisclosureActions}
                </ExerciseReset>
                {canRetry && !props.disclosureOnly && (
                    <IconButton
                        size='compact'
                        variant='ghost'
                        label={labels.retry}
                        icon={<RotateCcw size={16} />}
                        onClick={handleRetry}
                        disabled={props.interactionsDisabled}
                    />
                )}
            </div>
        </div>
    );
}
