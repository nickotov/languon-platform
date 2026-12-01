import {
    LearningContentTaskSchema,
    type LearningContentBrief,
} from './learning-content-contract';

// Recognize a quantity attached to the requested deliverable at the beginning
// of the message. Numbers in example sentences, titles and source material
// must never become quantities. Other wording is resolved by the planner.
const requestVerb =
    /^(?:please\s+)?(?:generate|create|make|give me|list|prepare|gén[èe]re[z]?|crée[z]?|donne-moi|genera|crea|dame|сгенерируй|составь|создай)\s+/iu;
const listIntroduction =
    /^(?:a\s+list\s+of|(?:vocabulary|vocabulaire|vocabulario|словарь)(?:\s+(?:of|with|de|из))?)\s+/iu;
const exactQuantity =
    /^(?:(?:the|les|los)\s+)?(?:(?:top|exactly|exactement|ровно)\s+)?(\d+)(?:\s*\(not\s+\d+\s*,?\s*but\s+\1[!.]?\))?\s+(?:(?:common|useful|essential|basic|French|English|Spanish|Russian|German|Italian|Japanese|Korean|Chinese|Arabic|Portuguese|Ukrainian)\s+){0,3}(?:words?|phrases?|terms?|entries|mots?|expressions?|palabras?|frases?|слов(?:а|о)?|фраз[а-я]*)(?![\p{L}\p{N}])/iu;

/**
 * Before a plan exists, spend from the wallet only for an explicitly requested
 * vocabulary list. Mixed lesson requests keep their ordinary admission policy.
 */
export function requestsVocabularyList(message: string): boolean {
    const text = message.trim();
    if (!requestVerb.test(text)) {
        return false;
    }

    // Only broaden the planner's allowance for a single list. Generated
    // content is checked against the validated plan again before authoring.
    const deliverable = text.replace(requestVerb, '');
    const vocabulary =
        /^(?:(?:a|the|un|une|el|le|la)\s+)?(?:vocabulary|vocabulaire|vocabulario|словарь|лексик[ау])(?=$|[\s.,!?])/iu;
    const listedTerms =
        /^(?:(?:a|the|une|una)\s+)?(?:list(?:e|a)?\s+(?:of|de)|список)\s+(?:(?:[\p{L}\p{N}-]+)\s+){0,5}(?:words?|phrases?|terms?|entries|mots?|expressions?|palabras?|frases?|слов|фраз)(?=$|[\s/.,!?])/iu;

    if (
        !vocabulary.test(deliverable) &&
        !listedTerms.test(deliverable) &&
        !exactQuantity.test(deliverable)
    ) {
        return false;
    }

    return !/[;\n]|\b(?:then|also|exercise[s]?|record(?:ing)?|quiz|audio|dialogue|ensuite|ejercicios|story|essay|poem)\b|упражнени[яйе]/iu.test(
        deliverable,
    );
}

/** Older planners sometimes saved a single topic twice, changing only
 * “first part” to “second part”. Only identical standalone requirements
 * qualify: two distinct topics or sources must stay separate. */
export function combineIdenticalVocabularyParts(brief: LearningContentBrief) {
    if (brief.tasks.length !== 2) {
        return;
    }

    const [first, second] = brief.tasks;
    if (
        !first ||
        !second ||
        first.kind !== 'vocabulary' ||
        first.words ||
        first.source ||
        first.sourceText ||
        first.dependencies?.length
    ) {
        return;
    }

    const { id: _firstId, instruction: firstText, ...firstFields } = first;
    const { id: _secondId, instruction: secondText, ...secondFields } = second;
    if (JSON.stringify(firstFields) !== JSON.stringify(secondFields)) {
        return;
    }

    const firstPart = /\b(?:the\s+)?first part of\s+/iu;
    const secondPart = /\b(?:the\s+)?second part of\s+/iu;
    const instruction = firstText.replace(firstPart, '');
    if (
        instruction !== firstText &&
        secondPart.test(secondText) &&
        secondText.replace(secondPart, '') === instruction
    ) {
        const half = first.count ?? first.maxCount;
        if (half) {
            return {
                tasks: [
                    {
                        ...first,
                        instruction,
                        count: half * 2,
                        maxCount: half * 2,
                    },
                ],
            };
        }
    }
}

export function honorExplicitVocabularyCount(
    brief: LearningContentBrief,
    message: string,
): LearningContentBrief | 'output-capacity' | 'clarify-lists' {
    const request = message
        .trim()
        .replace(requestVerb, '')
        .replace(listIntroduction, '');
    const quantity = exactQuantity.exec(request);
    const first = brief.tasks[0];
    if (!quantity || !first || first.kind !== 'vocabulary') {
        return brief;
    }

    const remainder = request.slice(quantity[0].length);
    if (
        /^\s+(?:or (?:fewer|less|more)|maximum|minimum|(?:per|for each|each)\b)/iu.test(
            remainder,
        ) ||
        /(?:^|\s)(?:and|or|plus|et|ou|y|o|и|или)\s+(?:another\s+)?\d+\s+(?:words?|phrases?|terms?|entries|mots?|expressions?|palabras?|frases?|слов(?:а|о)?|фраз[а-я]*)(?![\p{L}\p{N}])/iu.test(
            remainder,
        )
    ) {
        return brief;
    }

    const count = Number(quantity[1]);
    if (brief.tasks.length > 1) {
        // Only recombine a numbered partition invented by the planner. Keep
        // learner-specified parts, separate topics, named words and sources.
        if (
            brief.tasks.some((task) => task.kind !== 'vocabulary') ||
            /\b(?:lists|parts|split|each|per|listes|parties|listas|partes)\b/iu.test(
                message,
            )
        ) {
            return brief;
        }

        if (message.length > 4000) {
            return 'clarify-lists';
        }

        const identical = combineIdenticalVocabularyParts(brief);
        let next = 1;
        for (const task of brief.tasks) {
            const size = task.count ?? task.maxCount;
            if (
                !size ||
                task.words ||
                task.source ||
                task.sourceText ||
                task.dependencies?.length ||
                task.language !== first.language ||
                task.translationLanguage !== first.translationLanguage ||
                task.difficulty !== first.difficulty
            ) {
                return 'clarify-lists';
            }

            const last = next + size - 1;
            const range = new RegExp(
                `(?<!\\d)${next}\\s*(?:[-–—]|to|through|à|a|до)\\s*${last}(?!\\d)`,
                'iu',
            );

            if (!identical && !range.test(task.instruction)) {
                return 'clarify-lists';
            }

            next = last + 1;
        }
    }

    if (!LearningContentTaskSchema.shape.count.safeParse(count).success) {
        return 'output-capacity';
    }

    if (brief.tasks.length === 1) {
        return { ...brief, tasks: [{ ...first, count, maxCount: count }] };
    }

    return {
        tasks: [
            { ...first, instruction: message.trim(), count, maxCount: count },
        ],
    };
}

const listQuestions: Record<string, string> = {
    en: 'Please restate your request with the topic and entry count for each vocabulary list, even if you want just one list.',
    ru: 'Уточните запрос: укажите тему и количество слов для каждого списка, даже если нужен только один список.',
    fr: 'Reformulez votre demande en précisant le sujet et le nombre d’entrées de chaque liste de vocabulaire, même si vous souhaitez une seule liste.',
    es: 'Reformula tu petición indicando el tema y el número de entradas de cada lista de vocabulario, aunque solo quieras una lista.',
    de: 'Bitte formuliere die Anfrage erneut und gib für jede Vokabelliste das Thema und die Anzahl der Einträge an, auch wenn du nur eine Liste möchtest.',
    it: 'Riformula la richiesta indicando il tema e il numero di voci di ogni lista, anche se vuoi una sola lista.',
    pt: 'Reformule o pedido indicando o tema e o número de entradas de cada lista de vocabulário, mesmo que queira apenas uma lista.',
    ja: '語彙リストごとのテーマと項目数を指定して、もう一度リクエストしてください。リストが一つの場合もテーマと項目数を書いてください。',
    ko: '각 어휘 목록의 주제와 항목 수를 적어 다시 요청해 주세요. 목록이 하나여도 주제와 항목 수를 알려 주세요.',
    zh: '请重新说明请求，列出每份词汇表的主题和词条数，即使只需要一份也请注明。',
    pl: 'Sformułuj prośbę ponownie, podając temat i liczbę haseł dla każdej listy, nawet jeśli chcesz tylko jedną.',
    uk: 'Уточніть запит: укажіть тему й кількість слів для кожного списку, навіть якщо потрібен лише один.',
    ar: 'أعد صياغة طلبك مع تحديد موضوع كل قائمة مفردات وعدد مفرداتها، حتى لو أردت قائمة واحدة فقط.',
    hi: 'हर शब्द सूची का विषय और शब्दों की संख्या बताकर फिर से अनुरोध करें, भले ही आपको केवल एक सूची चाहिए।',
    tr: 'Tek bir kelime listesi isteseniz bile her liste için konuyu ve kelime sayısını belirterek isteğinizi yeniden yazın.',
    he: 'נסחו מחדש את הבקשה וציינו את הנושא ואת מספר המילים בכל רשימה, גם אם תרצו רשימה אחת בלבד.',
};

export function vocabularyListsQuestion(language: string) {
    return listQuestions[language] ?? listQuestions.en!;
}
