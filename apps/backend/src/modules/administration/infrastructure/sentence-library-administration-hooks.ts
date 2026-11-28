import { dictionariesTable } from '../../dictionaries/infrastructure/persistence/drizzle/schema';
import { activeOwnerMutationLock } from './persistence/drizzle/owner-lock';
import { authorizeAdminHttpMutation } from './persistence/drizzle/administration-user-mutations';
import { asc, eq, inArray, lte, sql } from 'drizzle-orm';
import { usersTable } from '../../users/infrastructure/persistence/drizzle/schema';
import { adminAuditEventsTable } from './persistence/drizzle/schema';
import type { SentenceLibraryAdminHooks } from '../../learning/infrastructure/persistence/drizzle/drizzle-sentence-library-store';
import { sentenceLibraryAuditAction } from '../application/sentence-library-audit-action';

/** Both the live actor guard and successful audit commit with the learning mutation. */
export function createSentenceLibraryAdministrationHooks(): SentenceLibraryAdminHooks {
    return {
        async authorizeAdmin(transaction, scope, write) {
            await transaction.execute(
                sql`select pg_advisory_xact_lock(${activeOwnerMutationLock})`,
            );

            // Match learning's stable user-lock order, including the actor before any actor row lock.
            const dictionary = scope.dictionaryId
                ? (
                      await transaction
                          .select({ ownerId: dictionariesTable.ownerId })
                          .from(dictionariesTable)
                          .where(eq(dictionariesTable.id, scope.dictionaryId))
                  )[0]
                : undefined;
            const userIds = [
                ...new Set([
                    scope.actorId,
                    scope.targetUserId,
                    ...(dictionary ? [dictionary.ownerId] : []),
                ]),
            ].sort();

            await transaction
                .select({ id: usersTable.id })
                .from(usersTable)
                .where(inArray(usersTable.id, userIds))
                .orderBy(asc(usersTable.id))
                .for('update');

            await authorizeAdminHttpMutation(
                transaction,
                {
                    actor: { id: scope.actorId },
                    sessionId: scope.actorSessionId,
                },
                write,
            );
        },
        async onAdminMutation(transaction, scope, input, result, now) {
            await transaction.insert(adminAuditEventsTable).values({
                id: scope.audit.id,
                actorUserId: scope.actorId,
                targetUserId: scope.targetUserId,
                action: sentenceLibraryAuditAction(input.operation),
                outcome: 'success',
                reason: input.reason,
                correlationId: scope.audit.correlationId,
                beforeVersion: null,
                afterVersion: null,
                metadata: {
                    targetKind: 'sentence_library',
                    dictionaryId: scope.dictionaryId,
                    operationId: input.operationId,
                    selectionKind: input.selection.type,
                    affectedCount: result.affectedCount,
                },
                occurredAt: now,
                expiresAt: scope.audit.expiresAt,
            });

            await transaction
                .delete(adminAuditEventsTable)
                .where(lte(adminAuditEventsTable.expiresAt, now));
        },
    };
}
