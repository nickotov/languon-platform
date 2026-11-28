import type { Locale } from '@/fsd/shared/i18n';
import { labels } from './copy';

export function listCopy(
    field: 'goals' | 'accommodations' | 'hobbies',
    locale: Locale,
) {
    const text = labels[locale];
    const definitions = {
        goals: {
            legend: text.goalPrompt,
            label: text.customGoal,
            placeholder: text.goalExample,
        },
        accommodations: {
            legend: text.accommodationsPrompt,
            label: text.customAccommodation,
            placeholder: text.accommodationExample,
        },
        hobbies: {
            legend: text.hobbiesPrompt,
            label: text.customInterest,
            placeholder: text.interestExample,
        },
    };

    return definitions[field];
}
