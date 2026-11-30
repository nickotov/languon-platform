'use client';

import { ChevronRight } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import type { LearningBlock } from '@languon/contracts';
import { Select } from '@/fsd/shared/ui';
import type { BlockAuthoringLabels } from '../../block-labels';
import styles from './exercise-source-picker.module.css';

type Passage = { id: string; text: string };

function SourcePassage({
    passage,
    checked,
    readOnly,
    labels,
    onChange,
}: {
    passage: Passage;
    checked: boolean;
    readOnly: boolean;
    labels: BlockAuthoringLabels;
    onChange(event: ChangeEvent<HTMLInputElement>): void;
}) {
    const textId = useId();
    const [expanded, setExpanded] = useState(false);
    const characters = Array.from(passage.text);
    const lengthy = characters.length > 240;
    const text =
        lengthy && !expanded
            ? characters.slice(0, 240).join('') + '…'
            : passage.text;

    function toggleLength() {
        setExpanded((previous) => !previous);
    }

    return (
        <div className={styles.passage}>
            {readOnly ? (
                <p id={textId} className={styles.text}>
                    {text}
                </p>
            ) : (
                <label className={styles.choice}>
                    <input
                        className={styles.checkbox}
                        type='checkbox'
                        name='sourceSegmentIds'
                        value={passage.id}
                        checked={checked}
                        onChange={onChange}
                    />
                    <span id={textId} className={styles.text}>
                        {text}
                    </span>
                </label>
            )}
            {lengthy && (
                <button
                    type='button'
                    className={styles.more}
                    aria-controls={textId}
                    aria-expanded={expanded}
                    onClick={toggleLength}
                >
                    {labels.field(expanded ? 'Show less' : 'Show full passage')}
                </button>
            )}
        </div>
    );
}

export function ExerciseSourcePicker({
    sources,
    initial,
    labels,
    readOnly = false,
    invalid = false,
}: {
    sources: LearningBlock[];
    initial: Extract<LearningBlock, { type: 'exercise' }>['source'];
    labels: BlockAuthoringLabels;
    readOnly?: boolean;
    invalid?: boolean;
}) {
    const [sourceId, setSourceId] = useState(initial?.blockId ?? '');
    const [selected, setSelected] = useState(initial?.segmentIds ?? []);
    const section = useRef<HTMLDetailsElement>(null);
    const missingPassages = Boolean(sourceId) && selected.length === 0;
    const error = invalid && missingPassages;
    useEffect(() => {
        if (error && section.current) {
            section.current.open = true;
        }
    }, [error]);

    const available = sources.filter(
        (block) =>
            (block.type === 'bilingual-text' && block.segments.length > 0) ||
            ((block.type === 'audio' || block.type === 'video') &&
                Boolean(block.transcript?.segments.length)),
    );
    const source = available.find((block) => block.id === sourceId);
    let passages: Passage[] = [];
    if (source?.type === 'bilingual-text') {
        passages = source.segments;
    } else if (source?.type === 'audio' || source?.type === 'video') {
        passages = source.transcript?.segments ?? [];
    }

    if (!sourceId && (readOnly || !available.length)) {
        return null;
    }

    const sourceLabel = labels.field('Hint source');
    const instruction = labels.field(
        'Select at least one passage or unlink the source.',
    );
    const sourceTitle = source
        ? source.title || labels.view.kinds[source.type]
        : labels.field('Source unavailable');
    const selectedCount = labels
        .field('Selected passages: {count}')
        .replace('{count}', String(selected.length));
    const visible = readOnly
        ? passages.filter((passage) => selected.includes(passage.id))
        : passages;
    const passageIds = new Set(passages.map((passage) => passage.id));
    const preservedIds = readOnly
        ? selected
        : selected.filter((id) => !passageIds.has(id));

    function choose(event: ChangeEvent<HTMLSelectElement>) {
        setSourceId(event.currentTarget.value);
        setSelected([]);
    }

    function toggle(event: ChangeEvent<HTMLInputElement>) {
        const { value, checked } = event.currentTarget;
        setSelected((current) =>
            checked
                ? [...current, value]
                : current.filter((id) => id !== value),
        );
    }

    return (
        <details ref={section} className={styles.section}>
            <summary className={styles.summary}>
                <ChevronRight
                    className={styles.chevron}
                    size={16}
                    aria-hidden
                />
                <span>
                    {sourceLabel}
                    {sourceId && (
                        <span className={styles.info}>
                            {sourceTitle} · {selectedCount}
                        </span>
                    )}
                </span>
            </summary>
            <div className={styles.body}>
                {readOnly ? (
                    <input
                        name='sourceBlockId'
                        type='hidden'
                        value={sourceId}
                    />
                ) : (
                    <Select
                        name='sourceBlockId'
                        value={sourceId}
                        onChange={choose}
                        aria-label={sourceLabel}
                        {...(error
                            ? { error: instruction }
                            : missingPassages
                              ? { hint: instruction }
                              : {})}
                    >
                        <option value=''>
                            {labels.field('No linked source')}
                        </option>
                        {sourceId && !source && (
                            <option value={sourceId}>{sourceTitle}</option>
                        )}
                        {available.map((block) => (
                            <option key={block.id} value={block.id}>
                                {block.title || labels.view.kinds[block.type]}
                            </option>
                        ))}
                    </Select>
                )}
                {preservedIds.map((id) => (
                    <input
                        key={id}
                        type='hidden'
                        name='sourceSegmentIds'
                        value={id}
                    />
                ))}
                {visible.length > 0 && (
                    <fieldset className={styles.passages}>
                        <legend className={styles.legend}>
                            {labels.field('Relevant passages for hints')}
                        </legend>
                        {visible.map((passage) => (
                            <SourcePassage
                                key={passage.id}
                                passage={passage}
                                labels={labels}
                                checked={selected.includes(passage.id)}
                                readOnly={readOnly}
                                onChange={toggle}
                            />
                        ))}
                    </fieldset>
                )}
            </div>
        </details>
    );
}
