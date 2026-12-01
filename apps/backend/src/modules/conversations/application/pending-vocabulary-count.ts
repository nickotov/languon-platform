import { combineIdenticalVocabularyParts } from './explicit-vocabulary-count';
import { isVocabularyCapacityReply } from './learning-content-limitations';
import { normalizeLearningContentDefaults } from './learning-content-presentation';
import type { PreparedTutorHistory } from './ports/tutor-runner';
import type { TutorRequestState } from './tutor-request-contract';

/** Complete replies only: a changed topic, source or second task needs planning. */
export function offeredVocabularyCountReply(
    message: string,
): number | undefined {
    const reply = message
        .trim()
        .replace(/[.!]+$/u, '')
        .trim()
        .replace(/^(?:ok(?:ay)?[, ]+|please\s+)/iu, '')
        .replace(
            /^(?:(?:the|then)\s+)?(?:generate|create|make|give me|génère|générez|genera|сгенерируй|создай)\s+/iu,
            '',
        )
        .replace(/,?\s+please$/iu, '');
    const match =
        /^(?:top\s+)?([1-9]\d{0,2})(?:\s+(?:words?(?:\/phrases?)?|phrases?|entries|terms?|mots?|expressions?|palabras?|frases?|слов(?:о|а)?|фраз(?:у|ы)?))?$/iu.exec(
            reply,
        );

    return match ? Number(match[1]) : undefined;
}

/** A number accepts an offered count. "Top N" can also amend an older capacity refusal. */
export function resolvePendingVocabularyCount(
    state: TutorRequestState,
    message: string,
    history: PreparedTutorHistory,
) {
    const count = offeredVocabularyCountReply(message);
    const restored =
        state.pendingAllowanceRefusal && state.pending
            ? combineIdenticalVocabularyParts(state.pending)
            : undefined;
    const pending = restored ?? state.pending;
    const task = pending?.tasks[0];
    if (
        count === undefined ||
        pending?.tasks.length !== 1 ||
        task?.kind !== 'vocabulary' ||
        task.words
    ) {
        return;
    }

    const previous =
        normalizeLearningContentDefaults(pending).brief.tasks[0]?.count;

    if (!previous || count >= previous) {
        return;
    }

    if (
        state.pendingVocabularyCountOffer !== undefined &&
        count !== state.pendingVocabularyCountOffer
    ) {
        return;
    }

    const explicitTopEdit = /^top\s+[1-9]\d{0,2}$/iu.test(message.trim());
    const explicitRequest =
        /^(?:the[n]?\s+)?(?:generate|create|make|give me)\s+/iu.test(
            message.trim(),
        );

    if (
        !explicitTopEdit &&
        !(restored && explicitRequest) &&
        count !== state.pendingVocabularyCountOffer
    ) {
        return;
    }

    if (
        !state.pendingVocabularyCountOffer &&
        !state.pendingCapacityRefusal &&
        !state.pendingAllowanceRefusal
    ) {
        const lastReply = history.messages.findLast(
            (item) => item.role === 'assistant' && item.content.trim(),
        );

        if (
            !lastReply ||
            !isVocabularyCapacityReply(lastReply.content.trim())
        ) {
            return;
        }
    }

    return {
        ...pending,
        tasks: [
            {
                ...task,
                count,
                maxCount: count,
            },
        ],
    };
}
