'use client';

import {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
} from 'react';
import { Plus } from 'lucide-react';
import type { ExerciseLearningBlock, LearningBlock } from '@languon/contracts';
import type { BlockAuthoringLabels } from '../../block-labels';
import {
    ExerciseItemEditor,
    type QuestionFocus,
} from '../exercise-item-editor/exercise-item-editor';
import styles from '../../../styles/learning-block-authoring-common.module.css';

type Item = { key: string; block?: ExerciseLearningBlock };
type ReadItem = () => LearningBlock | null;
export type ExerciseSetFieldsHandle = {
    read(): ExerciseLearningBlock[] | null;
};

/** Question-set editing shared by standalone exercises and audio blocks. */
export const ExerciseSetFields = forwardRef<
    ExerciseSetFieldsHandle,
    {
        exercises: ExerciseLearningBlock[];
        labels: BlockAuthoringLabels;
        sources: LearningBlock[];
        onDirtyChange(dirty: boolean): void;
        onSubmit(): void;
        allowEmpty?: boolean;
    }
>(function ExerciseSetFields(
    { exercises, labels, sources, onDirtyChange, onSubmit, allowEmpty = false },
    ref,
) {
    const [items, setItems] = useState<Item[]>(() =>
        exercises.length
            ? exercises.map((block) => ({ key: block.id, block }))
            : allowEmpty
              ? []
              : [{ key: crypto.randomUUID() }],
    );
    const initialKeys = useRef(items.map((item) => item.key));
    const [changed, setChanged] = useState<ReadonlySet<string>>(new Set());
    const [expanded, setExpanded] = useState<string | null>(
        items[0]?.key ?? null,
    );
    const [focus, setFocus] = useState<QuestionFocus | null>(null);
    const readers = useRef(new Map<string, ReadItem>());
    const addButton = useRef<HTMLButtonElement>(null);
    const dirty =
        items.length !== initialKeys.current.length ||
        items.some(
            (item, index) =>
                initialKeys.current[index] !== item.key ||
                changed.has(item.key),
        );

    useEffect(() => {
        onDirtyChange(dirty);
    }, [dirty, onDirtyChange]);

    const trackDirty = useCallback((key: string, dirty: boolean) => {
        setChanged((previous) => {
            if (previous.has(key) === dirty) {
                return previous;
            }

            const next = new Set(previous);
            if (dirty) {
                next.add(key);
            } else {
                next.delete(key);
            }

            return next;
        });
    }, []);

    const register = useCallback((key: string, read: ReadItem | null) => {
        if (read) {
            readers.current.set(key, read);
        } else {
            readers.current.delete(key);
        }
    }, []);

    useImperativeHandle(
        ref,
        () => ({
            read() {
                const next: ExerciseLearningBlock[] = [];
                for (const item of items) {
                    const block = readers.current.get(item.key)?.();
                    if (!block || block.type !== 'exercise') {
                        setExpanded(item.key);
                        setFocus({ key: item.key, target: 'error' });

                        return null;
                    }

                    next.push(block);
                }

                return next;
            },
        }),
        [items],
    );

    function add() {
        const key = crypto.randomUUID();
        setItems((current) => [...current, { key }]);
        setExpanded(key);
        setFocus({ key, target: 'prompt' });
    }

    function toggle(key: string) {
        setExpanded((previous) => (previous === key ? null : key));
    }

    function remove(key: string) {
        const index = items.findIndex((item) => item.key === key);
        const next = items.filter((item) => item.key !== key);
        const neighbor = next[index] ?? next[index - 1];
        setItems(next);
        trackDirty(key, false);
        if (expanded === key) {
            setExpanded(neighbor?.key ?? null);
        }

        if (neighbor) {
            setFocus({ key: neighbor.key, target: 'heading' });
        } else {
            addButton.current?.focus();
        }
    }

    return (
        <div className={styles.form}>
            {items.map((item, index) => (
                <ExerciseItemEditor
                    key={item.key}
                    itemKey={item.key}
                    block={item.block}
                    index={index}
                    sources={sources}
                    labels={labels}
                    register={register}
                    onDirtyChange={trackDirty}
                    expanded={expanded === item.key}
                    canRemove={allowEmpty || items.length > 1}
                    focus={focus?.key === item.key ? focus : null}
                    onToggle={toggle}
                    onRemove={remove}
                    onSubmit={onSubmit}
                />
            ))}
            <button
                type='button'
                ref={addButton}
                className={styles.addRow}
                onClick={add}
                disabled={items.length >= 25}
            >
                <Plus size={16} aria-hidden />
                {labels.field('Add question')}
            </button>
        </div>
    );
});
