import type {
    ConversationTurn,
    GenerationRunSummary,
    KnowledgeContentProposal,
} from '@languon/contracts';
import type { ConversationUIMessage } from '@/fsd/entities/conversation';

/** Anchor paused work to its own request and completed work to its publication receipt. */
export function groupLessonResults(
    runs: readonly GenerationRunSummary[],
    messages: readonly ConversationUIMessage[],
    turns: ReadonlyMap<string, ConversationTurn>,
    proposals: readonly KnowledgeContentProposal[],
) {
    const byMessage = new Map<
        string,
        { run: GenerationRunSummary; proposal?: KnowledgeContentProposal }
    >();
    const remaining: GenerationRunSummary[] = [];
    const earlierPaused: GenerationRunSummary[] = [];
    if (!runs.length) {
        return { byMessage, remaining, earlierPaused };
    }

    const answers = new Map<string, string>();
    const origins = new Map<string, { turnId: string; messageId: string }>();
    const publishedTurns = new Map<string, string>();
    for (const message of messages) {
        const turnId = message.metadata?.turnId;
        if (!turnId) {
            continue;
        }

        const runId = turns.get(turnId)?.generationRunId;
        const origin = runId && origins.get(runId);
        if (
            runId &&
            (!origin ||
                (origin.turnId === turnId && message.role === 'assistant'))
        ) {
            origins.set(runId, { turnId, messageId: message.id });
        }

        if (message.role !== 'assistant') {
            continue;
        }

        answers.set(turnId, message.id);
        if (
            runId &&
            message.metadata?.toolCalls.some(
                (call) =>
                    call.name === 'propose_learning_content' &&
                    call.state === 'succeeded',
            )
        ) {
            publishedTurns.set(runId, turnId);
        }
    }

    const listed = new Map(
        proposals
            .filter((proposal) => proposal.isCompletedLesson)
            .map((proposal) => [proposal.id, proposal]),
    );

    for (const run of runs) {
        const proposal =
            run.state === 'completed' && run.proposalId
                ? listed.get(run.proposalId)
                : undefined;
        const publishedTurn = proposal?.turnId ?? publishedTurns.get(run.id);
        const messageId =
            run.state === 'paused'
                ? origins.get(run.id)?.messageId
                : run.state === 'completed' &&
                  publishedTurn &&
                  answers.get(publishedTurn);

        if (messageId) {
            byMessage.set(messageId, { run, ...(proposal && { proposal }) });
        } else if (run.state === 'paused') {
            earlierPaused.push(run);
        } else {
            remaining.push(run);
        }
    }

    return { byMessage, remaining, earlierPaused };
}
