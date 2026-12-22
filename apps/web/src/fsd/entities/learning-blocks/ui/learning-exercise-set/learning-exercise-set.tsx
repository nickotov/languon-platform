'use client';

import { useState, type ReactNode } from 'react';
import { ChevronsDownUp, ChevronsUpDown, ListChecks } from 'lucide-react';
import type { ExerciseLearningBlock } from '@languon/contracts';
import { IconButton } from '@/fsd/shared/ui/icon-button/icon-button';
import type {
    LearningBlockLabels,
    LearningBlockVariant,
    LearningBlockViewProps,
} from '../../types';
import { LearningBlockView } from '../learning-block-view/learning-block-view';
import { namedExerciseLabels } from '../../lib/named-exercise-labels';
import styles from './learning-exercise-set.module.css';

export interface LearningExerciseEntry {
    block: ExerciseLearningBlock;
    options?:
        Omit<Partial<LearningBlockViewProps>, 'block' | 'labels'> | undefined;
    key?: string | undefined;
}
interface SetProps {
    entries: LearningExerciseEntry[];
    labels: LearningBlockLabels;
    title?: string | undefined;
    variant?: LearningBlockVariant | undefined;
    accented?: boolean | undefined;
    hideHeading?: boolean | undefined;
    scope?: string | undefined;
    headingActions?: ReactNode;
    headingLeading?: ReactNode;
}

/** A visual collection only: each question retains its own identity and private history. */
export function LearningExerciseSet({
    entries,
    labels,
    title,
    variant = 'learner',
    accented = true,
    hideHeading,
    scope,
    headingActions,
    headingLeading,
}: SetProps) {
    const [expanded, setExpanded] = useState<Record<string, boolean>>({});
    const [command, setCommand] = useState({ open: false, at: 0 });
    const allExpanded = entries.every((entry) => expanded[entry.block.id]);
    const preview = variant === 'compact' || variant === 'review';
    function toggleAll() {
        const open = !allExpanded;
        setExpanded(
            Object.fromEntries(entries.map((entry) => [entry.block.id, open])),
        );

        setCommand((previous) => ({ open, at: previous.at + 1 }));
    }

    function changeExpansion(id: string, open: boolean) {
        setExpanded((previous) => ({ ...previous, [id]: open }));
    }

    const className = [
        styles.root,
        accented && !preview ? styles.accented : undefined,
        preview ? styles.preview : undefined,
    ]
        .filter(Boolean)
        .join(' ');
    const label = title ?? namedExerciseLabels(labels.locale).exerciseSet;
    const toggleLabel = allExpanded
        ? (labels.collapseAll ?? labels.collapse ?? labels.hideAnswer)
        : (labels.expandAll ?? labels.expand ?? labels.showAnswer);
    const shown = variant === 'compact' ? entries.slice(0, 2) : entries;
    const more = entries.length - shown.length;

    const toggle = !preview && entries.length > 1 && (
        <IconButton label={toggleLabel} size='small' onClick={toggleAll}>
            {allExpanded ? (
                <ChevronsDownUp size={16} />
            ) : (
                <ChevronsUpDown size={16} />
            )}
        </IconButton>
    );

    return (
        <section
            className={className}
            data-block-family='exercise'
            aria-label={label}
        >
            {!hideHeading ? (
                <header className={styles.heading}>
                    {headingLeading}
                    <ListChecks size={16} aria-hidden='true' />
                    <h3 lang={labels.locale}>{label}</h3>
                    <span className={styles.spacer} />
                    {toggle}
                    {headingActions}
                </header>
            ) : null}
            {hideHeading && toggle && (
                <div className={styles.controls}>{toggle}</div>
            )}
            <div className={styles.items} lang={labels.locale}>
                {shown.map((entry, index) => (
                    <ExerciseSetItem
                        key={entry.key ?? entry.block.id}
                        entry={entry}
                        index={index}
                        numbered={shown.length > 1}
                        command={command}
                        variant={variant}
                        labels={labels}
                        scope={scope}
                        onExpansion={changeExpansion}
                    />
                ))}
            </div>
            {more ? <p className={styles.metadata}>+ {more}</p> : null}
        </section>
    );
}

function ExerciseSetItem({
    entry,
    index,
    numbered,
    command,
    variant,
    labels,
    scope,
    onExpansion,
}: {
    entry: LearningExerciseEntry;
    index: number;
    numbered: boolean;
    command: { open: boolean; at: number };
    variant: LearningBlockVariant;
    labels: LearningBlockLabels;
    scope?: string | undefined;
    onExpansion: (id: string, open: boolean) => void;
}) {
    const heading =
        entry.options?.headingTitle ??
        entry.block.title ??
        labels.kinds.exercise;

    function change(open: boolean) {
        onExpansion(entry.block.id, open);
        entry.options?.onExpansionChange?.(open);
    }

    return (
        <LearningBlockView
            {...entry.options}
            block={entry.block}
            labels={labels}
            scope={scope}
            variant={variant}
            hideHeading
            accented={false}
            headingTitle={numbered ? `${heading} ${index + 1}` : heading}
            exerciseIndex={index + 1}
            expandAll={command}
            onExpansionChange={change}
        />
    );
}
