import type { Locale } from '@/fsd/shared/i18n';
import {
    defaultAuthoringLabels,
    type BlockAuthoringLabels,
} from './block-labels';

// Small feature-owned vocabulary follows knowledgeProposalLabels, including forms.
const words: Record<string, Record<Exclude<Locale, 'en'>, string>> = {
    'Close editor': {
        ru: 'Закрыть редактор',
        es: 'Cerrar el editor',
        fr: 'Fermer l’éditeur',
    },
    Close: { ru: 'Закрыть', es: 'Cerrar', fr: 'Fermer' },
    'Add a title': {
        ru: 'Добавить название',
        es: 'Añadir un título',
        fr: 'Ajouter un titre',
    },
    'Add to sheet': {
        ru: 'Добавить в лист',
        es: 'Añadir a la hoja',
        fr: 'Ajouter à la fiche',
    },
    'Apply to sheet': {
        ru: 'Применить к листу',
        es: 'Aplicar a la hoja',
        fr: 'Appliquer à la fiche',
    },
    'Close without applying changes?': {
        ru: 'Закрыть без применения изменений?',
        es: '¿Cerrar sin aplicar los cambios?',
        fr: 'Fermer sans appliquer les modifications ?',
    },
    'Keep editing': {
        ru: 'Продолжить правку',
        es: 'Seguir editando',
        fr: 'Continuer à modifier',
    },
    'Discard changes': {
        ru: 'Отбросить изменения',
        es: 'Descartar cambios',
        fr: 'Abandonner les modifications',
    },
    Languages: { ru: 'Языки', es: 'Idiomas', fr: 'Langues' },
    'Uses author credits': {
        ru: 'Использует кредиты автора',
        es: 'Usa créditos del autor',
        fr: 'Utilise les crédits de l’auteur',
    },
    'Edit vocabulary block': {
        ru: 'Редактирование словаря',
        es: 'Editar bloque de vocabulario',
        fr: 'Modifier le bloc de vocabulaire',
    },
    'Edit grammar block': {
        ru: 'Редактирование грамматики',
        es: 'Editar bloque de gramática',
        fr: 'Modifier le bloc de grammaire',
    },
    'Edit bilingual text block': {
        ru: 'Редактирование двуязычного текста',
        es: 'Editar bloque de texto bilingüe',
        fr: 'Modifier le bloc de texte bilingue',
    },
    'Edit audio block': {
        ru: 'Редактирование аудио',
        es: 'Editar bloque de audio',
        fr: 'Modifier le bloc audio',
    },
    'Edit video block': {
        ru: 'Редактирование видео',
        es: 'Editar bloque de vídeo',
        fr: 'Modifier le bloc vidéo',
    },
    'Edit exercises block': {
        ru: 'Редактирование упражнений',
        es: 'Editar bloque de ejercicios',
        fr: 'Modifier le bloc d’exercices',
    },

    'The original changed. Review every prepared translation before applying changes.':
        {
            ru: 'Оригинал изменён. Проверьте все подготовленные переводы перед применением изменений.',
            es: 'El original ha cambiado. Revisa todas las traducciones preparadas antes de aplicar los cambios.',
            fr: 'L’original a changé. Vérifiez toutes les traductions préparées avant d’appliquer les modifications.',
        },
    'Save to dictionary': {
        ru: 'Сохранить в словарь',
        es: 'Guardar en diccionario',
        fr: 'Enregistrer dans un dictionnaire',
    },
    'Save to Texts': {
        ru: 'Сохранить в Тексты',
        es: 'Guardar en Textos',
        fr: 'Enregistrer dans Textes',
    },
    Play: { ru: 'Воспроизвести', es: 'Reproducir', fr: 'Lire' },
    Stop: { ru: 'Остановить', es: 'Detener', fr: 'Arrêter' },
    Expand: { ru: 'Развернуть', es: 'Expandir', fr: 'Déplier' },
    Collapse: { ru: 'Свернуть', es: 'Contraer', fr: 'Replier' },
    Check: { ru: 'Проверить', es: 'Comprobar', fr: 'Vérifier' },
    'No recording prepared': {
        ru: 'Запись не подготовлена',
        es: 'Sin grabación preparada',
        fr: 'Aucun enregistrement préparé',
    },
    'Prepared translations': {
        ru: 'Подготовленные переводы',
        es: 'Traducciones preparadas',
        fr: 'Traductions préparées',
    },
    'Not answered': {
        ru: 'Нет ответа',
        es: 'Sin responder',
        fr: 'Sans réponse',
    },
    attempted: { ru: 'попыток', es: 'intentadas', fr: 'tentées' },
    'The tutor uses only the transcript and description you provide — it does not watch videos.':
        {
            ru: 'Помощник использует только предоставленные расшифровку и описание — он не смотрит видео.',
            es: 'El tutor utiliza solo la transcripción y descripción que proporcionas; no ve los vídeos.',
            fr: 'Le tuteur utilise uniquement la transcription et la description fournies ; il ne regarde pas les vidéos.',
        },
    'No transcript has been prepared.': {
        ru: 'Расшифровка не подготовлена.',
        es: 'No se ha preparado una transcripción.',
        fr: 'Aucune transcription préparée.',
    },
    Apply: { ru: 'Применить', es: 'Aplicar', fr: 'Appliquer' },
    'No recording yet. Add audio when you are ready.': {
        ru: 'Записи пока нет. Добавьте аудио, когда будете готовы.',
        es: 'Todavía no hay grabación. Añade audio cuando quieras.',
        fr: 'Pas encore d’enregistrement. Ajoutez un audio quand vous le souhaitez.',
    },
    Questions: { ru: 'Вопросы', es: 'Preguntas', fr: 'Questions' },

    'Expand editor': {
        ru: 'Развернуть редактор',
        es: 'Ampliar editor',
        fr: 'Agrandir l’éditeur',
    },
    'Collapse editor': {
        ru: 'Свернуть редактор',
        es: 'Reducir editor',
        fr: 'Réduire l’éditeur',
    },
    Entry: { ru: 'Слово', es: 'Entrada', fr: 'Entrée' },
    Item: { ru: 'Элемент', es: 'Elemento', fr: 'Élément' },
    questions: { ru: 'вопросов', es: 'preguntas', fr: 'questions' },
    'Expand all': {
        ru: 'Развернуть все',
        es: 'Expandir todo',
        fr: 'Tout déplier',
    },
    'Collapse all': {
        ru: 'Свернуть все',
        es: 'Contraer todo',
        fr: 'Tout replier',
    },
    'Show all translations': {
        ru: 'Показать все переводы',
        es: 'Mostrar todas las traducciones',
        fr: 'Afficher toutes les traductions',
    },
    'Hide all translations': {
        ru: 'Скрыть все переводы',
        es: 'Ocultar todas las traducciones',
        fr: 'Masquer toutes les traductions',
    },
    'Write here…': {
        ru: 'Напишите здесь…',
        es: 'Escribe aquí…',
        fr: 'Écrivez ici…',
    },
    'Keep at least one question in the set.': {
        ru: 'В наборе должен остаться хотя бы один вопрос.',
        es: 'El conjunto debe tener al menos una pregunta.',
        fr: 'Le groupe doit contenir au moins une question.',
    },
    'Add question': {
        ru: 'Добавить вопрос',
        es: 'Añadir pregunta',
        fr: 'Ajouter une question',
    },
    'Author’s description': {
        ru: 'Описание автора',
        es: 'Descripción del autor',
        fr: 'Description de l’auteur',
    },
    'Discard changes?': {
        ru: 'Отменить изменения?',
        es: '¿Descartar cambios?',
        fr: 'Abandonner les modifications ?',
    },
    'Your changes have not been applied to the sheet.': {
        ru: 'Изменения ещё не применены к листу.',
        es: 'Los cambios no se han aplicado a la hoja.',
        fr: 'Les modifications n’ont pas été appliquées à la feuille.',
    },
    Continue: { ru: 'Продолжить', es: 'Continuar', fr: 'Continuer' },
    Discard: { ru: 'Сбросить', es: 'Descartar', fr: 'Abandonner' },
    'Changes stay in this editor until you apply them.': {
        ru: 'Изменения останутся в редакторе, пока вы их не примените.',
        es: 'Los cambios se quedan aquí hasta que los apliques.',
        fr: 'Les modifications restent ici jusqu’à leur application.',
    },
    'No changes yet.': {
        ru: 'Пока нет изменений.',
        es: 'Sin cambios todavía.',
        fr: 'Aucune modification.',
    },
    'Check translation': {
        ru: 'Проверить перевод',
        es: 'Comprobar traducción',
        fr: 'Vérifier la traduction',
    },
    'Generate translation': {
        ru: 'Создать перевод',
        es: 'Generar traducción',
        fr: 'Générer la traduction',
    },
    'Checking with AI…': {
        ru: 'Проверяем с ИИ…',
        es: 'Comprobando con IA…',
        fr: 'Vérification avec l’IA…',
    },
    'AI checking failed. Your edits are kept.': {
        ru: 'Не удалось проверить с ИИ. Изменения сохранены.',
        es: 'No se pudo comprobar con IA. Se conservan tus cambios.',
        fr: 'Échec de la vérification. Vos modifications sont conservées.',
    },
    'Not enough credits. Your edits are kept.': {
        ru: 'Недостаточно кредитов. Изменения сохранены.',
        es: 'Créditos insuficientes. Se conservan tus cambios.',
        fr: 'Crédits insuffisants. Vos modifications sont conservées.',
    },
    'This field or its source changed. Check again before applying this suggestion.':
        {
            ru: 'Поле или источник изменились. Проверьте снова, прежде чем принять предложение.',
            es: 'El campo o su origen ha cambiado. Vuelve a comprobarlo antes de aceptar.',
            fr: 'Le champ ou sa source a changé. Vérifiez à nouveau avant d’accepter.',
        },
    'Check again': {
        ru: 'Проверить снова',
        es: 'Volver a comprobar',
        fr: 'Vérifier à nouveau',
    },
    Dismiss: { ru: 'Отклонить', es: 'Descartar', fr: 'Ignorer' },
    'Looks correct': {
        ru: 'Всё верно',
        es: 'Parece correcto',
        fr: 'Cela semble correct',
    },
    Current: { ru: 'Сейчас', es: 'Actual', fr: 'Actuel' },
    Suggested: { ru: 'Предложение', es: 'Sugerencia', fr: 'Suggestion' },
    Accept: { ru: 'Принять', es: 'Aceptar', fr: 'Accepter' },

    'Block settings': {
        ru: 'Настройки блока',
        es: 'Opciones del bloque',
        fr: 'Options du bloc',
    },
    'Select or drag block': {
        ru: 'Выбрать или перетащить блок',
        es: 'Seleccionar o arrastrar bloque',
        fr: 'Sélectionner ou déplacer le bloc',
    },
    'Prepared translation': {
        ru: 'Подготовленный перевод',
        es: 'Traducción preparada',
        fr: 'Traduction préparée',
    },
    'Add translation': {
        ru: 'Добавить перевод',
        es: 'Añadir traducción',
        fr: 'Ajouter une traduction',
    },
    Definition: { ru: 'Определение', es: 'Definición', fr: 'Définition' },
    'Hint source': {
        ru: 'Источник подсказки',
        es: 'Fuente de la pista',
        fr: 'Source de l’indice',
    },
    'Relevant passages for hints': {
        ru: 'Фрагменты для подсказок',
        es: 'Fragmentos para las pistas',
        fr: 'Passages pour les indices',
    },
    'Selected passages: {count}': {
        ru: 'Выбрано фрагментов: {count}',
        es: 'Fragmentos seleccionados: {count}',
        fr: 'Passages sélectionnés : {count}',
    },
    'Show full passage': {
        ru: 'Показать фрагмент полностью',
        es: 'Mostrar el fragmento completo',
        fr: 'Afficher le passage entier',
    },
    'Show less': {
        ru: 'Свернуть фрагмент',
        es: 'Mostrar menos',
        fr: 'Réduire le passage',
    },
    'Source unavailable': {
        ru: 'Источник недоступен',
        es: 'Fuente no disponible',
        fr: 'Source indisponible',
    },
    'Select at least one passage or unlink the source.': {
        ru: 'Выберите хотя бы один фрагмент или уберите источник.',
        es: 'Selecciona al menos un fragmento o desvincula la fuente.',
        fr: 'Sélectionnez au moins un passage ou retirez la source.',
    },
    'No linked source': {
        ru: 'Без связанного источника',
        es: 'Sin fuente vinculada',
        fr: 'Aucune source liée',
    },
    'Upload audio (WAV or MP3, up to 5 MiB)': {
        ru: 'Загрузить аудио (WAV или MP3, до 5 МиБ)',
        es: 'Subir audio (WAV o MP3, hasta 5 MiB)',
        fr: 'Importer un audio (WAV ou MP3, jusqu’à 5 Mio)',
    },
    'Audio upload failed. Use a WAV or MP3 file up to 5 MiB and try again.': {
        ru: 'Не удалось загрузить аудио. Выберите WAV или MP3 до 5 МиБ и повторите.',
        es: 'No se pudo subir el audio. Usa WAV o MP3 de hasta 5 MiB e inténtalo de nuevo.',
        fr: 'Échec de l’import audio. Utilisez un fichier WAV ou MP3 de 5 Mio maximum et réessayez.',
    },
    Video: { ru: 'Видео', es: 'Vídeo', fr: 'Vidéo' },
    Vocabulary: { ru: 'Словарь', es: 'Vocabulario', fr: 'Vocabulaire' },
    'Bilingual text': {
        ru: 'Двуязычный текст',
        es: 'Texto bilingüe',
        fr: 'Texte bilingue',
    },
    Audio: { ru: 'Аудио', es: 'Audio', fr: 'Audio' },
    Grammar: { ru: 'Грамматика', es: 'Gramática', fr: 'Grammaire' },
    Exercise: { ru: 'Упражнение', es: 'Ejercicio', fr: 'Exercice' },
    'Show answer': {
        ru: 'Показать ответ',
        es: 'Mostrar respuesta',
        fr: 'Afficher la réponse',
    },
    'Hide answer': {
        ru: 'Скрыть ответ',
        es: 'Ocultar respuesta',
        fr: 'Masquer la réponse',
    },
    'Try again': { ru: 'Попробовать снова', es: 'Reintentar', fr: 'Réessayer' },
    'Your answer': { ru: 'Ваш ответ', es: 'Tu respuesta', fr: 'Votre réponse' },
    'Check with AI': {
        ru: 'Проверить с ИИ',
        es: 'Comprobar con IA',
        fr: 'Vérifier avec l’IA',
    },
    Hint: { ru: 'Подсказка', es: 'Pista', fr: 'Indice' },
    'Show transcript': {
        ru: 'Показать расшифровку',
        es: 'Mostrar transcripción',
        fr: 'Afficher la transcription',
    },
    'Hide transcript': {
        ru: 'Скрыть расшифровку',
        es: 'Ocultar transcripción',
        fr: 'Masquer la transcription',
    },
    'Replay passage': {
        ru: 'Повторить фрагмент',
        es: 'Repetir fragmento',
        fr: 'Réécouter le passage',
    },
    Original: { ru: 'Оригинал', es: 'Original', fr: 'Original' },
    Bilingual: { ru: 'Двуязычный', es: 'Bilingüe', fr: 'Bilingue' },
    'Translation language': {
        ru: 'Язык перевода',
        es: 'Idioma de traducción',
        fr: 'Langue de traduction',
    },
    'Open video source': {
        ru: 'Открыть источник видео',
        es: 'Abrir fuente del vídeo',
        fr: 'Ouvrir la source vidéo',
    },
    'Media is unavailable': {
        ru: 'Медиа недоступно',
        es: 'Contenido multimedia no disponible',
        fr: 'Média indisponible',
    },
    Rule: { ru: 'Правило', es: 'Regla', fr: 'Règle' },
    'Formation / pattern': {
        ru: 'Образование / схема',
        es: 'Formación / patrón',
        fr: 'Formation / structure',
    },
    Examples: { ru: 'Примеры', es: 'Ejemplos', fr: 'Exemples' },
    'Common mistakes': {
        ru: 'Типичные ошибки',
        es: 'Errores frecuentes',
        fr: 'Erreurs fréquentes',
    },
    Incorrect: { ru: 'Неверно', es: 'Incorrecto', fr: 'Incorrect' },
    Correct: { ru: 'Верно', es: 'Correcto', fr: 'Correct' },
    'Add block': {
        ru: 'Добавить блок',
        es: 'Añadir bloque',
        fr: 'Ajouter un bloc',
    },
    Edit: { ru: 'Изменить', es: 'Editar', fr: 'Modifier' },
    Duplicate: { ru: 'Дублировать', es: 'Duplicar', fr: 'Dupliquer' },
    Delete: { ru: 'Удалить', es: 'Eliminar', fr: 'Supprimer' },
    'Move up': { ru: 'Выше', es: 'Subir', fr: 'Monter' },
    'Move down': { ru: 'Ниже', es: 'Bajar', fr: 'Descendre' },
    'Learner preview': {
        ru: 'Предпросмотр ученика',
        es: 'Vista del estudiante',
        fr: 'Aperçu apprenant',
    },
    Cancel: { ru: 'Отмена', es: 'Cancelar', fr: 'Annuler' },
    'Apply block': {
        ru: 'Применить блок',
        es: 'Aplicar bloque',
        fr: 'Appliquer le bloc',
    },
    'Add row': {
        ru: 'Добавить строку',
        es: 'Añadir fila',
        fr: 'Ajouter une ligne',
    },
    'Remove row': {
        ru: 'Убрать последнюю строку',
        es: 'Quitar última fila',
        fr: 'Retirer la dernière ligne',
    },
    'Copy block': {
        ru: 'Копировать блок',
        es: 'Copiar bloque',
        fr: 'Copier le bloc',
    },
    'Check the required fields, languages and answer settings.': {
        ru: 'Проверьте обязательные поля, языки и настройки ответа.',
        es: 'Comprueba los campos obligatorios, idiomas y respuestas.',
        fr: 'Vérifiez les champs requis, les langues et les réponses.',
    },
    'Upload or generate audio before inserting an audio block.': {
        ru: 'Перед вставкой аудиоблока загрузите или создайте аудио.',
        es: 'Sube o genera audio antes de insertar el bloque.',
        fr: 'Importez ou générez un audio avant d’insérer le bloc.',
    },
    Title: { ru: 'Название', es: 'Título', fr: 'Titre' },
    'Content language': {
        ru: 'Язык содержимого',
        es: 'Idioma del contenido',
        fr: 'Langue du contenu',
    },
    'YouTube link or HTTPS video URL': {
        ru: 'Ссылка YouTube или HTTPS-видео',
        es: 'Enlace de YouTube o vídeo HTTPS',
        fr: 'Lien YouTube ou vidéo HTTPS',
    },
    Example: { ru: 'Пример', es: 'Ejemplo', fr: 'Exemple' },
    Translation: { ru: 'Перевод', es: 'Traducción', fr: 'Traduction' },
    Why: { ru: 'Почему', es: 'Por qué', fr: 'Pourquoi' },
    'Vocabulary entries': {
        ru: 'Словарные карточки',
        es: 'Entradas de vocabulario',
        fr: 'Entrées de vocabulaire',
    },
    'Word or phrase': {
        ru: 'Слово или фраза',
        es: 'Palabra o frase',
        fr: 'Mot ou expression',
    },
    Pronunciation: {
        ru: 'Произношение',
        es: 'Pronunciación',
        fr: 'Prononciation',
    },
    'Example translation': {
        ru: 'Перевод примера',
        es: 'Traducción del ejemplo',
        fr: 'Traduction de l’exemple',
    },
    'Aligned passages': {
        ru: 'Сопоставленные фрагменты',
        es: 'Fragmentos alineados',
        fr: 'Passages alignés',
    },
    'Original passage': {
        ru: 'Исходный фрагмент',
        es: 'Fragmento original',
        fr: 'Passage original',
    },
    'Translated passage': {
        ru: 'Перевод фрагмента',
        es: 'Fragmento traducido',
        fr: 'Passage traduit',
    },
    'Speech source text': {
        ru: 'Текст озвучивания',
        es: 'Texto para la voz',
        fr: 'Texte à vocaliser',
    },
    'Transcript passages': {
        ru: 'Фрагменты расшифровки',
        es: 'Fragmentos de transcripción',
        fr: 'Passages de transcription',
    },
    Transcript: { ru: 'Расшифровка', es: 'Transcripción', fr: 'Transcription' },
    'Start seconds (optional)': {
        ru: 'Начало, секунды (необязательно)',
        es: 'Inicio en segundos (opcional)',
        fr: 'Début en secondes (facultatif)',
    },
    'End seconds (optional)': {
        ru: 'Конец, секунды (необязательно)',
        es: 'Fin en segundos (opcional)',
        fr: 'Fin en secondes (facultatif)',
    },
    Question: { ru: 'Вопрос', es: 'Pregunta', fr: 'Question' },
    'Reference answer': {
        ru: 'Образец ответа',
        es: 'Respuesta de referencia',
        fr: 'Réponse de référence',
    },
    'Why the answer is correct': {
        ru: 'Почему ответ верный',
        es: 'Por qué es correcta',
        fr: 'Pourquoi cette réponse est correcte',
    },
    'Evaluation guidance (optional)': {
        ru: 'Критерии проверки (необязательно)',
        es: 'Criterios de evaluación (opcional)',
        fr: 'Critères d’évaluation (facultatif)',
    },
    'Answer format': {
        ru: 'Формат ответа',
        es: 'Formato de respuesta',
        fr: 'Format de réponse',
    },
    'Free text': {
        ru: 'Свободный ответ',
        es: 'Texto libre',
        fr: 'Texte libre',
    },
    'Multiple choice': {
        ru: 'Выбор ответа',
        es: 'Opción múltiple',
        fr: 'Choix multiple',
    },
    'Fill in the blank': {
        ru: 'Заполнение пропусков',
        es: 'Completar huecos',
        fr: 'Texte à trous',
    },
    'Multiple-choice answers': {
        ru: 'Варианты ответа',
        es: 'Opciones de respuesta',
        fr: 'Choix de réponse',
    },
    Choice: { ru: 'Вариант', es: 'Opción', fr: 'Choix' },
    'Correct choice number': {
        ru: 'Номер верного варианта',
        es: 'Número de opción correcta',
        fr: 'Numéro du choix correct',
    },
    'Gap text — enclose answers in [[answer|alternative]]': {
        ru: 'Текст с пропусками: [[ответ|вариант]]',
        es: 'Texto con huecos: [[respuesta|alternativa]]',
        fr: 'Texte à trous : [[réponse|alternative]]',
    },
    'Other accepted answers (one per line)': {
        ru: 'Другие верные ответы (по одному в строке)',
        es: 'Otras respuestas válidas (una por línea)',
        fr: 'Autres réponses acceptées (une par ligne)',
    },
};

export function localizedBlockLabels(locale: Locale): BlockAuthoringLabels {
    function translate(label: string) {
        return locale === 'en' ? label : (words[label]?.[locale] ?? label);
    }

    const view = Object.fromEntries(
        Object.entries(defaultAuthoringLabels.view)
            .filter(([key]) => key !== 'kinds' && key !== 'exerciseKinds')
            .map(([key, value]) => [key, translate(value as string)]),
    );
    const kinds = Object.fromEntries(
        Object.entries(defaultAuthoringLabels.view.kinds).map(
            ([key, value]) => [key, translate(value)],
        ),
    );
    const actions = Object.fromEntries(
        Object.entries(defaultAuthoringLabels)
            .filter(([key]) => !['view', 'field'].includes(key))
            .map(([key, value]) => [key, translate(value as string)]),
    );

    return {
        ...actions,
        field: translate,
        view: {
            ...view,
            locale,
            kinds,
            exerciseKinds: Object.fromEntries(
                Object.entries(
                    defaultAuthoringLabels.view.exerciseKinds ?? {},
                ).map(([key, value]) => [key, translate(value)]),
            ),
        },
    } as BlockAuthoringLabels;
}
