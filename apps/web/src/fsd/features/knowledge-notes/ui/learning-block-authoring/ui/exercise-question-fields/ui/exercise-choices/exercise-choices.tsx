'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ExerciseLearningBlock } from '@languon/contracts';
import { Textarea } from '@/fsd/shared/ui';
import { isLocale } from '@/fsd/shared/i18n';
import type { BlockAuthoringLabels } from '../../../../block-labels';
import { exerciseQuestionCopy } from '../../exercise-question-copy';
import styles from './exercise-choices.module.css';

type Choice = { id: string; text: string };
const emptyChoice = (): Choice => ({ id: crypto.randomUUID(), text: '' });

export function ExerciseChoices({
    block,
    locked,
    labels,
    onCount,
    issue,
}: {
    block: ExerciseLearningBlock | undefined;
    locked: boolean;
    labels: BlockAuthoringLabels;
    onCount(name: string, length: number): void;
    issue: string | null;
}) {
    const initial = block?.format === 'multiple-choice' ? block : undefined;
    const [choices, setChoices] = useState(
        () => initial?.choices ?? [emptyChoice(), emptyChoice()],
    );
    const [correct, setCorrect] = useState(initial?.correctChoiceId ?? '');
    const locale = labels.view.locale ?? 'en';
    const copy = exerciseQuestionCopy(isLocale(locale) ? locale : 'en');

    function add() {
        const next = [...choices, emptyChoice()];
        setChoices(next);
        onCount('choices', next.length);
    }

    function remove(id: string) {
        const next = choices.filter((choice) => choice.id !== id);
        setChoices(next);
        if (correct === id) {
            setCorrect('');
        }

        onCount('choices', next.length);
    }

    return (
        <fieldset className={styles.choices}>
            <legend className={styles.label}>
                {labels.field('Multiple-choice answers')}
            </legend>
            {locked && (
                <input type='hidden' name='correctChoiceId' value={correct} />
            )}
            {choices.map((choice, index) => {
                const name = labels.field('Choice') + ' ' + (index + 1);
                const correctName = copy.correctChoice + ' · ' + name;
                function select() {
                    setCorrect(choice.id);
                }

                function removeChoice() {
                    remove(choice.id);
                }

                const invalidText = issue === 'choices.' + index + '.text';

                return (
                    <div className={styles.choice} key={choice.id}>
                        <input
                            type='hidden'
                            name={'choices.' + index + '.id'}
                            value={choice.id}
                        />
                        {locked ? (
                            <>
                                <p className={styles.reading}>{choice.text}</p>
                                <input
                                    type='hidden'
                                    name={'choices.' + index + '.text'}
                                    value={choice.text}
                                />
                                {correct === choice.id && (
                                    <span className={styles.key}>
                                        {copy.correctChoice}
                                    </span>
                                )}
                            </>
                        ) : (
                            <>
                                <Textarea
                                    name={'choices.' + index + '.text'}
                                    label={name}
                                    rows={1}
                                    className={styles.prose}
                                    defaultValue={choice.text}
                                    maxLength={2000}
                                    {...(invalidText
                                        ? { error: copy.enterText }
                                        : {})}
                                />
                                <div className={styles.choiceActions}>
                                    <label className={styles.radio}>
                                        <input
                                            type='radio'
                                            name='correctChoiceId'
                                            value={choice.id}
                                            checked={correct === choice.id}
                                            onChange={select}
                                            aria-label={correctName}
                                            aria-invalid={
                                                issue === 'correctChoiceId' ||
                                                undefined
                                            }
                                        />
                                        {copy.correctChoice}
                                    </label>
                                    <button
                                        type='button'
                                        className={styles.icon}
                                        aria-label={
                                            labels.remove + ' · ' + name
                                        }
                                        onClick={removeChoice}
                                        disabled={choices.length <= 2}
                                    >
                                        <Trash2 size={16} aria-hidden />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                );
            })}
            {issue === 'correctChoiceId' && (
                <p role='alert' className={styles.error}>
                    {copy.selectAnswer}
                </p>
            )}
            {!locked && choices.length < 12 && (
                <button className={styles.link} type='button' onClick={add}>
                    <Plus size={16} aria-hidden />
                    {copy.addChoice}
                </button>
            )}
        </fieldset>
    );
}
