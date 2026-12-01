import { requestsVocabularyList } from '../../../application/explicit-vocabulary-count';
import { resolvePendingVocabularyCount } from '../../../application/pending-vocabulary-count';
import { blockOperationsMemoryPrefix } from '../../../application/tutor-request-contract';
import { tutorPlannerStateFromMemory } from '../../../application/tutor-planner-prompt';
import { tutorMessageModelContent } from '../../../application/tutor-message-context';
import { transcriptMessage } from './conversation-transcript';
import { and, desc, eq, notLike } from 'drizzle-orm';
import {
    tutorAdmissionInputBytes,
    tutorMinimumInputBytes,
} from '../../../application/tutor-context-budget';
import type { ConversationsTransaction } from './conversation-source';
import {
    conversationMessagesTable as messages,
    conversationMemoryTable as memory,
} from './schema';

export async function chatAdmissionInput(
    tx: ConversationsTransaction,
    id: string,
    contextInput: Parameters<typeof tutorAdmissionInputBytes>[0],
) {
    const recent = await tx
        .select({
            modelContent: messages.modelContent,
            content: messages.content,
            attachments: messages.attachments,
        })
        .from(messages)
        .where(and(eq(messages.conversationId, id), transcriptMessage()))
        .orderBy(desc(messages.createdAt))
        .limit(20);
    const retainedMemory = await tx
        .select({ key: memory.key, value: memory.value })
        .from(memory)
        .where(
            and(
                eq(memory.conversationId, id),
                // Operation plans are private retry checkpoints and never form
                // part of the chat prompt, even on a retry.
                notLike(memory.key, blockOperationsMemoryPrefix + '%'),
            ),
        );

    const message = contextInput.message;
    const structured = tutorMessageModelContent(message);
    const offer = tutorPlannerStateFromMemory(retainedMemory);
    const acceptsVocabularyOffer =
        (offer.pendingVocabularyCountOffer !== undefined ||
            offer.pendingAllowanceRefusal) &&
        resolvePendingVocabularyCount(offer, message.content, {
            messages: [],
        }) !== undefined;
    const vocabularyWallet =
        contextInput.sourceContext.sourceKind === 'knowledge' &&
        contextInput.sourceContext.snapshotScope === 'workspace' &&
        contextInput.sourceContext.blockProposalsAvailable === true &&
        !message.attachments?.length &&
        !message.editorTarget?.originalText &&
        !message.editorTarget?.proposalMode &&
        !structured.exerciseRequest &&
        !(
            Array.isArray(structured.promptMentions) &&
            structured.promptMentions.length
        ) &&
        (acceptsVocabularyOffer || requestsVocabularyList(message.content));

    return {
        vocabularyWallet,
        inputTokenBound: tutorAdmissionInputBytes(
            contextInput,
            recent,
            retainedMemory,
        ),
        minimumInputBound: tutorMinimumInputBytes(contextInput, retainedMemory),
    };
}
