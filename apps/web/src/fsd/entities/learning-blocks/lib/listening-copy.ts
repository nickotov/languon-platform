import {
    defaultLocale,
    isLocale,
    type LocalizedValue,
} from '@/fsd/shared/i18n';

const copy = {
    en: {
        evidence: 'Hear the evidence',
        replay: 'Play excerpt',
        missing: 'Missing',
        replace: 'Replace',
        extra: 'Extra',
        gap: 'Gap',
    },
    ru: {
        evidence: 'Прослушать подтверждение',
        replay: 'Слушать фрагмент',
        missing: 'Пропущено',
        replace: 'Заменить',
        extra: 'Лишнее',
        gap: 'Пропуск',
    },
    fr: {
        evidence: 'Réécouter le passage utile',
        replay: 'Écouter l’extrait',
        missing: 'Manquant',
        replace: 'Remplacer',
        extra: 'En trop',
        gap: 'Blanc',
    },
    es: {
        evidence: 'Escuchar la evidencia',
        replay: 'Escuchar el fragmento',
        missing: 'Falta',
        replace: 'Sustituir',
        extra: 'Sobra',
        gap: 'Hueco',
    },
} satisfies LocalizedValue<
    Record<
        'evidence' | 'replay' | 'missing' | 'replace' | 'extra' | 'gap',
        string
    >
>;

export function listeningCopy(locale: string | undefined) {
    return copy[locale && isLocale(locale) ? locale : defaultLocale];
}
