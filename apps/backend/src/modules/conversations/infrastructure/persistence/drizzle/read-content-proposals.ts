import { alias } from 'drizzle-orm/pg-core';
import {
    and,
    desc,
    eq,
    getTableColumns,
    inArray,
    isNotNull,
    exists,
    sql,
    or,
} from 'drizzle-orm';
import { knowledgeWorkingBranchesTable as branches } from '../../../../knowledge/infrastructure/persistence/drizzle/schema';
import { conversationContentProposalsTable as proposals } from './conversation-content-proposal-schema';
import { conversationTurnsTable as turns } from './schema';
import { contentProposalView } from './content-proposal-view';
import { completedLessonRunId } from './lesson-proposal-copy';
import {
    lessonPartsInDocument,
    loadLessonPartLayouts,
} from './lesson-proposal-parts';
import type { ConversationsTransaction } from './conversation-source';

const pageSize = 100;
const cursor = alias(proposals, 'history_cursor');

export async function readContentProposals(
    tx: ConversationsTransaction,
    ownerId: string,
    id: string,
    proposalId?: string,
    before?: string,
) {
    const succeededTurns = tx
        .select({ id: turns.id })
        .from(turns)
        .where(eq(turns.status, 'succeeded'));
    const olderThanCursor =
        before &&
        exists(
            tx
                .select({ id: cursor.id })
                .from(cursor)
                .where(
                    and(
                        eq(cursor.id, before),
                        eq(cursor.conversationId, id),
                        or(
                            isNotNull(cursor.operationId),
                            inArray(cursor.turnId, succeededTurns),
                        ),
                        sql`(${proposals.createdAt}, ${proposals.id}) < (${cursor.createdAt}, ${cursor.id})`,
                    ),
                ),
        );
    const page = await tx
        .select({
            ...getTableColumns(proposals),
            completedRunId: completedLessonRunId(tx, ownerId),
        })
        .from(proposals)
        .where(
            and(
                eq(proposals.conversationId, id),
                proposalId ? eq(proposals.id, proposalId) : undefined,
                olderThanCursor || undefined,
                or(
                    isNotNull(proposals.operationId),
                    inArray(proposals.turnId, succeededTurns),
                ),
            ),
        )
        .orderBy(desc(proposals.createdAt), desc(proposals.id))
        .limit(pageSize + 1);
    const rows = page.slice(0, pageSize);

    const branchRows = await tx
        .select()
        .from(branches)
        .where(eq(branches.noteId, rows[0]?.noteId ?? id));
    const byId = new Map(
        branchRows.map((branch) => [branch.id, branch.content.body.document]),
    );

    const layouts = await loadLessonPartLayouts(
        tx,
        rows.flatMap((row) => row.completedRunId ?? []),
    );

    return {
        ...(page.length > pageSize && { nextCursor: rows.at(-1)!.id }),
        proposals: rows.map((row) => {
            const current = byId.get(row.branchId);
            const layout = row.completedRunId
                ? layouts.get(row.completedRunId)
                : undefined;

            return contentProposalView(
                row,
                current,
                layout && current
                    ? lessonPartsInDocument(row, layout, current)
                    : undefined,
            );
        }),
    };
}
