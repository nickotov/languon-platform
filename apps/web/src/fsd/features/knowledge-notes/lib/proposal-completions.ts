import type { ConversationDetail } from '@languon/contracts';

const proposalTools = new Set([
    'propose_learning_content',
    'generate_vocabulary',
    'generate_grammar',
    'generate_bilingual_text',
    'generate_exercises',
]);

/** Only durable successful publication can make a new block proposal readable. */
export function contentProposalCompletionKey(
    detail: ConversationDetail | undefined,
): string {
    if (!detail) {
        return '';
    }

    const completed = new Set(
        detail.turns
            .filter((turn) => turn.status === 'succeeded')
            .map((turn) => turn.id),
    );
    const terminal = new Set(
        detail.turns
            .filter(
                (turn) => turn.status !== 'queued' && turn.status !== 'running',
            )
            .map((turn) => turn.id),
    );
    const published = new Map<string, number>();
    for (const message of detail.messages) {
        const id = message.turnId;
        if (message.role !== 'assistant' || !id || !terminal.has(id)) {
            continue;
        }

        const receipts = message.toolCalls.filter(
            (call) =>
                call.state === 'succeeded' && proposalTools.has(call.name),
        );
        const metadata = message.responseMetadata;
        const material =
            metadata?.kind === 'generation' ||
            (metadata?.kind === 'revision' && !metadata.documentUse);

        if (receipts.length || (completed.has(id) && material)) {
            published.set(id, (published.get(id) ?? 0) + receipts.length);
        }
    }

    // A cached result proves a single atomic publication. Multiple independent
    // writes and partial outcomes need a final read even if one card is visible.
    return [...published]
        .map(([id, count]) =>
            count > 1 || !completed.has(id) ? id + ':reconcile' : id,
        )
        .sort()
        .join(',');
}
