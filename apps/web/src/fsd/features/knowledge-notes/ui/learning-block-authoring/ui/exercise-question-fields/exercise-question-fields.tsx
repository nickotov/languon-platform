'use client';

import { useId, useState } from 'react';
import {
    getExerciseActivity,
    type ExerciseLearningBlock,
    type LearningBlock,
} from '@languon/contracts';
import { isLocale } from '@/fsd/shared/i18n';
import { Button, Textarea } from '@/fsd/shared/ui';
import type { BlockFormDraft } from '../../../../hooks/use-block-form-draft';
import type { BlockAuthoringLabels } from '../../block-labels';
import { ExerciseSourcePicker } from '../exercise-source-picker/exercise-source-picker';
import { ExerciseChoices } from './ui/exercise-choices/exercise-choices';
import { exerciseQuestionCopy } from './exercise-question-copy';
import styles from './exercise-question-fields.module.css';

export function ExerciseQuestionFields({
    block,
    draft,
    labels,
    sources,
    grouped,
}: {
    block: ExerciseLearningBlock | undefined;
    draft: BlockFormDraft;
    labels: BlockAuthoringLabels;
    sources: LearningBlock[];
    grouped: boolean;
}) {
    const [converted, setConverted] = useState(false);
    const locked = block?.semantics !== undefined && !converted;
    const formats = labels.view.exerciseKinds;
    const format = draft.format;
    const language = labels.view.locale ?? 'en';
    const locale = isLocale(language) ? language : 'en';
    const copy = exerciseQuestionCopy(locale);
    const activity =
        block?.semantics && getExerciseActivity(block.semantics.activity.id);
    const formatId = useId();
    const issue = draft.issuePath;
    function convert() {
        setConverted(true);
        draft.markChanged();
    }

    function renderField(name: string, protectedField = true) {
        const field = draft.definition.fields.find(
            (item) => item.name === name,
        );

        if (!field) {
            return null;
        }

        const label = labels.field(field.label);
        const value = field.value ?? '';
        if (locked && protectedField) {
            return (
                <>
                    <input type='hidden' name={name} value={value} />
                    {value && (
                        <div className={styles.readonly}>
                            <span className={styles.label}>{label}</span>
                            <p className={styles.reading}>{value}</p>
                        </div>
                    )}
                </>
            );
        }

        const invalid =
            issue === name ||
            (name === 'gapText' &&
                (issue?.startsWith('parts') ||
                    (issue === '' && format === 'fill-in-the-blank'))) ||
            (name === 'acceptedAnswers' &&
                issue?.startsWith('acceptedAnswers.'));
        const error =
            name === 'acceptedAnswers'
                ? copy.acceptedAnswers
                : name === 'gapText'
                  ? copy.gap
                  : copy.enterText;

        return (
            <Textarea
                name={name}
                label={label}
                defaultValue={value}
                rows={2}
                maxLength={
                    name === 'gapText' || name === 'acceptedAnswers'
                        ? undefined
                        : 8000
                }
                className={styles.prose}
                {...(invalid ? { error } : {})}
            />
        );
    }

    return (
        <div className={styles.fields}>
            {block?.semantics && (
                <input
                    type='hidden'
                    name='exerciseKind'
                    value={locked ? 'named' : 'custom'}
                />
            )}
            {renderField('question')}
            {locked && activity && (
                <div className={styles.activity}>
                    <strong>{activity.locales[locale].name}</strong>
                    <details className={styles.convert}>
                        <summary>{copy.convert}</summary>
                        <p>{copy.conversion}</p>
                        <Button
                            type='button'
                            size='compact'
                            variant='secondary'
                            onClick={convert}
                        >
                            {copy.convert}
                        </Button>
                    </details>
                </div>
            )}
            {locked && block ? (
                <>
                    <input type='hidden' name='format' value={format} />
                    {!grouped && (
                        <span className={styles.label}>
                            {formats?.[block.format]}
                        </span>
                    )}
                </>
            ) : (
                <div className={styles.format}>
                    <label htmlFor={formatId} className={styles.label}>
                        {labels.field('Answer format')}
                    </label>
                    <select
                        id={formatId}
                        name='format'
                        className={styles.select}
                        defaultValue={format}
                    >
                        <option value='free-text'>
                            {labels.field('Free text')}
                        </option>
                        <option value='multiple-choice'>
                            {labels.field('Multiple choice')}
                        </option>
                        <option value='fill-in-the-blank'>
                            {labels.field('Fill in the blank')}
                        </option>
                    </select>
                </div>
            )}
            <fieldset
                className={styles.formatFields}
                hidden={format !== 'multiple-choice'}
                disabled={format !== 'multiple-choice'}
            >
                <ExerciseChoices
                    block={block}
                    locked={locked}
                    labels={labels}
                    onCount={draft.count}
                    issue={issue}
                />
            </fieldset>
            <fieldset
                className={styles.formatFields}
                hidden={format !== 'fill-in-the-blank'}
                disabled={format !== 'fill-in-the-blank'}
            >
                {renderField('gapText')}
            </fieldset>
            {renderField('referenceAnswer')}
            <fieldset
                className={styles.formatFields}
                hidden={format !== 'free-text'}
                disabled={format !== 'free-text'}
            >
                {!locked ||
                (block?.format === 'free-text' &&
                    block.acceptedAnswers?.length) ? (
                    <details
                        className={styles.detail}
                        open={
                            block?.format === 'free-text' &&
                            block.acceptedAnswers?.length
                                ? true
                                : undefined
                        }
                    >
                        <summary>
                            {labels.field(
                                'Other accepted answers (one per line)',
                            )}
                        </summary>
                        {renderField('acceptedAnswers')}
                    </details>
                ) : null}
            </fieldset>
            {renderField('explanation', false)}
            <details
                className={styles.detail}
                open={block?.hint ? true : undefined}
            >
                <summary>
                    {block?.hint ? labels.field('Hint') : copy.addHint}
                </summary>
                {renderField('hint', false)}
            </details>
            <ExerciseSourcePicker
                sources={sources}
                labels={labels}
                initial={block?.source}
                readOnly={locked}
                invalid={Boolean(issue?.startsWith('source'))}
            />
            {(!locked || block?.evaluationCriteria) && (
                <details
                    className={styles.detail}
                    open={block?.evaluationCriteria ? true : undefined}
                >
                    <summary>
                        {labels.field('Evaluation guidance (optional)')}
                    </summary>
                    {renderField('evaluationCriteria')}
                </details>
            )}
        </div>
    );
}
