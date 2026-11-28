import type { Locale } from '@/fsd/shared/i18n';
const values = {
    done: { en: 'Done', ru: 'Готово', es: 'Listo', fr: 'Terminé' },
    title: {
        en: 'Copy blocks to a note',
        ru: 'Копировать блоки в документ',
        es: 'Copiar bloques a una nota',
        fr: 'Copier des blocs dans une note',
    },
    select: {
        en: 'Select blocks (up to 50)',
        ru: 'Выберите блоки (до 50)',
        es: 'Selecciona bloques (hasta 50)',
        fr: 'Sélectionnez les blocs (50 maximum)',
    },
    destination: {
        en: 'Destination note',
        ru: 'Документ назначения',
        es: 'Nota de destino',
        fr: 'Note de destination',
    },
    branch: {
        en: 'Destination working draft',
        ru: 'Черновик назначения',
        es: 'Borrador de destino',
        fr: 'Brouillon de destination',
    },
    choose: {
        en: 'Choose a note',
        ru: 'Выберите документ',
        es: 'Elige una nota',
        fr: 'Choisissez une note',
    },
    draft: { en: 'Draft', ru: 'Черновик', es: 'Borrador', fr: 'Brouillon' },
    version: { en: 'version', ru: 'версия', es: 'versión', fr: 'version' },
    more: {
        en: 'Load more notes',
        ru: 'Загрузить ещё документы',
        es: 'Cargar más notas',
        fr: 'Charger plus de notes',
    },
    preview: {
        en: 'Preview',
        ru: 'Предпросмотр',
        es: 'Vista previa',
        fr: 'Aperçu',
    },
    apply: { en: 'Copy', ru: 'Копировать', es: 'Copiar', fr: 'Copier' },
    cancel: { en: 'Cancel', ru: 'Отмена', es: 'Cancelar', fr: 'Annuler' },
    copied: {
        en: 'Copied independently into the destination draft. Save that note to publish.',
        ru: 'Независимая копия добавлена в черновик. Сохраните документ для публикации.',
        es: 'Copia independiente añadida al borrador de destino. Guarda esa nota para publicar.',
        fr: 'Copie indépendante ajoutée au brouillon de destination. Enregistrez cette note pour publier.',
    },
    error: {
        en: 'The source or destination changed, or copying is unavailable. Preview again or retry the same copy.',
        ru: 'Источник или назначение изменились либо копирование недоступно. Повторите предпросмотр или ту же операцию.',
        es: 'El origen o destino cambió, o no se puede copiar. Vuelve a previsualizar o reintenta la misma copia.',
        fr: 'La source ou la destination a changé, ou la copie est indisponible. Relancez l’aperçu ou réessayez la même copie.',
    },
    selectedCount: {
        en: 'Selected blocks',
        ru: 'Выбранные блоки',
        es: 'Bloques seleccionados',
        fr: 'Blocs sélectionnés',
    },
    dependencies: {
        en: 'Linked source blocks included',
        ru: 'Добавленные связанные источники',
        es: 'Fuentes vinculadas incluidas',
        fr: 'Sources liées incluses',
    },
    media: {
        en: 'Uploaded audio assets copied independently',
        ru: 'Независимые копии загруженного аудио',
        es: 'Archivos de audio copiados de forma independiente',
        fr: 'Audios importés copiés indépendamment',
    },
};

export function blockCopyLabels(locale: Locale) {
    return Object.fromEntries(
        Object.entries(values).map(([key, labels]) => [key, labels[locale]]),
    ) as Record<keyof typeof values, string>;
}

export type BlockCopyLabels = ReturnType<typeof blockCopyLabels>;
