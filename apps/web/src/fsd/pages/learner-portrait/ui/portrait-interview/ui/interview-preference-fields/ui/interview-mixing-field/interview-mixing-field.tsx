'use client';

import type { ChangeEvent } from 'react';
import {
    interviewText,
    type InterviewLocale,
} from '../../../../../../lib/interview-copy';
import { InterviewChoice } from '../../../../interview-choice/interview-choice';
import styles from '../../../../../styles/portrait-interview-common.module.css';

export function InterviewMixingField({
    locale,
    value,
    onChange,
}: {
    locale: InterviewLocale;
    value: string;
    onChange(value: string): void;
}) {
    function select(event: ChangeEvent<HTMLInputElement>) {
        onChange(event.target.value);
    }

    const choices = [
        {
            value: 'mixed-language: sometimes',
            label: {
                en: 'Sometimes',
                ru: 'Иногда',
                fr: 'Parfois',
                es: 'A veces',
            }[locale],
        },
        {
            value: 'mixed-language: helpful',
            label: { en: 'Yes', ru: 'Да', fr: 'Oui', es: 'Sí' }[locale],
        },
        {
            value: 'mixed-language: avoid',
            label: { en: 'No', ru: 'Нет', fr: 'Non', es: 'No' }[locale],
        },
        {
            value: '',
            label: interviewText(locale, 'unknown'),
        },
    ];

    return (
        <fieldset className={styles.fieldset}>
            <legend>
                {
                    {
                        en: 'Are mixed-language explanations helpful?',
                        ru: 'Полезны ли объяснения на нескольких языках?',
                        fr: 'Les explications multilingues sont-elles utiles ?',
                        es: '¿Ayudan las explicaciones en varios idiomas?',
                    }[locale]
                }
            </legend>
            <div className={styles.fieldChoices}>
                {choices.map((choice) => (
                    <InterviewChoice
                        key={choice.value}
                        label={choice.label}
                        name='mixed-language'
                        value={choice.value}
                        checked={value === choice.value}
                        onChange={select}
                    />
                ))}
            </div>
        </fieldset>
    );
}
