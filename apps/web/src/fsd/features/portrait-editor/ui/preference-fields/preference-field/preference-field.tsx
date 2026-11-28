'use client';
import { RadioGroup } from '@/fsd/shared/ui';
import type { Locale } from '@/fsd/shared/i18n';
import {
    TONES,
    LENGTHS,
    WORDINGS,
    ORDERS,
    AGE_RANGES,
} from '../../../lib/options';
import { labels } from '../../../lib/copy';
import type { PreferenceKey } from '../types';
export function PreferenceField({
    field,
    value,
    onChange,
    locale,
    disabled = false,
}: {
    field: PreferenceKey;
    value: string | undefined;
    onChange: (field: PreferenceKey, value: string) => void;
    locale: Locale;
    disabled?: boolean;
}) {
    const text = labels[locale];
    const definitions = {
        tone: {
            label: text.tone,
            options: TONES,
        },
        detail: {
            label: text.explanationLength,
            options: LENGTHS,
        },
        wording: {
            label: text.wording,
            options: WORDINGS,
        },
        approach: {
            label: text.examplesOrTheory,
            options: ORDERS,
        },
        ageRange: { label: text.age, options: AGE_RANGES },
    };
    const definition = definitions[field];
    const options = [
        ...definition.options.map((option) => ({
            value: option.value,
            label: option.label[locale],
        })),
        { value: '', label: text.preference },
    ];
    const description = field === 'ageRange' ? text.ageDescription : undefined;
    const descriptionProps = description ? { description } : {};
    function handleChange(next: string) {
        onChange(field, next);
    }

    return (
        <RadioGroup
            label={definition.label}
            {...descriptionProps}
            options={options}
            value={value ?? ''}
            onChange={handleChange}
            disabled={disabled}
            orientation='horizontal'
            size='sm'
        />
    );
}
