import type { Locale } from '../config';

// Keep this small catalog available even when the root locale provider fails.
export const routeRecoveryMessages = {
    en: {
        title: 'This page could not be displayed',
        retry: 'Try again',
        loading: 'Loading page…',
    },
    es: {
        title: 'No se pudo mostrar esta página',
        retry: 'Volver a intentar',
        loading: 'Cargando la página…',
    },
    fr: {
        title: 'Impossible d’afficher cette page',
        retry: 'Réessayer',
        loading: 'Chargement de la page…',
    },
    ru: {
        title: 'Не удалось показать страницу',
        retry: 'Попробовать снова',
        loading: 'Загрузка страницы…',
    },
} satisfies Record<Locale, { title: string; retry: string; loading: string }>;
