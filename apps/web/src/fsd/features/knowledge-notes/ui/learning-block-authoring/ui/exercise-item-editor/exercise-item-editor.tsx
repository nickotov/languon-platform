'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import type { ExerciseLearningBlock, LearningBlock } from '@languon/contracts';
import { IconButton } from '@/fsd/shared/ui/icon-button/icon-button';
import { focusExerciseError } from '../../../../lib/focus-exercise-error';
import { useBlockFormDraft } from '../../../../hooks/use-block-form-draft';
import type { BlockAuthoringLabels } from '../../block-labels';
import { BlockEditorForm } from '../block-editor-form/block-editor-form';
import styles from './exercise-item-editor.module.css';

export type QuestionFocus = {
    key: string;
    target: 'prompt' | 'heading' | 'error';
};

const formatNames = {
    'free-text': 'Free text',
    'fill-in-the-blank': 'Fill in the blank',
    'multiple-choice': 'Multiple choice',
};

export function ExerciseItemEditor({
    itemKey,
    block,
    index,
    sources,
    labels,
    register,
    onDirtyChange,
    expanded,
    canRemove,
    focus,
    onToggle,
    onRemove,
    onSubmit,
}: {
    itemKey: string;
    block: ExerciseLearningBlock | undefined;
    index: number;
    sources: LearningBlock[];
    labels: BlockAuthoringLabels;
    register(key: string, read: (() => LearningBlock | null) | null): void;
    onDirtyChange(key: string, dirty: boolean): void;
    expanded: boolean;
    canRemove: boolean;
    focus: QuestionFocus | null;
    onToggle(key: string): void;
    onRemove(key: string): void;
    onSubmit(): void;
}) {
    const panelId = useId();
    const heading = useRef<HTMLButtonElement>(null);
    const [question, setQuestion] = useState(block?.question ?? '');
    const questionLabel = `${labels.field('Question')} ${index + 1}`;
    const removeLabel = `${labels.remove}: ${questionLabel}`;

    function applySingle() {
        onSubmit();

        return true;
    }

    function closeSingle() {}

    const draft = useBlockFormDraft({
        kind: 'exercise',
        block,
        labels,
        onClose: closeSingle,
        onApply: applySingle,
    });
    const { form, parse, dirty } = draft;
    const formatLabel = labels.field(formatNames[draft.format]);
    const summary = [questionLabel, formatLabel, question.trim()]
        .filter(Boolean)
        .join(' ');

    useEffect(() => {
        register(itemKey, parse);

        return () => register(itemKey, null);
    }, [itemKey, register, parse]);

    useEffect(() => {
        onDirtyChange(itemKey, dirty);
    }, [itemKey, onDirtyChange, dirty]);

    useEffect(() => {
        if (!focus) {
            return;
        }

        if (focus.target === 'error' && focusExerciseError(form.current)) {
            return;
        }

        const prompt =
            focus.target === 'prompt'
                ? form.current?.querySelector<HTMLElement>('[name="question"]')
                : null;

        (prompt ?? heading.current)?.focus();
    }, [focus, form]);

    function updateSummary(event: FormEvent<HTMLDivElement>) {
        const target = event.target;
        if (
            target instanceof HTMLTextAreaElement &&
            target.name === 'question'
        ) {
            setQuestion(target.value);
        }
    }

    function toggle() {
        onToggle(itemKey);
    }

    function remove() {
        onRemove(itemKey);
    }

    return (
        <section className={styles.item}>
            <div className={styles.heading}>
                <h3 className={styles.title}>
                    <button
                        type='button'
                        ref={heading}
                        aria-label={summary}
                        aria-expanded={expanded}
                        aria-controls={panelId}
                        className={styles.toggle}
                        onClick={toggle}
                    >
                        <span className={styles.identity}>
                            <span className={styles.meta}>
                                <strong>{questionLabel}</strong>
                                <span>{formatLabel}</span>
                            </span>
                            {!expanded && question.trim() && (
                                <span className={styles.prompt} dir='auto'>
                                    {question}
                                </span>
                            )}
                        </span>
                        <ChevronDown
                            size={16}
                            aria-hidden
                            className={styles.chevron}
                        />
                    </button>
                </h3>
                <IconButton
                    label={
                        canRemove
                            ? removeLabel
                            : `${removeLabel}. ${labels.field('Keep at least one question in the set.')}`
                    }
                    disabled={!canRemove}
                    showTooltipWhenDisabled
                    variant='ghost'
                    size='small'
                    onClick={remove}
                >
                    <Trash2 size={16} aria-hidden />
                </IconButton>
            </div>
            <div
                id={panelId}
                className={styles.panel}
                data-open={expanded}
                inert={!expanded}
                aria-hidden={!expanded}
                onChange={updateSummary}
            >
                <div className={styles.clip}>
                    <div className={styles.content}>
                        <BlockEditorForm
                            draft={draft}
                            kind='exercise'
                            block={block}
                            labels={labels}
                            sources={sources}
                            hideTitle
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
