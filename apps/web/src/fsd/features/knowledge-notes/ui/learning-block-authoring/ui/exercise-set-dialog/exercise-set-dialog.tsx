'use client';
import { useRef, useState, type ChangeEvent } from 'react';
import type { ExerciseLearningBlock, LearningBlock } from '@languon/contracts';
import { useDraftDismissal } from '../../../../hooks/use-draft-dismissal';
import { namedExerciseLabels } from '@/fsd/entities/learning-blocks';
import { Button, InlineAlert, Input } from '@/fsd/shared/ui';
import { BlockEditorPanel } from '../block-editor-panel/block-editor-panel';
import { BlockEditorFooter } from '../block-editor-footer/block-editor-footer';
import {
    ExerciseSetFields,
    type ExerciseSetFieldsHandle,
} from '../exercise-set-fields/exercise-set-fields';
import type { BlockAuthoringLabels } from '../../block-labels';
import styles from '../../../styles/learning-block-authoring-common.module.css';
export function ExerciseSetDialog({
    exercises,
    labels,
    sources,
    onClose,
    onApply,
}: {
    exercises: ExerciseLearningBlock[];
    labels: BlockAuthoringLabels;
    sources: LearningBlock[];
    onClose(): void;
    onApply(blocks: ExerciseLearningBlock[]): boolean;
}) {
    const first = exercises[0];
    const initialTitle = useRef(
        first?.group ? (first.group.title ?? '') : (first?.title ?? ''),
    );
    const [title, setTitle] = useState(initialTitle.current);
    const [showTitle, setShowTitle] = useState(Boolean(initialTitle.current));
    const groupId = useRef(first?.group?.id ?? crypto.randomUUID());
    const [questionsDirty, setQuestionsDirty] = useState(false);
    const dirty = questionsDirty || title !== initialTitle.current;
    const { confirming, requestClose, keepEditing } = useDraftDismissal(
        dirty,
        onClose,
    );
    const [error, setError] = useState(false);
    const fields = useRef<ExerciseSetFieldsHandle>(null);

    function revealTitle() {
        setShowTitle(true);
    }

    function changeTitle(event: ChangeEvent<HTMLInputElement>) {
        setTitle(event.currentTarget.value);
    }

    function apply() {
        const questions = fields.current?.read();
        if (!questions) {
            return;
        }

        const next = questions.map((block) => ({
            ...block,
            group: {
                id: groupId.current,
                ...(block.group?.parentBlockId
                    ? { parentBlockId: block.group.parentBlockId }
                    : {}),
                ...(title.trim() ? { title: title.trim() } : {}),
            },
        }));

        setError(!onApply(next));
    }

    const footer = (
        <BlockEditorFooter
            confirming={confirming}
            dirty={dirty}
            mode={exercises.length ? 'edit' : 'create'}
            labels={labels}
            keepEditing={keepEditing}
            onClose={onClose}
            requestClose={requestClose}
            onApply={apply}
        />
    );

    return (
        <BlockEditorPanel
            kind='exercise'
            title={namedExerciseLabels(labels.view.locale).exerciseSet}
            confirming={confirming}
            labels={labels}
            onClose={requestClose}
            footer={footer}
        >
            <div className={styles.form}>
                {showTitle ? (
                    <Input
                        label={labels.field('Title')}
                        value={title}
                        maxLength={200}
                        onChange={changeTitle}
                        autoFocus={!initialTitle.current}
                        size='sm'
                    />
                ) : (
                    <div className={styles.actions}>
                        <Button
                            type='button'
                            variant='ghost'
                            size='compact'
                            onClick={revealTitle}
                        >
                            {labels.field('Add a title')}
                        </Button>
                    </div>
                )}
                <ExerciseSetFields
                    ref={fields}
                    exercises={exercises}
                    labels={labels}
                    sources={sources}
                    onDirtyChange={setQuestionsDirty}
                    onSubmit={apply}
                />
                {error && (
                    <InlineAlert tone='error'>{labels.error}</InlineAlert>
                )}
            </div>
        </BlockEditorPanel>
    );
}
