import type { Locale } from '@/fsd/shared/i18n';

const en = {
    contextTooLarge:
        'The current document, chat history and attachments exceed the available context. Shorten the document or attachments, or start a new conversation.',

    estimated: 'Estimated',
    reported: 'Reported',
    inputTokens: 'Input tokens',
    outputTokens: 'Output tokens',
    chargedCredits: 'Charged credits',

    generationFailed:
        'AI could not complete this response. Your message is saved. You can retry.',
    generationInvalidOutput:
        'The assistant produced a response we couldn’t use. Your message is saved. Try again or send a rephrased request.',
    generationScopeChanged:
        'The assistant couldn’t complete the full request within the available limits. You can ask for one part at a time.',
    generationOutcomeUnknown:
        'We couldn’t confirm that the AI finished this response. Your message is saved. You can retry.',
    modelUnavailable:
        'AI is unavailable right now. Your messages are kept. Try again later.',
    chooseModel: 'Change AI model',
    creditsExhausted:
        'There are too few available AI credits for this action. Check your balance before trying again.',
    viewCredits: 'View credit balance',
    providerCapacity:
        'The AI provider’s usage limit has been reached. Try again when active requests finish or earlier usage leaves the rolling 24-hour window.',
    operatorCapacity:
        'The service’s AI spending limit has been reached. Try again when a reservation is released or the daily budget resets at midnight UTC.',
    capacityUnavailable: 'The assistant is busy. Please retry shortly.',

    source: 'Source',
    translation: 'Translation',
    definition: 'Definition',
    transcription: 'Transcription',
    example: 'Example',
    exampleTranslation: 'Example translation',
    emptyField: 'Not provided',

    reading: 'Reading source material',
    preparingNote: 'Preparing Knowledge draft',
    toolFailed: 'Could not finish',
    toolDone: 'Complete',

    title: 'Language assistant',
    open: 'Ask about this',
    close: 'Close chat',
    signIn: 'Sign in to ask the language assistant',
    loading: 'Loading conversation…',
    empty: 'Ask about meaning, grammar, pronunciation, or culture in this material.',
    history: 'Conversation history',
    newChat: 'New conversation',
    deleteChat: 'Delete conversation',
    confirmDelete:
        'Delete this conversation and its drafts? Saved Knowledge notes will remain.',
    question: 'Your question',
    send: 'Send',
    stop: 'Stop',
    retry: 'Retry response',
    incomplete: 'Incomplete response',
    running: 'Preparing response…',
    failed: 'The response could not finish.',
    reconnecting:
        'Reconnecting to the current response. Closing this view does not stop generation. Use Stop to stop it.',
    error: 'Could not load or update the conversation. Please try again.',
    language: 'Reply language',
    automatic: 'Automatic',
    tone: 'Tone',
    neutral: 'Neutral',
    conversational: 'Conversational',
    academic: 'Academic',
    level: 'Explanation level',
    beginner: 'Beginner-friendly',
    detailed: 'Detailed / technical',
    defaults: 'Use as my defaults',
    defaultsTitle: 'AI chat defaults',
    defaultsHint:
        'Applies to new conversations. Existing conversations keep their preferences.',
    saveDefaults: 'Save chat defaults',
    saved: 'Saved',
    addContext: 'Add context /',
    searchContext: 'Find a word or passage',
    add: 'Attach',
    remove: 'Remove attachment',
    copied: 'Copied material',
    pasteMaterial: 'Paste learning material',
    material: 'Material discussed',
    changed: 'The saved source changed since the previous turn.',
    draftContext: 'Use current draft',
    savedContext: 'Using saved content',
    draftLabel: 'Draft content',
    model: 'Model',
    usage: 'Usage',
    draft: 'Knowledge draft',
    saveNote: 'Save to Knowledge',
    saveNew: 'Save as a new note',
    updateNote: 'Update this note',
    discard: 'Discard draft',
    propose: 'Prepare a Knowledge note',
    proposeQuestion:
        'Prepare an independent Knowledge note from this explanation.',
    conflict:
        'This note changed. Your draft is preserved. Compare the latest note or save this as a new note.',
    compare: 'Compare latest note',
    noContext: 'No matching material.',
    selection: 'Selected passage',
    attachSelection: 'Attach selected passage',
    preferencesError: 'Could not save preferences.',
    delete: 'Delete',
    cancel: 'Cancel',
} as const;

type Copy = { [K in keyof typeof en]: string };
const ru: Copy = {
    contextTooLarge:
        'Текущий документ, история чата и вложения превышают доступный контекст. Сократите документ или вложения либо начните новый разговор.',

    estimated: 'Оценка',
    reported: 'По данным провайдера',
    inputTokens: 'Входные токены',
    outputTokens: 'Выходные токены',
    chargedCredits: 'Списано кредитов',

    generationFailed:
        'ИИ не смог завершить ответ. Ваше сообщение сохранено. Можно повторить попытку.',
    generationInvalidOutput:
        'Ассистент подготовил ответ, который не удалось использовать. Ваше сообщение сохранено. Повторите попытку или отправьте запрос с другой формулировкой.',
    generationScopeChanged:
        'Ассистент не смог выполнить весь запрос в пределах доступных лимитов. Можно попросить подготовить одну часть за раз.',
    generationOutcomeUnknown:
        'Не удалось подтвердить, что ИИ завершил ответ. Ваше сообщение сохранено. Можно повторить попытку.',
    modelUnavailable:
        'ИИ сейчас недоступен. Сообщения сохранены. Повторите позже.',
    chooseModel: 'Изменить модель ИИ',
    creditsExhausted:
        'Для этого действия недостаточно доступных кредитов ИИ. Проверьте баланс и попробуйте ещё раз.',
    viewCredits: 'Проверить баланс кредитов',
    providerCapacity:
        'Достигнут лимит провайдера ИИ. Повторите попытку, когда завершатся текущие запросы или более ранние расходы выйдут за пределы последних 24 часов.',
    operatorCapacity:
        'Достигнут лимит расходов сервиса на ИИ. Повторите попытку, когда освободится резерв или обновится суточный бюджет в 00:00 UTC.',
    capacityUnavailable: 'Помощник занят. Повторите попытку немного позже.',

    source: 'Исходный текст',
    translation: 'Перевод',
    definition: 'Определение',
    transcription: 'Транскрипция',
    example: 'Пример',
    exampleTranslation: 'Перевод примера',
    emptyField: 'Не заполнено',

    reading: 'Чтение материала',
    preparingNote: 'Подготовка черновика заметки',
    toolFailed: 'Не удалось завершить',
    toolDone: 'Готово',

    title: 'Языковой помощник',
    open: 'Обсудить',
    close: 'Закрыть чат',
    signIn: 'Войдите, чтобы задать вопрос',
    loading: 'Загрузка беседы…',
    empty: 'Спросите о значении, грамматике, произношении или культуре в этом материале.',
    history: 'История бесед',
    newChat: 'Новая беседа',
    deleteChat: 'Удалить беседу',
    confirmDelete:
        'Удалить беседу и её черновики? Сохранённые заметки останутся.',
    question: 'Ваш вопрос',
    send: 'Отправить',
    stop: 'Остановить',
    retry: 'Повторить ответ',
    incomplete: 'Незавершённый ответ',
    running: 'Подготовка ответа…',
    failed: 'Не удалось завершить ответ.',
    reconnecting:
        'Восстановление подключения. Закрытие окна не останавливает генерацию. Для остановки нажмите «Остановить».',
    error: 'Не удалось загрузить или обновить беседу. Попробуйте снова.',
    language: 'Язык ответа',
    automatic: 'Автоматически',
    tone: 'Стиль',
    neutral: 'Нейтральный',
    conversational: 'Разговорный',
    academic: 'Академический',
    level: 'Уровень объяснения',
    beginner: 'Для начинающих',
    detailed: 'Подробный / технический',
    defaults: 'Использовать по умолчанию',
    defaultsTitle: 'Настройки ИИ-чата',
    defaultsHint: 'Для новых бесед. Настройки существующих бесед не изменятся.',
    saveDefaults: 'Сохранить настройки',
    saved: 'Сохранено',
    addContext: 'Добавить контекст /',
    searchContext: 'Найти слово или отрывок',
    add: 'Прикрепить',
    remove: 'Убрать вложение',
    copied: 'Копия материала',
    pasteMaterial: 'Вставьте учебный материал',
    material: 'Обсуждаемый материал',
    changed: 'Сохранённый источник изменился после прошлого сообщения.',
    draftContext: 'Использовать текущий черновик',
    savedContext: 'Используется сохранённый материал',
    draftLabel: 'Черновик материала',
    model: 'Модель',
    usage: 'Использование',
    draft: 'Черновик заметки',
    saveNote: 'Сохранить в Знания',
    saveNew: 'Сохранить как новую заметку',
    updateNote: 'Обновить заметку',
    discard: 'Удалить черновик',
    propose: 'Подготовить заметку',
    proposeQuestion:
        'Подготовь самостоятельную заметку для Знаний на основе этого объяснения.',
    conflict:
        'Заметка изменилась. Черновик сохранён: сравните последнюю версию или создайте новую заметку.',
    compare: 'Сравнить с последней версией',
    noContext: 'Ничего не найдено.',
    selection: 'Выбранный отрывок',
    attachSelection: 'Прикрепить выбранный отрывок',
    preferencesError: 'Не удалось сохранить настройки.',
    delete: 'Удалить',
    cancel: 'Отмена',
};
const es: Copy = {
    contextTooLarge:
        'El documento actual, el historial del chat y los adjuntos superan el contexto disponible. Reduce el documento o los adjuntos, o inicia una conversación nueva.',

    estimated: 'Estimado',
    reported: 'Informado',
    inputTokens: 'Tokens de entrada',
    outputTokens: 'Tokens de salida',
    chargedCredits: 'Créditos cobrados',

    generationFailed:
        'La IA no pudo completar esta respuesta. Tu mensaje está guardado. Puedes volver a intentarlo.',
    generationInvalidOutput:
        'El asistente generó una respuesta que no pudimos usar. Tu mensaje está guardado. Vuelve a intentarlo o reformula la petición y envíala de nuevo.',
    generationScopeChanged:
        'El asistente no pudo completar toda la solicitud dentro de los límites disponibles. Puedes pedir una parte a la vez.',
    generationOutcomeUnknown:
        'No pudimos confirmar que la IA terminara la respuesta. Tu mensaje está guardado. Puedes volver a intentarlo.',
    modelUnavailable:
        'La IA no está disponible. Tus mensajes se conservan. Reinténtalo más tarde.',
    chooseModel: 'Cambiar modelo de IA',
    creditsExhausted:
        'Los créditos de IA disponibles son insuficientes para esta acción. Comprueba tu saldo antes de volver a intentarlo.',
    viewCredits: 'Ver saldo de créditos',
    providerCapacity:
        'Se ha alcanzado el límite de uso del proveedor de IA. Vuelve a intentarlo cuando terminen las solicitudes activas o cuando el consumo anterior quede fuera del periodo de 24 horas.',
    operatorCapacity:
        'Se ha alcanzado el límite de gasto del servicio de IA. Vuelve a intentarlo cuando se libere una reserva o se renueve el presupuesto diario a las 00:00 UTC.',
    capacityUnavailable:
        'El asistente está ocupado. Vuelve a intentarlo en unos momentos.',

    source: 'Original',
    translation: 'Traducción',
    definition: 'Definición',
    transcription: 'Transcripción',
    example: 'Ejemplo',
    exampleTranslation: 'Traducción del ejemplo',
    emptyField: 'Sin contenido',

    reading: 'Leyendo el material',
    preparingNote: 'Preparando el borrador de nota',
    toolFailed: 'No se pudo completar',
    toolDone: 'Completado',

    title: 'Asistente de idiomas',
    open: 'Consultar',
    close: 'Cerrar chat',
    signIn: 'Inicia sesión para consultar al asistente',
    loading: 'Cargando conversación…',
    empty: 'Pregunta sobre significado, gramática, pronunciación o cultura de este material.',
    history: 'Historial',
    newChat: 'Nueva conversación',
    deleteChat: 'Eliminar conversación',
    confirmDelete:
        '¿Eliminar esta conversación y sus borradores? Las notas guardadas permanecerán.',
    question: 'Tu pregunta',
    send: 'Enviar',
    stop: 'Detener',
    retry: 'Reintentar respuesta',
    incomplete: 'Respuesta incompleta',
    running: 'Preparando respuesta…',
    failed: 'No se pudo completar la respuesta.',
    reconnecting:
        'Reconectando. Cerrar esta vista no detiene la generación. Usa Detener para pararla.',
    error: 'No se pudo cargar o actualizar la conversación. Inténtalo de nuevo.',
    language: 'Idioma de respuesta',
    automatic: 'Automático',
    tone: 'Tono',
    neutral: 'Neutro',
    conversational: 'Conversacional',
    academic: 'Académico',
    level: 'Nivel de explicación',
    beginner: 'Para principiantes',
    detailed: 'Detallado / técnico',
    defaults: 'Usar como valores predeterminados',
    defaultsTitle: 'Preferencias del chat con IA',
    defaultsHint:
        'Se aplica a nuevas conversaciones. Las existentes mantienen sus preferencias.',
    saveDefaults: 'Guardar preferencias',
    saved: 'Guardado',
    addContext: 'Añadir contexto /',
    searchContext: 'Buscar palabra o pasaje',
    add: 'Adjuntar',
    remove: 'Quitar adjunto',
    copied: 'Material copiado',
    pasteMaterial: 'Pegar material de aprendizaje',
    material: 'Material comentado',
    changed: 'El contenido guardado cambió desde el turno anterior.',
    draftContext: 'Usar borrador actual',
    savedContext: 'Usando contenido guardado',
    draftLabel: 'Contenido del borrador',
    model: 'Modelo',
    usage: 'Uso',
    draft: 'Borrador de nota',
    saveNote: 'Guardar en Conocimiento',
    saveNew: 'Guardar como nota nueva',
    updateNote: 'Actualizar nota',
    discard: 'Descartar borrador',
    propose: 'Preparar una nota',
    proposeQuestion:
        'Prepara una nota independiente de Conocimiento a partir de esta explicación.',
    conflict:
        'La nota cambió. Se conserva tu borrador: compáralo con la última versión o guárdalo como nota nueva.',
    compare: 'Comparar última versión',
    noContext: 'No hay material coincidente.',
    selection: 'Pasaje seleccionado',
    attachSelection: 'Adjuntar pasaje seleccionado',
    preferencesError: 'No se pudieron guardar las preferencias.',
    delete: 'Eliminar',
    cancel: 'Cancelar',
};
const fr: Copy = {
    contextTooLarge:
        'Le document actuel, l’historique du chat et les pièces jointes dépassent le contexte disponible. Réduisez le document ou les pièces jointes, ou commencez une nouvelle conversation.',

    estimated: 'Estimé',
    reported: 'Déclaré',
    inputTokens: 'Jetons d’entrée',
    outputTokens: 'Jetons de sortie',
    chargedCredits: 'Crédits facturés',

    generationFailed:
        'L’IA n’a pas pu terminer cette réponse. Votre message est conservé. Vous pouvez réessayer.',
    generationInvalidOutput:
        'L’assistant a généré une réponse que nous n’avons pas pu utiliser. Votre message est conservé. Réessayez ou reformulez votre demande et envoyez-la à nouveau.',
    generationScopeChanged:
        'L’assistant n’a pas pu traiter toute la demande dans les limites disponibles. Vous pouvez demander une partie à la fois.',
    generationOutcomeUnknown:
        'Nous n’avons pas pu confirmer que l’IA avait terminé sa réponse. Votre message est conservé. Vous pouvez réessayer.',
    modelUnavailable:
        'L’IA est indisponible. Vos messages sont conservés. Réessayez plus tard.',
    chooseModel: 'Changer de modèle IA',
    creditsExhausted:
        'Votre solde de crédits IA disponible est insuffisant pour cette action. Vérifiez votre solde avant de réessayer.',
    viewCredits: 'Voir le solde des crédits',
    providerCapacity:
        'La limite d’utilisation du fournisseur d’IA est atteinte. Réessayez lorsque les demandes en cours seront terminées ou que des dépenses antérieures sortiront de la période de 24 heures.',
    operatorCapacity:
        'Le plafond de dépenses du service d’IA est atteint. Réessayez lorsqu’une réservation sera libérée ou que le budget quotidien sera renouvelé à 00 h 00 UTC.',
    capacityUnavailable:
        'L’assistant est occupé. Réessayez dans quelques instants.',

    source: 'Texte source',
    translation: 'Traduction',
    definition: 'Définition',
    transcription: 'Transcription',
    example: 'Exemple',
    exampleTranslation: 'Traduction de l’exemple',
    emptyField: 'Non renseigné',

    reading: 'Lecture du contenu',
    preparingNote: 'Préparation du brouillon de note',
    toolFailed: 'Impossible de terminer',
    toolDone: 'Terminé',

    title: 'Assistant linguistique',
    open: 'En discuter',
    close: 'Fermer le chat',
    signIn: 'Connectez-vous pour poser une question',
    loading: 'Chargement de la conversation…',
    empty: 'Posez une question sur le sens, la grammaire, la prononciation ou la culture de ce contenu.',
    history: 'Historique',
    newChat: 'Nouvelle conversation',
    deleteChat: 'Supprimer la conversation',
    confirmDelete:
        'Supprimer cette conversation et ses brouillons ? Les notes enregistrées seront conservées.',
    question: 'Votre question',
    send: 'Envoyer',
    stop: 'Arrêter',
    retry: 'Réessayer la réponse',
    incomplete: 'Réponse incomplète',
    running: 'Préparation de la réponse…',
    failed: 'La réponse n’a pas pu être terminée.',
    reconnecting:
        'Reconnexion. Fermer cette vue n’arrête pas la génération. Utilisez Arrêter pour l’interrompre.',
    error: 'Impossible de charger ou modifier la conversation. Réessayez.',
    language: 'Langue de réponse',
    automatic: 'Automatique',
    tone: 'Ton',
    neutral: 'Neutre',
    conversational: 'Conversationnel',
    academic: 'Académique',
    level: 'Niveau d’explication',
    beginner: 'Pour débutants',
    detailed: 'Détaillé / technique',
    defaults: 'Utiliser par défaut',
    defaultsTitle: 'Préférences du chat IA',
    defaultsHint:
        'Pour les nouvelles conversations. Les conversations existantes gardent leurs préférences.',
    saveDefaults: 'Enregistrer les préférences',
    saved: 'Enregistré',
    addContext: 'Ajouter du contexte /',
    searchContext: 'Chercher un mot ou un passage',
    add: 'Joindre',
    remove: 'Retirer la pièce jointe',
    copied: 'Contenu copié',
    pasteMaterial: 'Coller du contenu d’apprentissage',
    material: 'Contenu discuté',
    changed: 'Le contenu enregistré a changé depuis le tour précédent.',
    draftContext: 'Utiliser le brouillon actuel',
    savedContext: 'Contenu enregistré utilisé',
    draftLabel: 'Contenu du brouillon',
    model: 'Modèle',
    usage: 'Utilisation',
    draft: 'Brouillon de note',
    saveNote: 'Enregistrer dans Connaissances',
    saveNew: 'Enregistrer comme nouvelle note',
    updateNote: 'Mettre à jour la note',
    discard: 'Supprimer le brouillon',
    propose: 'Préparer une note',
    proposeQuestion:
        'Prépare une note autonome de Connaissances à partir de cette explication.',
    conflict:
        'La note a changé. Votre brouillon est conservé : comparez la dernière version ou créez une nouvelle note.',
    compare: 'Comparer la dernière version',
    noContext: 'Aucun contenu correspondant.',
    selection: 'Passage sélectionné',
    attachSelection: 'Joindre le passage sélectionné',
    preferencesError: 'Impossible d’enregistrer les préférences.',
    delete: 'Supprimer',
    cancel: 'Annuler',
};

export function conversationCopy(locale: Locale): Copy {
    return { en, ru, es, fr }[locale];
}
