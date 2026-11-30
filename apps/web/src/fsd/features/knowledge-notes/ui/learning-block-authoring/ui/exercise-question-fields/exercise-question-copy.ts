import type { Locale } from '@/fsd/shared/i18n';

const en = {
    convert: 'Convert to custom exercise',
    conversion:
        'Conversion lets you edit the question and answer key. Applying it removes the activity’s specific rules.',
    addChoice: 'Add option',
    correctChoice: 'Correct answer',
    addHint: 'Add a hint',
    enterText: 'Enter text in this field.',
    acceptedAnswers:
        'Use up to 20 answers, one per line, with at most 8,000 characters each.',
    selectAnswer: 'Choose the correct option.',
    gap: 'Include an answer inside double brackets, for example [[bonjour]].',
};
const copy: Record<Locale, typeof en> = {
    en,
    ru: {
        convert: 'Преобразовать в произвольное',
        conversion:
            'Вы сможете изменить вопрос и верный ответ. После применения правила этого типа задания перестанут действовать.',
        addChoice: 'Добавить вариант',
        correctChoice: 'Верный ответ',
        addHint: 'Добавить подсказку',
        enterText: 'Введите текст.',
        acceptedAnswers:
            'Укажите до 20 ответов, по одному на строку. В каждом ответе может быть до 8000 символов.',
        selectAnswer: 'Отметьте верный вариант.',
        gap: 'Укажите ответ в двойных скобках, например [[bonjour]].',
    },
    es: {
        convert: 'Convertir en ejercicio personalizado',
        conversion:
            'Podrás editar la pregunta y la respuesta correcta. Al aplicar el cambio se eliminarán las reglas de esta actividad.',
        addChoice: 'Añadir opción',
        correctChoice: 'Respuesta correcta',
        addHint: 'Añadir pista',
        enterText: 'Escribe un texto.',
        acceptedAnswers:
            'Escribe hasta 20 respuestas, una por línea, con un máximo de 8000 caracteres por respuesta.',
        selectAnswer: 'Marca la opción correcta.',
        gap: 'Incluye una respuesta entre corchetes dobles, por ejemplo [[bonjour]].',
    },
    fr: {
        convert: 'Convertir en exercice personnalisé',
        conversion:
            'Vous pourrez modifier la question et le corrigé. Appliquer ce changement supprimera les règles de cette activité.',
        addChoice: 'Ajouter une option',
        correctChoice: 'Bonne réponse',
        addHint: 'Ajouter un indice',
        enterText: 'Saisissez du texte.',
        acceptedAnswers:
            'Saisissez jusqu’à 20 réponses, une par ligne, de 8 000 caractères maximum chacune.',
        selectAnswer: 'Indiquez la bonne réponse.',
        gap: 'Placez une réponse entre doubles crochets, par exemple [[bonjour]].',
    },
};

export function exerciseQuestionCopy(locale: Locale) {
    return copy[locale];
}
