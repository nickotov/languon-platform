import type { Locale } from '@/fsd/shared/i18n';
import type { ExerciseActivityId } from '@languon/contracts';

export type ExampleSpec = {
    question: string;
    answer: string;
    choices?: string[];
    correctIndex?: number;
    gap?: [string, string];
    partial?: string;
    reason: Record<Locale, string>;
};

/** Each item is authored against the shared library visit, rather than generated at runtime. */
export const exampleSpecs: Record<ExerciseActivityId, ExampleSpec> = {
    L01: {
        question: 'Why does the visitor speak to the librarian?',
        answer: 'To borrow a book.',
        reason: {
            en: 'The visitor asks to borrow the book.',
            ru: 'Посетитель просит книгу.',
            fr: 'La personne souhaite emprunter le livre.',
            es: 'La persona quiere llevarse el libro.',
        },
        choices: [
            'To borrow a book.',
            'To change the opening hours.',
            'To find a lost bag.',
        ],
    },
    L04: {
        question: 'Complete the librarian’s reply.',
        answer: 'Friday',
        reason: {
            en: 'Listen for the return date.',
            ru: 'Прислушайтесь к дате возврата.',
            fr: 'Écoutez la date de retour.',
            es: 'Escucha la fecha de devolución.',
        },
        gap: ['Of course. Please return it on ', '.'],
    },
    L02: {
        question: 'Write the librarian’s reply.',
        answer: 'Of course. Please return it on Friday.',
        reason: {
            en: 'Replay the second speaker’s words.',
            ru: 'Послушайте ещё раз реплику библиотекаря.',
            fr: 'Réécoutez les mots de la bibliothécaire.',
            es: 'Vuelve a escuchar a la bibliotecaria.',
        },
    },
    V01: {
        question:
            'Which word means “take something for a short time and give it back”?',
        answer: 'borrow',
        reason: {
            en: 'Borrow means taking something temporarily.',
            ru: 'Borrow означает взять что-то на время.',
            fr: 'Borrow signifie prendre quelque chose temporairement.',
            es: 'Borrow significa tomar algo prestado temporalmente.',
        },
    },
    V02: {
        question: 'What does “return” mean in “Maya returns two books”?',
        answer: 'Give something back',
        choices: [
            'Give something back',
            'Buy something new',
            'Read something quickly',
        ],
        reason: {
            en: 'Return means give back, not buy or read.',
            ru: 'Return означает вернуть, а не купить или прочитать.',
            fr: 'Return signifie rendre, et non acheter ou lire.',
            es: 'Return significa devolver, no comprar ni leer.',
        },
    },
    V03: {
        question: 'Complete the sentence with a word from the vocabulary.',
        answer: 'borrow',
        gap: ['I want to ', ' a book from the library.'],
        reason: {
            en: 'You borrow a library book and return it later.',
            ru: 'Книгу в библиотеке берут на время (borrow), а позже возвращают.',
            fr: 'On emprunte (borrow) un livre puis on le rend.',
            es: 'Se toma prestado (borrow) un libro y se devuelve después.',
        },
    },
    V05: {
        question: 'Complete the natural word pair using the vocabulary.',
        answer: 'take',
        gap: ['Maya usually wants to ', ' the bus to the library.'],
        reason: {
            en: 'The natural expression is “take the bus”.',
            ru: 'Устойчивое сочетание — take the bus.',
            fr: 'L’expression naturelle est « take the bus ».',
            es: 'La expresión natural es « take the bus ».',
        },
    },
    V06: {
        question: 'Use the adjective form of “help” from the vocabulary.',
        answer: 'helpful',
        gap: ['The librarian is very ', '.'],
        reason: {
            en: 'Add -ful to help to make the adjective helpful.',
            ru: 'Добавьте -ful к help, чтобы получить прилагательное helpful.',
            fr: 'Ajoutez -ful à help pour former l’adjectif helpful.',
            es: 'Añade -ful a help para formar el adjetivo helpful.',
        },
    },
    V07: {
        question:
            'Write two sentences about a library visit. Use “borrow” and “return”.',
        answer: 'I borrow a book from the library. I return it next week.',
        partial: 'I borrow a book.',
        reason: {
            en: 'Use both target words with their library meanings.',
            ru: 'Используйте оба слова в контексте библиотеки.',
            fr: 'Utilisez les deux mots dans leur sens lié à la bibliothèque.',
            es: 'Usa ambas palabras con su significado en la biblioteca.',
        },
    },
    G01: {
        question:
            'Choose the form for a regular habit: “Maya usually ___ the bus.”',
        answer: 'takes',
        choices: ['takes', 'is taking', 'take'],
        reason: {
            en: 'Usually signals a habit: use present simple with -s for Maya.',
            ru: 'Usually указывает на привычку: Present Simple с -s для Maya.',
            fr: 'Usually indique une habitude : présent simple avec -s pour Maya.',
            es: 'Usually indica un hábito: presente simple con -s para Maya.',
        },
    },
    G02: {
        question:
            'Complete the present continuous form for an action happening now.',
        answer: 'is walking',
        gap: ['Look! Maya ', ' to the library now.'],
        reason: {
            en: 'Present continuous uses is + walking for Maya.',
            ru: 'Present Continuous для Maya: is + walking.',
            fr: 'Le présent continu pour Maya est is + walking.',
            es: 'El presente continuo para Maya es is + walking.',
        },
    },
    G03: {
        question:
            'Rewrite for an action happening now. Start with “Maya”: “Maya walks to the library.”',
        answer: 'Maya is walking to the library now.',
        reason: {
            en: 'Replace walks with is walking to describe now.',
            ru: 'Замените walks на is walking, чтобы описать действие сейчас.',
            fr: 'Remplacez walks par is walking pour décrire le moment présent.',
            es: 'Cambia walks por is walking para describir lo que ocurre ahora.',
        },
    },
    G04: {
        question: 'Correct the grammar: “Maya usually is taking the bus.”',
        answer: 'Maya usually takes the bus.',
        reason: {
            en: 'A usual habit takes present simple, not present continuous.',
            ru: 'Обычная привычка требует Present Simple.',
            fr: 'Une habitude régulière demande le présent simple.',
            es: 'Un hábito habitual requiere el presente simple.',
        },
    },
    G06: {
        question: 'What does “Maya is walking to the library” tell us?',
        answer: 'She is on her way on foot now.',
        choices: [
            'She is on her way on foot now.',
            'She always walks there.',
            'She walked there yesterday.',
        ],
        reason: {
            en: 'Is walking describes an action in progress now.',
            ru: 'Is walking описывает действие, происходящее сейчас.',
            fr: 'Is walking décrit une action en cours maintenant.',
            es: 'Is walking describe una acción en curso ahora.',
        },
    },
    G07: {
        question:
            'Tell a friend about Maya: mention her usual transport and what she is doing today. Use present simple and present continuous.',
        answer: 'Maya usually takes the bus, but today she is walking to the library.',
        partial: 'Maya usually takes the bus.',
        reason: {
            en: 'Use present simple for the habit and present continuous for today’s action.',
            ru: 'Используйте Present Simple для привычки и Present Continuous для действия сегодня.',
            fr: 'Utilisez le présent simple pour l’habitude et le présent continu pour aujourd’hui.',
            es: 'Usa el presente simple para el hábito y el continuo para la acción de hoy.',
        },
    },
    R01: {
        question: 'What is the passage mainly about?',
        answer: 'Maya’s visit to the library today',
        choices: [
            'Maya’s visit to the library today',
            'How to drive a bus',
            'A new bookshop opening',
        ],
        reason: {
            en: 'The passage follows Maya’s journey and library activities.',
            ru: 'Текст рассказывает о дороге Майи и её делах в библиотеке.',
            fr: 'Le passage suit le trajet de Maya et ses activités à la bibliothèque.',
            es: 'El texto sigue el trayecto de Maya y sus actividades en la biblioteca.',
        },
    },
    R02: {
        question: 'Why is Maya walking today?',
        answer: 'The bus is late.',
        choices: [
            'The bus is late.',
            'The library is closed.',
            'She has lost her books.',
        ],
        reason: {
            en: 'The passage explicitly says the bus is late.',
            ru: 'В тексте прямо сказано, что автобус опаздывает.',
            fr: 'Le passage indique explicitement que le bus est en retard.',
            es: 'El texto dice explícitamente que el autobús llega tarde.',
        },
    },
    R03: {
        question:
            'Maya’s sister works at the library. Is this true, false or not stated?',
        answer: 'Not stated',
        choices: ['True', 'False', 'Not stated'],
        correctIndex: 2,
        reason: {
            en: 'The passage gives no information about Maya’s sister or her job.',
            ru: 'В тексте нет сведений о сестре Майи или её работе.',
            fr: 'Le passage ne donne aucune information sur la sœur de Maya ou son travail.',
            es: 'El texto no da información sobre la hermana de Maya ni su trabajo.',
        },
    },
    R04: {
        question:
            'In your own words, explain why Maya goes to the library and how she gets there today.',
        answer: 'She goes to return two books and borrow a story book. She walks because the bus is late.',
        partial: 'She walks to the library.',
        reason: {
            en: 'Mention both the purpose of the visit and the reason she walks.',
            ru: 'Укажите цель визита и причину, по которой она идёт пешком.',
            fr: 'Mentionnez le but de la visite et la raison de sa marche.',
            es: 'Menciona el propósito de la visita y la razón de ir andando.',
        },
    },
    R08: {
        question: 'Complete the summary with a word from the passage.',
        answer: 'late',
        gap: ['Maya walks to the library because the bus is ', '.'],
        reason: {
            en: 'Late is the stated reason for the change of transport.',
            ru: 'Late — указанная в тексте причина смены транспорта.',
            fr: 'Late est la raison donnée pour le changement de transport.',
            es: 'Late es la razón indicada para el cambio de transporte.',
        },
    },
    R09: {
        question:
            'Summarize the passage in two sentences. Include the journey and the library visit.',
        answer: 'Maya usually takes the bus, but today she walks because it is late. She returns two books and borrows a story book at the library.',
        partial: 'Maya goes to the library.',
        reason: {
            en: 'Keep the central facts about the journey and the visit.',
            ru: 'Сохраните основные факты о дороге и визите.',
            fr: 'Gardez les faits essentiels du trajet et de la visite.',
            es: 'Conserva los datos principales del trayecto y la visita.',
        },
    },
    W01: {
        question:
            'Translate this sentence into French, preserving the meaning: “Today Maya is walking to the library because the bus is late.”',
        answer: 'Aujourd’hui, Maya va à pied à la bibliothèque parce que le bus est en retard.',
        partial: 'Maya va à la bibliothèque.',
        reason: {
            en: 'Preserve today, walking, the library and the reason involving the late bus.',
            ru: 'Сохраните значения «сегодня», «пешком», «библиотека» и причину — опоздание автобуса.',
            fr: 'Conservez aujourd’hui, le déplacement à pied, la bibliothèque et la raison du retard du bus.',
            es: 'Conserva hoy, ir andando, la biblioteca y la razón del retraso del autobús.',
        },
    },
};
