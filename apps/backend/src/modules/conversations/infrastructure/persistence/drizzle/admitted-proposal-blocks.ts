import { and, desc, eq, inArray, isNotNull, or, sql } from 'drizzle-orm';
import type { SubmitConversationTurnRequest } from '@languon/contracts';
import {
    ConversationError,
    type ConversationSourceSnapshot,
} from '../../../domain/conversation';
import { conversationContentProposalsTable as proposals } from './conversation-content-proposal-schema';
import { conversationTurnsTable as turns } from './schema';
import type { ConversationsTransaction } from './conversation-source';
import { proposalBlocks } from './content-proposal-view';

const invalid = () =>
    new ConversationError(
        'invalid_block_reference',
        'This generated block is unavailable in this conversation and draft.',
    );

/** Only the authenticated submission transaction can introduce generated source authority. */
export async function captureProposalBlocks(
    tx: ConversationsTransaction,
    input: {
        ownerId: string;
        conversationId: string;
        noteId: string;
        writable: boolean;
        snapshot: ConversationSourceSnapshot;
        request: SubmitConversationTurnRequest;
    },
) {
    const { snapshot, request } = input;
    const mentions =
        request.promptMentions?.filter((m) => m.kind === 'proposal-block') ??
        [];
    const branchId = snapshot.blockTarget?.branchId;
    if (!input.writable || !branchId) {
        if (mentions.length) {
            throw invalid();
        }

        return;
    }

    snapshot.blockOperationRequestId ??= request.requestId;
    const scope = and(
        eq(turns.ownerId, input.ownerId),
        eq(proposals.conversationId, input.conversationId),
        eq(proposals.noteId, input.noteId),
        eq(proposals.branchId, branchId),
    );

    if (request.retryOf) {
        const previous = await tx
            .select({
                id: proposals.id,
                operationId: proposals.operationId,
                body: proposals.body,
            })
            .from(proposals)
            .innerJoin(turns, eq(turns.id, proposals.turnId))
            .where(
                and(
                    scope,
                    sql`coalesce(${turns.sourceSnapshot}->>'blockOperationRequestId', ${turns.requestId}::text) = ${snapshot.blockOperationRequestId}`,
                    isNotNull(proposals.operationId),
                ),
            );

        snapshot.completedBlockOperations = previous.map((row) => ({
            operationId: row.operationId!,
            proposalId: row.id,
            blocks: proposalBlocks(row.body),
        }));

        return;
    }

    let previousTurnId: string | undefined;
    if (!mentions.length) {
        if (request.blockReferences?.length || request.promptMentions?.length) {
            return;
        }

        const [last] = await tx
            .select({ id: turns.id })
            .from(turns)
            .where(
                and(
                    eq(turns.ownerId, input.ownerId),
                    eq(turns.conversationId, input.conversationId),
                ),
            )
            .orderBy(desc(turns.createdAt), desc(turns.id))
            .limit(1);

        previousTurnId = last?.id;
        if (!previousTurnId) {
            return;
        }
    }

    const rows = await tx
        .select({ id: proposals.id, body: proposals.body })
        .from(proposals)
        .innerJoin(turns, eq(turns.id, proposals.turnId))
        .where(
            and(
                scope,
                or(
                    eq(turns.status, 'succeeded'),
                    isNotNull(proposals.operationId),
                ),
                previousTurnId
                    ? eq(proposals.turnId, previousTurnId)
                    : inArray(
                          proposals.id,
                          mentions.map((m) => m.proposalId),
                      ),
            ),
        );
    const all = rows.flatMap((row) =>
        proposalBlocks(row.body).map((block) => ({
            proposalId: row.id,
            block,
        })),
    );

    if (!mentions.length) {
        if (all.length) {
            snapshot.proposalBlocks = all;
        }

        return;
    }

    const selected = new Map<string, (typeof all)[number]>();
    for (const mention of mentions) {
        const ref = all.find(
            (item) =>
                item.proposalId === mention.proposalId &&
                item.block.id === mention.blockId,
        );

        if (!ref) {
            throw invalid();
        }

        selected.set(ref.proposalId + '/' + ref.block.id, ref);
    }

    const drafts = new Set([
        ...(request.blockReferences ?? []),
        ...(request.promptMentions ?? []).flatMap((m) =>
            m.kind === 'block' ? [m.blockId] : [],
        ),
    ]);

    if (selected.size + drafts.size > 8) {
        throw invalid();
    }

    snapshot.proposalBlocks = [...selected.values()];
}
