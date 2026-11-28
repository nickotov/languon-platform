import type {
    PortraitInterviewerOutput,
    PortraitLocaleSchema,
} from '@languon/contracts';
import type { z } from 'zod';
export type InterviewLocale = z.infer<typeof PortraitLocaleSchema>;
export type InterviewTopic = PortraitInterviewerOutput['topic'];
const rows = {
    canSkip: {
        en: 'You can skip this',
        ru: 'Можно пропустить',
        fr: 'Vous pouvez passer',
        es: 'Puedes saltar',
    },
    of: { en: 'of', ru: 'из', fr: 'sur', es: 'de' },
    topicsCovered: {
        en: 'topics covered',
        ru: 'тем пройдено',
        fr: 'sujets abordés',
        es: 'temas tratados',
    },

    freePolicy: {
        en: 'Free · Up to 30 actions per account per UTC day, including failed actions. One action at a time.',
        ru: 'Бесплатно · До 30 действий на аккаунт за день UTC, включая неудачные. Одно действие за раз.',
        fr: 'Gratuit · Jusqu’à 30 actions par compte et par jour UTC, échecs compris. Une action à la fois.',
        es: 'Gratis · Hasta 30 acciones por cuenta y día UTC, incluidos los fallos. Una acción a la vez.',
    },
    composerFree: { en: 'free', ru: 'бесплатно', fr: 'gratuit', es: 'gratis' },
    composerPaid: {
        en: 'uses credits',
        ru: 'используются кредиты',
        fr: 'utilise des crédits',
        es: 'usa créditos',
    },

    interviewer: {
        en: 'Interviewer',
        ru: 'Интервьюер',
        fr: 'Intervieweur',
        es: 'Entrevistador',
    },
    interviewerTyping: {
        en: 'Interviewer is typing',
        ru: 'Интервьюер печатает',
        fr: 'L’intervieweur écrit',
        es: 'El entrevistador está escribiendo',
    },

    resumeUntil: {
        en: 'Paused interviews resume on any device until',
        ru: 'Приостановленное интервью можно продолжить на любом устройстве до',
        fr: 'Les entretiens en pause peuvent reprendre sur tout appareil jusqu’au',
        es: 'Puedes retomar las entrevistas pausadas en cualquier dispositivo hasta el',
    },
    characters: {
        en: 'characters',
        ru: 'символов',
        fr: 'caractères',
        es: 'caracteres',
    },
    customAnswerCount: {
        en: 'Custom answer',
        ru: 'Свой ответ',
        fr: 'Réponse personnelle',
        es: 'Respuesta propia',
    },

    opensNewTab: {
        en: 'opens in a new tab',
        ru: 'открывается в новой вкладке',
        fr: 's’ouvre dans un nouvel onglet',
        es: 'se abre en una pestaña nueva',
    },
    modelSettings: {
        en: 'Model settings',
        ru: 'Настройки модели',
        fr: 'Paramètres du modèle',
        es: 'Ajustes del modelo',
    },
    restart: {
        en: 'Start a new interview',
        ru: 'Начать новое интервью',
        fr: 'Commencer un nouvel entretien',
        es: 'Empezar otra entrevista',
    },

    knownLanguages: {
        en: 'Languages you know',
        ru: 'Языки, которые вы знаете',
        fr: 'Langues que vous connaissez',
        es: 'Idiomas que conoces',
    },
    comfortableLanguages: {
        en: 'Comfortable for explanations',
        ru: 'Удобны для объяснений',
        fr: 'Langues pour les explications',
        es: 'Idiomas para explicaciones',
    },
    helpfulApproaches: {
        en: 'Helpful approaches',
        ru: 'Удобные подходы',
        fr: 'Approches utiles',
        es: 'Enfoques útiles',
    },
    selectAll: {
        en: 'Select all that apply.',
        ru: 'Выберите всё подходящее.',
        fr: 'Sélectionnez tout ce qui convient.',
        es: 'Selecciona todo lo que corresponda.',
    },
    showMoreLanguages: {
        en: 'Show more',
        ru: 'Показать ещё',
        fr: 'Afficher plus',
        es: 'Mostrar más',
    },
    describeLanguages: {
        en: 'Describe each language',
        ru: 'Опишите каждый язык',
        fr: 'Décrivez chaque langue',
        es: 'Describe cada idioma',
    },

    updateGreeting: {
        en: 'What would you like to update? For this update I can read your saved portrait. Nothing changes until you review and save.',
        ru: 'Что бы вы хотели обновить? Для этого обновления я могу прочитать ваш сохранённый портрет. Ничего не изменится, пока вы не проверите и не сохраните.',
        fr: 'Que souhaitez-vous mettre à jour ? Pour cette mise à jour, je peux lire votre portrait enregistré. Rien ne change avant votre validation.',
        es: '¿Qué te gustaría actualizar? Para esta actualización puedo leer tu retrato guardado. Nada cambia hasta que lo revises y guardes.',
    },

    recoveredAnswer: {
        en: 'Your previous answer',
        ru: 'Ваш предыдущий ответ',
        fr: 'Votre réponse précédente',
        es: 'Tu respuesta anterior',
    },
    recoveryTitle: {
        en: 'Your answer was kept. Review it before trying again.',
        ru: 'Ответ сохранён. Проверьте его перед повторной отправкой.',
        fr: 'Votre réponse est conservée. Relisez-la avant de réessayer.',
        es: 'Tu respuesta se conserva. Revísala antes de volver a intentar.',
    },
    recoveryStale: {
        en: 'Your portrait changed since this attempt. A retry uses the latest portrait; proposed changes still need your review.',
        ru: 'После этой попытки портрет изменился. Повтор использует последнюю версию; изменения потребуют проверки.',
        fr: 'Votre portrait a changé. Une nouvelle tentative utilise sa dernière version ; les propositions doivent toujours être validées.',
        es: 'Tu retrato ha cambiado. El reintento usa la última versión; los cambios propuestos requieren revisión.',
    },
    recoveryCost: {
        en: 'Trying again starts a new AI response under the current pricing notice. Nothing is approved automatically.',
        ru: 'Повтор запускает новый AI-ответ на текущих условиях оплаты. Ничего не подтверждается автоматически.',
        fr: 'Réessayer lance une nouvelle réponse IA selon l’avis de tarification actuel. Rien n’est validé automatiquement.',
        es: 'Reintentar inicia una nueva respuesta de IA con el aviso de cobro actual. Nada se aprueba automáticamente.',
    },
    retryAnswer: {
        en: 'Try this answer again',
        ru: 'Отправить ответ повторно',
        fr: 'Réessayer cette réponse',
        es: 'Reintentar esta respuesta',
    },

    reviewShort: { en: 'Review', ru: 'Проверить', fr: 'Relire', es: 'Revisar' },
    unsaved: {
        en: 'Not saved',
        ru: 'Не сохранено',
        fr: 'Non enregistré',
        es: 'Sin guardar',
    },
    itemsCount: {
        en: 'Items in draft',
        ru: 'Пунктов в черновике',
        fr: 'Éléments du brouillon',
        es: 'Elementos del borrador',
    },
    pendingCount: {
        en: 'Awaiting your review',
        ru: 'Ожидает проверки',
        fr: 'À relire',
        es: 'Pendiente de revisión',
    },
    portraitSoFar: {
        en: 'Your portrait so far',
        ru: 'Ваш портрет сейчас',
        fr: 'Votre portrait pour le moment',
        es: 'Tu retrato hasta ahora',
    },

    noInterview: {
        en: 'No interview in progress',
        ru: 'Нет незавершённого интервью',
        fr: 'Aucun entretien en cours',
        es: 'No hay entrevista en curso',
    },
    expiryHelp: {
        en: 'Unfinished interviews expire after 14 days without activity. Your approved portrait is unchanged.',
        ru: 'Незавершённое интервью удаляется через 14 дней без активности. Подтверждённый портрет не меняется.',
        fr: 'Les entretiens expirent après 14 jours sans activité. Votre portrait validé est conservé.',
        es: 'Las entrevistas caducan tras 14 días sin actividad. Tu retrato aprobado no cambia.',
    },
    start: {
        en: 'Start interview',
        ru: 'Начать интервью',
        fr: 'Commencer l’entretien',
        es: 'Empezar entrevista',
    },
    back: {
        en: 'Back to portrait',
        ru: 'Назад к портрету',
        fr: 'Retour au portrait',
        es: 'Volver al retrato',
    },
    opening: {
        en: 'Opening interview…',
        ru: 'Открываем интервью…',
        fr: 'Ouverture de l’entretien…',
        es: 'Abriendo entrevista…',
    },
    unavailable: {
        en: 'Unable to open interview',
        ru: 'Не удалось открыть интервью',
        fr: 'Impossible d’ouvrir l’entretien',
        es: 'No se puede abrir la entrevista',
    },
    retry: {
        en: 'Try again',
        ru: 'Повторить',
        fr: 'Réessayer',
        es: 'Reintentar',
    },
    reconnect: {
        en: 'Reconnect',
        ru: 'Подключиться снова',
        fr: 'Reconnecter',
        es: 'Reconectar',
    },
    kept: {
        en: 'Your unfinished work is kept',
        ru: 'Незавершённая работа сохранена',
        fr: 'Votre travail en cours est conservé',
        es: 'Tu trabajo pendiente se conserva',
    },
    manual: {
        en: 'Edit draft by hand',
        ru: 'Редактировать вручную',
        fr: 'Modifier manuellement',
        es: 'Editar a mano',
    },
    credits: {
        en: 'Credit settings',
        ru: 'Настройки кредитов',
        fr: 'Paramètres des crédits',
        es: 'Ajustes de créditos',
    },
    updateRead: {
        en: 'The interviewer can read your saved portrait for this update',
        ru: 'Интервьюер может прочитать сохранённый портрет для обновления',
        fr: 'L’intervieweur peut lire votre portrait pour cette mise à jour',
        es: 'El entrevistador puede leer tu retrato para actualizarlo',
    },
    updateHelp: {
        en: 'It cannot approve changes or turn on personalization. Your approved portrait stays active until you approve the update.',
        ru: 'Он не может подтвердить изменения или включить персонализацию. Подтверждённый портрет действует, пока вы не одобрите обновление.',
        fr: 'Il ne peut ni valider les modifications ni activer la personnalisation. Votre portrait actuel reste actif jusqu’à votre validation.',
        es: 'No puede aprobar cambios ni activar la personalización. El retrato actual sigue activo hasta que apruebes los cambios.',
    },
    expirySuffix: {
        en: '14 days after your last activity',
        ru: '14 дней после последней активности',
        fr: '14 jours après votre dernière activité',
        es: '14 días desde tu última actividad',
    },
    pinnedPolicy: {
        en: 'Already-started responses keep their original charging policy.',
        ru: 'Начатые ответы сохраняют исходные условия оплаты.',
        fr: 'Les réponses en cours conservent leur politique de facturation initiale.',
        es: 'Las respuestas ya iniciadas mantienen su política de cobro original.',
    },
    paidNoticeTitle: {
        en: 'Interviewer responses now use credits',
        ru: 'Теперь ответы интервьюера используют кредиты',
        fr: 'Les réponses utilisent maintenant des crédits',
        es: 'Las respuestas ahora usan créditos',
    },
    paidNoticeDescription: {
        en: 'AI responses use credits under your current settings.',
        ru: 'AI-ответы используют кредиты согласно вашим настройкам.',
        fr: 'Les réponses IA utilisent des crédits selon vos paramètres.',
        es: 'Las respuestas de IA usan créditos según tus ajustes.',
    },
    paidNoticeBody: {
        en: 'The next response uses credits. Reviewing, manual editing, approving, and saving stay free.',
        ru: 'Следующий ответ использует кредиты. Проверка, ручное редактирование, подтверждение и сохранение бесплатны.',
        fr: 'La prochaine réponse utilise des crédits. Relire, modifier, valider et enregistrer restent gratuits.',
        es: 'La próxima respuesta usa créditos. Revisar, editar, aprobar y guardar sigue siendo gratis.',
    },
    notNow: {
        en: 'Not now',
        ru: 'Не сейчас',
        fr: 'Pas maintenant',
        es: 'Ahora no',
    },
    continuePaid: {
        en: 'Continue with credits',
        ru: 'Продолжить за кредиты',
        fr: 'Continuer avec des crédits',
        es: 'Continuar con créditos',
    },
    finishEditing: { en: 'Done', ru: 'Готово', fr: 'Terminé', es: 'Listo' },
    invalidAnswer: {
        en: 'Choose an answer, write your own, or skip.',
        ru: 'Выберите ответ, напишите свой или пропустите вопрос.',
        fr: 'Choisissez, écrivez votre réponse ou passez.',
        es: 'Elige, escribe tu respuesta o salta.',
    },

    sourceQuote: {
        en: 'From your message:',
        ru: 'Из вашего сообщения:',
        fr: 'D’après votre message :',
        es: 'De tu mensaje:',
    },
    proposedDetails: {
        en: 'Review proposed details',
        ru: 'Проверить предложенные данные',
        fr: 'Relire les détails proposés',
        es: 'Revisar detalles propuestos',
    },
    staleProposal: {
        en: 'Review against your latest portrait before saving.',
        ru: 'Перед сохранением сравните с последней версией портрета.',
        fr: 'Comparez avec votre dernier portrait avant d’enregistrer.',
        es: 'Compara con tu retrato más reciente antes de guardar.',
    },
    greeting: {
        en: 'Hi! I’ll ask a few short questions about your languages, goals, and how you like things explained. Skip anything you like — you can review your portrait at any time.',
        ru: 'Здравствуйте! Я задам несколько коротких вопросов о ваших языках, целях и удобных объяснениях. Любой вопрос можно пропустить, а портрет — просмотреть в любой момент.',
        fr: 'Bonjour ! Quelques questions sur vos langues, vos objectifs et vos préférences. Passez ce que vous voulez et relisez votre portrait à tout moment.',
        es: '¡Hola! Te haré unas preguntas breves sobre tus idiomas, objetivos y preferencias. Puedes saltar lo que quieras y revisar tu retrato en cualquier momento.',
    },
    title: {
        en: 'Learner portrait interview',
        ru: 'Интервью о вашем обучении',
        fr: 'Entretien du portrait',
        es: 'Entrevista de aprendizaje',
    },
    update: {
        en: 'Update your portrait',
        ru: 'Обновить портрет',
        fr: 'Mettre à jour votre portrait',
        es: 'Actualizar tu retrato',
    },
    review: {
        en: 'Review portrait',
        ru: 'Проверить портрет',
        fr: 'Relire le portrait',
        es: 'Revisar retrato',
    },
    pause: {
        en: 'Pause interview',
        ru: 'Приостановить интервью',
        fr: 'Mettre en pause',
        es: 'Pausar entrevista',
    },
    preview: {
        en: 'Draft preview',
        ru: 'Предпросмотр черновика',
        fr: 'Aperçu du brouillon',
        es: 'Vista del borrador',
    },
    optional: {
        en: 'Optional · You can skip this',
        ru: 'Необязательно · Можно пропустить',
        fr: 'Facultatif · Vous pouvez passer',
        es: 'Opcional · Puedes saltar',
    },
    custom: {
        en: 'Your own answer (optional)',
        ru: 'Свой ответ (необязательно)',
        fr: 'Votre réponse (facultatif)',
        es: 'Tu respuesta (opcional)',
    },
    short: {
        en: 'Short answer for this question · up to 200 characters',
        ru: 'Краткий ответ · до 200 символов',
        fr: 'Réponse courte · 200 caractères maximum',
        es: 'Respuesta corta · hasta 200 caracteres',
    },
    skip: { en: 'Skip', ru: 'Пропустить', fr: 'Passer', es: 'Saltar' },
    next: {
        en: 'Continue',
        ru: 'Продолжить',
        fr: 'Continuer',
        es: 'Continuar',
    },
    language: {
        en: 'Interview language',
        ru: 'Язык интервью',
        fr: 'Langue de l’entretien',
        es: 'Idioma de entrevista',
    },
    languages: { en: 'Languages', ru: 'Языки', fr: 'Langues', es: 'Idiomas' },
    'explanation-languages': {
        en: 'Explanations',
        ru: 'Язык объяснений',
        fr: 'Explications',
        es: 'Explicaciones',
    },
    goals: { en: 'Goals', ru: 'Цели', fr: 'Objectifs', es: 'Objetivos' },
    style: { en: 'Style', ru: 'Стиль', fr: 'Style', es: 'Estilo' },
    accommodations: {
        en: 'Learning needs',
        ru: 'Удобство обучения',
        fr: 'Besoins d’apprentissage',
        es: 'Necesidades de aprendizaje',
    },
    hobbies: {
        en: 'Interests',
        ru: 'Интересы',
        fr: 'Centres d’intérêt',
        es: 'Intereses',
    },
    age: {
        en: 'Age range',
        ru: 'Возрастная группа',
        fr: 'Tranche d’âge',
        es: 'Rango de edad',
    },
    unknown: {
        en: 'Not specified',
        ru: 'Не указано',
        fr: 'Non précisé',
        es: 'Sin especificar',
    },
    learning: {
        en: 'Learning now',
        ru: 'Изучаю сейчас',
        fr: 'En cours d’apprentissage',
        es: 'Aprendiendo ahora',
    },
    level: {
        en: 'Your description',
        ru: 'Самооценка',
        fr: 'Votre description',
        es: 'Tu descripción',
    },
    chat: {
        en: 'Ask a question or answer in your own words…',
        ru: 'Задайте вопрос или ответьте своими словами…',
        fr: 'Posez une question ou répondez avec vos mots…',
        es: 'Pregunta o responde con tus palabras…',
    },
    send: { en: 'Send message', ru: 'Отправить', fr: 'Envoyer', es: 'Enviar' },
    stop: { en: 'Stop', ru: 'Остановить', fr: 'Arrêter', es: 'Detener' },
    free: {
        en: 'Free response',
        ru: 'Ответ бесплатно',
        fr: 'Réponse gratuite',
        es: 'Respuesta gratuita',
    },
    paid: {
        en: 'Uses credits',
        ru: 'Используются кредиты',
        fr: 'Utilise des crédits',
        es: 'Usa créditos',
    },
    add: {
        en: 'Add to draft',
        ru: 'Добавить в черновик',
        fr: 'Ajouter au brouillon',
        es: 'Añadir al borrador',
    },
    dismiss: { en: 'Dismiss', ru: 'Отклонить', fr: 'Ignorer', es: 'Descartar' },
    edit: { en: 'Edit', ru: 'Изменить', fr: 'Modifier', es: 'Editar' },
    proposal: {
        en: 'Proposed for your draft · not saved yet',
        ru: 'Предложение для черновика · ещё не сохранено',
        fr: 'Proposition · pas encore enregistrée',
        es: 'Propuesta · aún sin guardar',
    },
    clarify: {
        en: 'Ask the interviewer',
        ru: 'Уточнить у интервьюера',
        fr: 'Question à l’intervieweur',
        es: 'Preguntar al entrevistador',
    },
    answerChat: {
        en: 'Answer in my own words',
        ru: 'Ответить своими словами',
        fr: 'Répondre avec mes mots',
        es: 'Responder con mis palabras',
    },
    deeper: {
        en: 'Go a little deeper?',
        ru: 'Обсудить подробнее?',
        fr: 'Approfondir un peu ?',
        es: '¿Profundizar un poco?',
    },
    deeperHelp: {
        en: 'Interests and a broad age range help pick relevant examples. Both are optional.',
        ru: 'Интересы и примерный возраст помогут подобрать примеры. Оба вопроса необязательны.',
        fr: 'Les intérêts et une tranche d’âge aident à choisir les exemples. Les deux sont facultatifs.',
        es: 'Los intereses y un rango de edad ayudan a elegir ejemplos. Ambos son opcionales.',
    },
    done: {
        en: 'That’s everything for now',
        ru: 'На сегодня всё',
        fr: 'C’est tout pour le moment',
        es: 'Eso es todo por ahora',
    },
} satisfies Record<string, Record<InterviewLocale, string>>;

export function interviewText(locale: InterviewLocale, key: keyof typeof rows) {
    return rows[key][locale];
}

export const interviewCoreTopics: InterviewTopic[] = [
    'languages',
    'explanation-languages',
    'goals',
    'style',
    'accommodations',
];
export const interviewAllTopics: InterviewTopic[] = [
    ...interviewCoreTopics,
    'hobbies',
    'age',
];
export const interviewLevels = [
    'just-starting',
    'basic',
    'intermediate',
    'advanced',
    'fluent',
    'native',
    'unsure',
] as const;
const levelRows = [
    {
        en: 'Just starting',
        ru: 'Только начинаю',
        fr: 'Débutant absolu',
        es: 'Empezando',
    },
    { en: 'Basic', ru: 'Базовый', fr: 'Élémentaire', es: 'Básico' },
    {
        en: 'Intermediate',
        ru: 'Средний',
        fr: 'Intermédiaire',
        es: 'Intermedio',
    },
    { en: 'Advanced', ru: 'Продвинутый', fr: 'Avancé', es: 'Avanzado' },
    { en: 'Fluent', ru: 'Свободный', fr: 'Courant', es: 'Fluido' },
    { en: 'Native', ru: 'Родной', fr: 'Langue maternelle', es: 'Nativo' },
    { en: 'Unsure', ru: 'Не уверен(а)', fr: 'Je ne sais pas', es: 'No lo sé' },
];

export function interviewLevelOptions(locale: InterviewLocale) {
    return interviewLevels.map((value, index) => ({
        value,
        label: levelRows[index]![locale],
    }));
}

const errors: Record<string, Record<InterviewLocale, string>> = {
    invalid_model_output: {
        en: 'The interviewer returned a response we couldn’t use. Your answer and draft are kept. Retry when you’re ready, or edit your portrait by hand.',
        ru: 'Интервьюер вернул ответ, который не удалось обработать. Ваш ответ и черновик сохранены. Повторите попытку, когда будете готовы, или отредактируйте портрет вручную.',
        fr: 'La réponse de l’intervieweur n’a pas pu être utilisée. Votre réponse et votre brouillon sont conservés. Réessayez quand vous le souhaitez ou modifiez votre portrait manuellement.',
        es: 'No se pudo utilizar la respuesta del entrevistador. Tu respuesta y borrador se conservan. Reintenta cuando quieras o edita tu retrato a mano.',
    },
    model_unavailable: {
        en: 'AI is unavailable right now. Try again later or edit manually. Your answer and draft are kept.',
        ru: 'ИИ сейчас недоступен. Повторите позже или отредактируйте вручную. Ответ и черновик сохранены.',
        fr: 'L’IA est indisponible. Réessayez plus tard ou modifiez manuellement. Votre réponse et votre brouillon sont conservés.',
        es: 'La IA no está disponible. Reinténtalo más tarde o edita manualmente. Tu respuesta y borrador se conservan.',
    },
    capacity_unavailable: {
        en: 'The interviewer is busy. Your answer is kept; try again shortly or edit your draft by hand.',
        ru: 'Интервьюер занят. Ответ сохранён; повторите попытку позже или отредактируйте черновик вручную.',
        fr: 'L’intervieweur est occupé. Votre réponse est conservée ; réessayez bientôt ou modifiez le brouillon manuellement.',
        es: 'El entrevistador está ocupado. Tu respuesta se conserva; inténtalo en breve o edita el borrador a mano.',
    },
    rate_limited: {
        en: 'Please wait a moment before trying again. Your answer and draft are kept.',
        ru: 'Подождите немного перед повторной попыткой. Ответ и черновик сохранены.',
        fr: 'Patientez un instant avant de réessayer. Votre réponse et votre brouillon sont conservés.',
        es: 'Espera un momento antes de reintentar. Tu respuesta y borrador se conservan.',
    },

    version_conflict: {
        en: 'Your portrait changed. Review against the latest version before saving.',
        ru: 'Портрет изменился. Сравните с последней версией перед сохранением.',
        fr: 'Votre portrait a changé. Comparez avec la dernière version.',
        es: 'Tu retrato cambió. Revisa la versión más reciente.',
    },
    credits_exhausted: {
        en: 'Your available credits cannot cover this response’s maximum credit hold. Add credits, or review and edit your saved draft for free.',
        ru: 'Доступных кредитов не хватает для максимального резерва на этот ответ. Пополните баланс или бесплатно проверьте и отредактируйте сохранённый черновик.',
        fr: 'Vos crédits disponibles ne couvrent pas la réserve maximale pour cette réponse. Ajoutez des crédits ou relisez et modifiez gratuitement votre brouillon conservé.',
        es: 'Tus créditos disponibles no cubren la reserva máxima para esta respuesta. Añade créditos o revisa y edita gratis tu borrador guardado.',
    },
    resource_limit: {
        en: 'Interview limit reached. Review or edit your draft; your work is kept.',
        ru: 'Достигнут лимит интервью. Проверьте или отредактируйте сохранённый черновик.',
        fr: 'Limite atteinte. Relisez ou modifiez votre brouillon conservé.',
        es: 'Límite alcanzado. Revisa o edita tu borrador guardado.',
    },
    cancelled: {
        en: 'Response stopped. Your draft is unchanged.',
        ru: 'Ответ остановлен. Черновик не изменился.',
        fr: 'Réponse arrêtée. Votre brouillon est inchangé.',
        es: 'Respuesta detenida. Tu borrador no cambia.',
    },
};

export function interviewErrorMessage(locale: InterviewLocale, code: string) {
    const fallback = {
        en: 'Unable to continue right now. Your unfinished work is kept. Reconnect, or review and edit it by hand.',
        ru: 'Сейчас не удалось продолжить. Работа сохранена. Подключитесь снова или отредактируйте черновик вручную.',
        fr: 'Impossible de continuer. Votre travail est conservé. Reconnectez-vous ou modifiez le brouillon manuellement.',
        es: 'No se puede continuar ahora. Tu trabajo se conserva. Reconecta o edita el borrador a mano.',
    };

    return (errors[code] ?? fallback)[locale];
}
