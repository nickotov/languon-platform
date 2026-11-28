import type { Locale } from '@/fsd/shared/i18n';
const values = {
    done: { en: 'Done', ru: 'Готово', es: 'Listo', fr: 'Terminé' },
    saveVocabulary: {
        en: 'Save to dictionary',
        ru: 'Сохранить в словарь',
        es: 'Guardar en diccionario',
        fr: 'Enregistrer dans un dictionnaire',
    },
    saveText: {
        en: 'Save to Texts',
        ru: 'Сохранить в Тексты',
        es: 'Guardar en Textos',
        fr: 'Enregistrer dans Textes',
    },
    insert: {
        en: 'Insert from library',
        ru: 'Вставить из библиотеки',
        es: 'Insertar desde biblioteca',
        fr: 'Insérer depuis la bibliothèque',
    },
    dictionary: {
        en: 'Dictionary',
        ru: 'Словарь',
        es: 'Diccionario',
        fr: 'Dictionnaire',
    },
    text: { en: 'Text', ru: 'Текст', es: 'Texto', fr: 'Texte' },
    destination: {
        en: 'Destination',
        ru: 'Куда сохранить',
        es: 'Destino',
        fr: 'Destination',
    },
    fresh: {
        en: 'Create new',
        ru: 'Создать новый',
        es: 'Crear nuevo',
        fr: 'Créer un élément',
    },
    existing: {
        en: 'Extend existing',
        ru: 'Дополнить существующий',
        es: 'Ampliar existente',
        fr: 'Compléter un élément',
    },
    name: { en: 'Name', ru: 'Название', es: 'Nombre', fr: 'Nom' },
    preview: {
        en: 'Preview',
        ru: 'Предпросмотр',
        es: 'Vista previa',
        fr: 'Aperçu',
    },
    commit: { en: 'Save', ru: 'Сохранить', es: 'Guardar', fr: 'Enregistrer' },
    cancel: { en: 'Cancel', ru: 'Отмена', es: 'Cancelar', fr: 'Annuler' },
    select: {
        en: 'Select an item',
        ru: 'Выберите элемент',
        es: 'Selecciona un elemento',
        fr: 'Sélectionnez un élément',
    },
    more: {
        en: 'Load more',
        ru: 'Загрузить ещё',
        es: 'Cargar más',
        fr: 'Charger plus',
    },
    folder: {
        en: 'Text folder',
        ru: 'Папка текстов',
        es: 'Carpeta de textos',
        fr: 'Dossier de textes',
    },
    independent: {
        en: 'Standalone texts',
        ru: 'Отдельные тексты',
        es: 'Textos independientes',
        fr: 'Textes indépendants',
    },
    error: {
        en: 'Unable to complete this action. Check your selection and preview again.',
        ru: 'Не удалось выполнить действие. Проверьте выбор и повторите предпросмотр.',
        es: 'No se pudo completar. Revisa la selección y vuelve a previsualizar.',
        fr: 'Impossible de terminer. Vérifiez la sélection et relancez l’aperçu.',
    },
    saved: {
        en: 'Independent copy saved.',
        ru: 'Независимая копия сохранена.',
        es: 'Copia independiente guardada.',
        fr: 'Copie indépendante enregistrée.',
    },
    selected: {
        en: 'Select entries',
        ru: 'Выберите карточки',
        es: 'Seleccionar entradas',
        fr: 'Sélectionner des entrées',
    },
    language: {
        en: 'Translation language',
        ru: 'Язык перевода',
        es: 'Idioma de traducción',
        fr: 'Langue de traduction',
    },
    prepared: {
        en: 'Saves an independent copy of prepared content. No AI generation is required.',
        ru: 'Сохраняется независимая копия готового содержимого. Генерация ИИ не требуется.',
        es: 'Guarda una copia independiente del contenido preparado. No requiere generación de IA.',
        fr: 'Enregistre une copie indépendante du contenu préparé. Aucune génération par IA.',
    },
    empty: {
        en: 'No available items.',
        ru: 'Нет доступных элементов.',
        es: 'No hay elementos disponibles.',
        fr: 'Aucun élément disponible.',
    },
    insertSelected: {
        en: 'Insert',
        ru: 'Вставить',
        es: 'Insertar',
        fr: 'Insérer',
    },
};

export type LibraryLabels = { [Key in keyof typeof values]: string };
export function libraryLabels(locale: Locale): LibraryLabels {
    return Object.fromEntries(
        Object.entries(values).map(([key, words]) => [key, words[locale]]),
    ) as LibraryLabels;
}
