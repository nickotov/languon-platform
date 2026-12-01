import type { LearningBlock, KnowledgeBody } from '@languon/contracts';
import { sql } from 'drizzle-orm';
import {
    check,
    index,
    integer,
    jsonb,
    pgTable,
    primaryKey,
    timestamp,
    text,
    uuid,
    uniqueIndex,
} from 'drizzle-orm/pg-core';
import {
    knowledgeNotesTable,
    knowledgeWorkingBranchesTable,
} from '../../../../knowledge/infrastructure/persistence/drizzle/schema';
import { conversationsTable, conversationTurnsTable } from './schema';
export const conversationContentProposalsTable = pgTable(
    'conversation_content_proposals',
    {
        id: uuid('id').primaryKey(),
        conversationId: uuid('conversation_id')
            .notNull()
            .references(() => conversationsTable.id, { onDelete: 'cascade' }),
        turnId: uuid('turn_id')
            .notNull()
            .references(() => conversationTurnsTable.id, {
                onDelete: 'cascade',
            }),
        noteId: uuid('note_id')
            .notNull()
            .references(() => knowledgeNotesTable.id, { onDelete: 'cascade' }),
        branchId: uuid('branch_id')
            .notNull()
            .references(() => knowledgeWorkingBranchesTable.id, {
                onDelete: 'cascade',
            }),
        baseBranchVersion: integer('base_branch_version').notNull(),
        body: jsonb('body').$type<KnowledgeBody>().notNull(),
        targetBlockId: uuid('target_block_id'),
        parentBlock: jsonb('parent_block').$type<{
            proposalId: string;
            blockId: string;
        }>(),
        operationId: text('operation_id'),
        targetSnapshot: jsonb('target_snapshot').$type<LearningBlock>(),
        dependencySnapshots: jsonb('dependency_snapshots')
            .$type<LearningBlock[]>()
            .notNull()
            .default(sql`'[]'::jsonb`),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
        appliedAt: timestamp('applied_at', { withTimezone: true }),
        appliedBranchVersion: integer('applied_branch_version'),
    },
    (t) => [
        uniqueIndex('conversation_content_proposals_turn_operation_unique').on(
            t.turnId,
            sql`coalesce('op:' || ${t.operationId}, ${t.targetBlockId}::text, 'append')`,
        ),
        index('conversation_content_proposals_conversation_idx').on(
            t.conversationId,
            t.createdAt,
        ),
        check(
            'conversation_content_proposals_version',
            sql`${t.baseBranchVersion}>0 and (${t.appliedBranchVersion} is null or ${t.appliedBranchVersion}>${t.baseBranchVersion})`,
        ),
        check(
            'conversation_content_proposals_applied',
            sql`(${t.appliedAt} is null) = (${t.appliedBranchVersion} is null)`,
        ),
    ],
);

export const conversationProposalCopyReceiptsTable = pgTable(
    'conversation_proposal_copy_receipts',
    {
        proposalId: uuid('proposal_id')
            .notNull()
            .references(() => conversationContentProposalsTable.id, {
                onDelete: 'cascade',
            }),
        requestId: uuid('request_id').notNull(),
        insertionPosition: integer('insertion_position'),
    },
    (t) => [primaryKey({ columns: [t.proposalId, t.requestId] })],
);
