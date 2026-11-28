import type {
    PortraitInterviewerOutput,
    PortraitItems,
} from '@languon/contracts';
import {
    interviewText,
    type InterviewLocale,
    type InterviewTopic,
} from './interview-copy';
import { interviewLanguageOptions } from './interview-languages';
const rows: Partial<Record<InterviewTopic, Record<InterviewLocale, string>[]>> =
    {
        goals: [
            { en: 'Travel', ru: 'Путешествия', fr: 'Voyages', es: 'Viajes' },
            { en: 'Work', ru: 'Работа', fr: 'Travail', es: 'Trabajo' },
            { en: 'Exams', ru: 'Экзамены', fr: 'Examens', es: 'Exámenes' },
            {
                en: 'Everyday conversation',
                ru: 'Повседневное общение',
                fr: 'Conversation quotidienne',
                es: 'Conversación cotidiana',
            },
        ],
        accommodations: [
            {
                en: 'Short steps',
                ru: 'Короткие шаги',
                fr: 'Étapes courtes',
                es: 'Pasos cortos',
            },
            {
                en: 'Frequent recaps',
                ru: 'Частые повторения',
                fr: 'Récapitulations fréquentes',
                es: 'Repasos frecuentes',
            },
            { en: 'Examples', ru: 'Примеры', fr: 'Exemples', es: 'Ejemplos' },
            {
                en: 'Reminders',
                ru: 'Напоминания',
                fr: 'Rappels',
                es: 'Recordatorios',
            },
        ],
        hobbies: [
            { en: 'Music', ru: 'Музыка', fr: 'Musique', es: 'Música' },
            { en: 'Travel', ru: 'Путешествия', fr: 'Voyages', es: 'Viajes' },
            { en: 'Films', ru: 'Кино', fr: 'Films', es: 'Películas' },
            { en: 'Books', ru: 'Книги', fr: 'Livres', es: 'Libros' },
            { en: 'Sport', ru: 'Спорт', fr: 'Sport', es: 'Deporte' },
            { en: 'Games', ru: 'Игры', fr: 'Jeux', es: 'Juegos' },
        ],
        age: [
            {
                en: 'Under 18',
                ru: 'До 18',
                fr: 'Moins de 18 ans',
                es: 'Menos de 18',
            },
            { en: '18–34', ru: '18–34', fr: '18–34', es: '18–34' },
            { en: '35–54', ru: '35–54', fr: '35–54', es: '35–54' },
            { en: '55+', ru: '55+', fr: '55+', es: '55+' },
            {
                en: 'Prefer not to say',
                ru: 'Предпочитаю не указывать',
                fr: 'Je préfère ne pas répondre',
                es: 'Prefiero no decirlo',
            },
        ],
    };
const titles: Partial<Record<InterviewTopic, Record<InterviewLocale, string>>> =
    {
        languages: {
            en: 'Which languages do you know, and which are you learning now?',
            ru: 'Какие языки вы знаете и какие изучаете сейчас ?',
            fr: 'Quelles langues connaissez-vous et lesquelles apprenez-vous ?',
            es: '¿Qué idiomas conoces y cuáles estás aprendiendo?',
        },
        'explanation-languages': {
            en: 'Which languages feel comfortable for explanations?',
            ru: 'На каких языках вам удобны объяснения?',
            fr: 'Dans quelles langues les explications vous conviennent-elles ?',
            es: '¿En qué idiomas te resultan cómodas las explicaciones?',
        },
        goals: {
            en: 'What are you learning for?',
            ru: 'Для чего вы изучаете язык?',
            fr: 'Pourquoi apprenez-vous ?',
            es: '¿Para qué estás aprendiendo?',
        },
        style: {
            en: 'How would you like explanations to feel?',
            ru: 'Какими должны быть объяснения?',
            fr: 'Comment aimeriez-vous les explications ?',
            es: '¿Cómo te gustaría que fueran las explicaciones?',
        },
        accommodations: {
            en: 'Is there anything that makes learning easier for you?',
            ru: 'Что облегчает вам учёбу?',
            fr: 'Qu’est-ce qui facilite votre apprentissage ?',
            es: '¿Hay algo que te facilite aprender?',
        },
        hobbies: {
            en: 'Any hobbies or interests we could use for examples?',
            ru: 'Есть ли хобби или интересы для примеров?',
            fr: 'Des loisirs ou centres d’intérêt pour les exemples ?',
            es: '¿Algún pasatiempo o interés para los ejemplos?',
        },
        age: {
            en: 'Would you like to share a broad age range?',
            ru: 'Хотите указать примерный возраст?',
            fr: 'Souhaitez-vous indiquer une tranche d’âge ?',
            es: '¿Quieres compartir un rango de edad?',
        },
    };

export function localInterviewQuestion(
    topic: InterviewTopic,
    locale: InterviewLocale,
): PortraitInterviewerOutput {
    const languageTopic =
        topic === 'languages' || topic === 'explanation-languages';
    const options = languageTopic
        ? interviewLanguageOptions(locale)
        : (rows[topic] ?? []).map((labels, i) => ({
              id: `choice-${i}`,
              label: labels[locale],
          }));

    return {
        topic,
        locale,
        message: titles[topic]?.[locale] ?? interviewText(locale, topic),
        multiSelect: topic !== 'age',
        options,
    };
}

export function countInterviewItems(items: PortraitItems) {
    return (
        items.languages.length +
        items.explanationLanguages.length +
        items.goals.length +
        items.accommodations.length +
        items.hobbies.length +
        (items.notes?.length ?? 0) +
        (items.mixingNote ? 1 : 0) +
        [
            items.mixedLanguage ?? items.mixedLanguageFrequency,
            items.tone,
            items.detail,
            items.wording,
            items.approach,
            items.ageRange,
        ].filter((value) => value !== undefined).length
    );
}

const help: Partial<Record<InterviewTopic, Record<InterviewLocale, string>>> = {
    languages: {
        en: 'Describe each in your own words — this isn’t a test.',
        ru: 'Опишите своими словами — это не тест.',
        fr: 'Décrivez-les avec vos mots — ce n’est pas un test.',
        es: 'Descríbelos con tus palabras: no es un examen.',
    },
    'explanation-languages': {
        en: 'This can differ from the languages you’re learning and from the app’s interface language.',
        ru: 'Они могут отличаться от изучаемых языков и языка интерфейса.',
        fr: 'Elles peuvent différer des langues étudiées et de la langue de l’application.',
        es: 'Puede ser distinto de los idiomas que aprendes y del idioma de la app.',
    },
    goals: {
        en: 'Pick any that fit, or add your own.',
        ru: 'Выберите подходящее или добавьте своё.',
        fr: 'Choisissez ce qui convient ou ajoutez le vôtre.',
        es: 'Elige los que encajen o añade el tuyo.',
    },
    style: {
        en: 'Each choice is separate — friendly doesn’t have to mean simple, and academic doesn’t have to mean long.',
        ru: 'Каждый выбор отдельный: дружелюбно не значит упрощённо.',
        fr: 'Chaque choix est indépendant : amical ne veut pas dire simple.',
        es: 'Cada opción es independiente: cercano no significa sencillo.',
    },
    accommodations: {
        en: 'Share practical preferences. You don’t need to explain why.',
        ru: 'Поделитесь практичными предпочтениями. Объяснять причины не нужно.',
        fr: 'Partagez des préférences pratiques, sans avoir à vous justifier.',
        es: 'Comparte preferencias prácticas. No hace falta explicar por qué.',
    },
    hobbies: {
        en: 'Optional. Helps examples feel relevant.',
        ru: 'Необязательно. Помогает подобрать интересные вам примеры.',
        fr: 'Facultatif. Aide à choisir des exemples pertinents.',
        es: 'Opcional. Ayuda a elegir ejemplos relevantes.',
    },
    age: {
        en: 'Optional. It only helps choose relevant examples and life context — never difficulty, maturity, or tone.',
        ru: 'Необязательно. Помогает только подбирать уместные примеры — не сложность и не тон.',
        fr: 'Facultatif. Sert uniquement à choisir des exemples pertinents, jamais la difficulté ni le ton.',
        es: 'Opcional. Solo ayuda a elegir ejemplos relevantes, nunca la dificultad ni el tono.',
    },
};

export function interviewQuestionHelp(
    topic: InterviewTopic,
    locale: InterviewLocale,
) {
    return help[topic]?.[locale] ?? '';
}

const placeholders: Partial<
    Record<InterviewTopic, Record<InterviewLocale, string>>
> = {
    languages: {
        en: 'e.g., I read comfortably but struggle to speak.',
        ru: 'Например: читаю свободно, но мне трудно говорить.',
        fr: 'Ex. : je lis facilement mais j’ai du mal à parler.',
        es: 'Ej.: leo con comodidad, pero me cuesta hablar.',
    },
    'explanation-languages': {
        en: 'e.g., Mostly English, with short Spanish examples.',
        ru: 'Например: в основном по-английски, с короткими примерами на испанском.',
        fr: 'Ex. : surtout en anglais, avec de courts exemples espagnols.',
        es: 'Ej.: sobre todo en inglés, con ejemplos breves en español.',
    },
    goals: {
        en: 'e.g., Workplace conversation',
        ru: 'Например: общение на работе',
        fr: 'Ex. : conversations au travail',
        es: 'Ej.: conversaciones en el trabajo',
    },
    style: {
        en: 'e.g., Light humour is welcome.',
        ru: 'Например: лёгкий юмор приветствуется.',
        fr: 'Ex. : une touche d’humour est bienvenue.',
        es: 'Ej.: un poco de humor es bienvenido.',
    },
    accommodations: {
        en: 'e.g., A quick check question after each new rule',
        ru: 'Например: короткий проверочный вопрос после каждого нового правила',
        fr: 'Ex. : une question de vérification après chaque règle',
        es: 'Ej.: una pregunta de comprobación tras cada regla',
    },
    hobbies: {
        en: 'e.g., Board games',
        ru: 'Например: настольные игры',
        fr: 'Ex. : jeux de société',
        es: 'Ej.: juegos de mesa',
    },
};

export function interviewAnswerPlaceholder(
    topic: InterviewTopic,
    locale: InterviewLocale,
) {
    return placeholders[topic]?.[locale] ?? '';
}
