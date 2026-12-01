import { normalizeLearningContentDefaults } from './learning-content-presentation';
import type { TutorRequestState } from './tutor-request-contract';

// Only complete, unambiguous replies bypass planning. The resolver handles
// other languages, longer questions, new topics and explicit count changes.
export function isAllowanceFollowup(message: string, state: TutorRequestState) {
    const reply = message
        .trim()
        .toLowerCase()
        .replace(/[.!?…]+$/u, '')
        .trim();

    if (
        /^(?:so|status|any update|what(?:’s|'s| is) happening|are you (?:gonna|going to) generate(?: or what)?|are you still working|continue|go ahead|yes|no|no thanks|no thank you|nope|нет|нет спасибо|non|non merci|nein|no gracias|ну и|что происходит|продолжай|et alors|continuez|alors|continúa)$/u.test(
            reply,
        )
    ) {
        return true;
    }

    if (state.pendingVocabularyCountOffer !== undefined) {
        // A different number is a new request. Re-evaluate the learner's
        // current funding instead of repeating an earlier spending decision.
        return false;
    }

    if (
        !/^(?:top\s+)?\d{1,3}$/u.test(reply) ||
        state.pending?.tasks.length !== 1
    ) {
        return false;
    }

    const [task] = normalizeLearningContentDefaults(state.pending).brief.tasks;

    return (
        task?.kind === 'vocabulary' &&
        Number(reply.replace(/^top\s+/u, '')) === task.count
    );
}
