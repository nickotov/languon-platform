import { and, eq, sql } from 'drizzle-orm';
import { KnowledgeDomainError } from '../../../domain/knowledge';
import { eraseSettledExerciseEvaluations } from './exercise-evaluation-store';
import {
    knowledgeExerciseResetReceiptsTable as receipts,
    knowledgeLearnerAttemptsTable as attempts,
    knowledgeLearnerEventsTable as events,
} from './learner-schema';
import type { KnowledgeTransaction } from './knowledge-transaction';

/** readLearnerNote locks the actor before admission, private writes, and reset. */
export async function eraseExerciseHistory(
    tx: KnowledgeTransaction,
    actorId: string,
    noteId: string,
    exerciseId?: string,
) {
    await eraseSettledExerciseEvaluations(tx, actorId, noteId, exerciseId);
    // Keep the accepted UUIDs inside PostgreSQL even for histories larger than the read window.
    await tx.execute(sql`
        WITH removed AS (
            DELETE FROM ${attempts}
            WHERE actor_id = ${actorId} AND note_id = ${noteId}
            ${exerciseId ? sql`AND exercise_id = ${exerciseId}` : sql``}
            RETURNING actor_id, note_id, id
        ) INSERT INTO ${receipts} (actor_id, note_id, id, kind)
          SELECT actor_id, note_id, id, 'attempt' FROM removed
    `);

    await tx.execute(sql`
        WITH removed AS (
            DELETE FROM ${events}
            WHERE actor_id = ${actorId} AND note_id = ${noteId}
              AND result->>'kind' IN ('hint-used', 'answer-revealed')
            ${exerciseId ? sql`AND result->>'blockId' = ${exerciseId}` : sql``}
            RETURNING actor_id, note_id, id
        ) INSERT INTO ${receipts} (actor_id, note_id, id, kind)
          SELECT actor_id, note_id, id, 'event' FROM removed
    `);
}

export async function rejectErasedWrite(
    tx: KnowledgeTransaction,
    actorId: string,
    kind: 'attempt' | 'event',
    id: string,
) {
    const [erased] = await tx
        .select({ id: receipts.id })
        .from(receipts)
        .where(
            and(
                eq(receipts.actorId, actorId),
                eq(receipts.kind, kind),
                eq(receipts.id, id),
            ),
        );

    if (erased) {
        throw new KnowledgeDomainError(
            'idempotency_conflict',
            'This practice operation was erased. Start a new attempt.',
        );
    }
}
