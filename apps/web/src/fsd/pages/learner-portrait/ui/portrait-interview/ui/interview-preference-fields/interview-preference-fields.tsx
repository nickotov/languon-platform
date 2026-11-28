'use client';

import type { ChangeEvent } from 'react';
import { type InterviewLocale } from '../../../../lib/interview-copy';
import { InterviewChoice } from '../../interview-choice/interview-choice';
import styles from '../../../styles/portrait-interview-common.module.css';

const dimensions = [
    {
        key: 'tone',
        labels: { en: 'Tone', ru: 'Тон', fr: 'Ton', es: 'Tono' },
        values: [
            { en: 'Friendly', ru: 'Дружелюбный', fr: 'Amical', es: 'Amable' },
            {
                en: 'Balanced',
                ru: 'Сбалансированный',
                fr: 'Équilibré',
                es: 'Equilibrado',
            },
            { en: 'Formal', ru: 'Формальный', fr: 'Formel', es: 'Formal' },
        ],
    },
    {
        key: 'detail',
        labels: {
            en: 'Explanation length',
            ru: 'Подробность',
            fr: 'Longueur',
            es: 'Extensión',
        },
        values: [
            { en: 'Concise', ru: 'Кратко', fr: 'Concis', es: 'Conciso' },
            { en: 'Detailed', ru: 'Подробно', fr: 'Détaillé', es: 'Detallado' },
        ],
    },
    {
        key: 'wording',
        labels: {
            en: 'Wording',
            ru: 'Сложность языка',
            fr: 'Vocabulaire',
            es: 'Vocabulario',
        },
        values: [
            { en: 'Simple', ru: 'Простой', fr: 'Simple', es: 'Sencillo' },
            {
                en: 'Balanced',
                ru: 'Сбалансированный',
                fr: 'Équilibré',
                es: 'Equilibrado',
            },
            {
                en: 'Academic',
                ru: 'Академический',
                fr: 'Académique',
                es: 'Académico',
            },
        ],
    },
    {
        key: 'approach',
        labels: {
            en: 'Examples or theory',
            ru: 'Примеры или теория',
            fr: 'Exemples ou théorie',
            es: 'Ejemplos o teoría',
        },
        values: [
            {
                en: 'Examples first',
                ru: 'Сначала примеры',
                fr: 'Exemples d’abord',
                es: 'Ejemplos primero',
            },
            {
                en: 'Theory first',
                ru: 'Сначала теория',
                fr: 'Théorie d’abord',
                es: 'Teoría primero',
            },
            {
                en: 'Balanced',
                ru: 'Сбалансированно',
                fr: 'Équilibré',
                es: 'Equilibrado',
            },
        ],
    },
];

export function InterviewPreferenceFields({
    locale,
    values,
    onChange,
}: {
    locale: InterviewLocale;
    values: Record<string, string>;
    onChange(values: Record<string, string>): void;
}) {
    function select(event: ChangeEvent<HTMLInputElement>) {
        onChange({ ...values, [event.target.name]: event.target.value });
    }

    return (
        <div className={styles.preferenceFields}>
            {dimensions.map((dimension) => (
                <fieldset key={dimension.key} className={styles.fieldset}>
                    <legend>{dimension.labels[locale]}</legend>
                    <div className={styles.fieldChoices}>
                        {dimension.values.map((labels) => (
                            <InterviewChoice
                                key={labels.en}
                                label={labels[locale]}
                                name={dimension.key}
                                value={`${dimension.key}: ${labels.en}`}
                                checked={
                                    values[dimension.key] ===
                                    `${dimension.key}: ${labels.en}`
                                }
                                onChange={select}
                            />
                        ))}
                    </div>
                </fieldset>
            ))}
        </div>
    );
}
