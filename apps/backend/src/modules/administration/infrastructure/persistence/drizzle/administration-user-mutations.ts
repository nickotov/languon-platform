import type { AdminMutationPrincipal } from '../../../application/admin-mutation-principal';
import type { AdminUserDetail } from '@languon/contracts';
import { and, count, eq, isNull, sql } from 'drizzle-orm';
import { RecentAuthenticationRequiredError } from '../../../../authentication/application/authentication-errors';
import { authSessionsTable } from '../../../../authentication/infrastructure/persistence/drizzle/schema';
import { User } from '../../../../users';
import { accountDeletionRequestsTable } from '../../../../users/infrastructure/persistence/drizzle/account-deletion-schema';
import {
    userEmailsTable,
    usersTable,
} from '../../../../users/infrastructure/persistence/drizzle/schema';
import {
    AdminAccessDeniedError,
    AdminCancellationJournalUnavailableError,
    AdminDeletionCancellationUnavailableError,
    AdminLastOwnerForbiddenError,
    AdminUserNotFoundError,
    AdminUserStateConflictError,
} from '../../../application/administration-errors';
import type { AdminUserMutationInput } from '../../../application/ports/administration-store';
import {
    auditValues,
    type AdministrationStoreContext,
    type AdministrationTransaction,
} from './administration-persistence-support';
import { readUser } from './administration-read-operations';
import { activeOwnerMutationLock } from './owner-lock';
import { adminAuditEventsTable, adminMembershipsTable } from './schema';

export function disableUser(
    persistence: AdministrationStoreContext,
    input: AdminUserMutationInput,
) {
    return mutateUser(persistence, input, 'disable');
}

export function restoreUser(
    persistence: AdministrationStoreContext,
    input: AdminUserMutationInput,
) {
    return mutateUser(persistence, input, 'restore');
}

export function cancelUserDeletion(
    persistence: AdministrationStoreContext,
    input: AdminUserMutationInput,
): Promise<AdminUserDetail> {
    return persistence.database.transaction(async (transaction) => {
        await transaction.execute(
            sql`select pg_advisory_xact_lock(${activeOwnerMutationLock})`,
        );

        await transaction.execute(
            sql`select pg_advisory_xact_lock(hashtextextended(${input.targetUserId}, 76021941))`,
        );

        const operationTime = await authorizeLockedAdminMutation(transaction, {
            actor: { id: input.actorUserId },
            sessionId: input.actorSessionId,
        });

        // The purge worker takes these same locks in this order. Its claim
        // and this cancellation cannot both commit for one request.
        const [request] = await transaction
            .select({ state: accountDeletionRequestsTable.state })
            .from(accountDeletionRequestsTable)
            .where(eq(accountDeletionRequestsTable.userId, input.targetUserId))
            .limit(1)
            .for('update');

        if (request?.state !== 'pending') {
            throw new AdminDeletionCancellationUnavailableError();
        }

        const [row] = await transaction
            .select({
                createdAt: usersTable.createdAt,
                handle: usersTable.handle,
                id: usersTable.id,
                status: usersTable.status,
                updatedAt: usersTable.updatedAt,
                version: usersTable.version,
            })
            .from(usersTable)
            .where(eq(usersTable.id, input.targetUserId))
            .limit(1)
            .for('update');

        if (!row) {
            throw new AdminUserNotFoundError();
        }

        if (row.version !== input.expectedVersion) {
            throw new AdminUserStateConflictError();
        }

        if (row.status !== 'deletion_pending') {
            throw new AdminDeletionCancellationUnavailableError();
        }

        // Fail closed if the independent recovery journal cannot record
        // the cancellation while both rows are still locked. A journal
        // write followed by SQL rollback is harmless: the recovery gate
        // requires a committed active user at this exact version.
        try {
            await persistence.cancellationJournal.recordCancellation({
                cancelledAt: operationTime,
                userId: row.id,
                userVersion: row.version + 1,
            });
        } catch {
            // The transport failure is intentionally not logged here:
            // the writer owns diagnostics, and user data must stay out of logs.
            throw new AdminCancellationJournalUnavailableError();
        }

        const changed = await transaction
            .update(accountDeletionRequestsTable)
            .set({
                leaseDeadline: null,
                leaseWorkerId: null,
                state: 'cancelled',
                updatedAt: operationTime,
            })
            .where(
                and(
                    eq(accountDeletionRequestsTable.userId, input.targetUserId),
                    eq(accountDeletionRequestsTable.state, 'pending'),
                ),
            )
            .returning({ userId: accountDeletionRequestsTable.userId });

        if (changed.length !== 1) {
            throw new AdminDeletionCancellationUnavailableError();
        }

        const updated = await transaction
            .update(usersTable)
            .set({
                status: 'active',
                updatedAt: operationTime,
                version: row.version + 1,
            })
            .where(
                and(
                    eq(usersTable.id, row.id),
                    eq(usersTable.status, 'deletion_pending'),
                    eq(usersTable.version, row.version),
                ),
            )
            .returning({ id: usersTable.id });

        if (updated.length !== 1) {
            throw new AdminUserStateConflictError();
        }

        await transaction.insert(adminAuditEventsTable).values(
            auditValues({
                action: 'user_deletion_cancelled',
                actorUserId: input.actorUserId,
                afterStatus: 'active',
                afterVersion: row.version + 1,
                beforeStatus: row.status,
                beforeVersion: row.version,
                ...input.audit,
                expiresAt: new Date(
                    operationTime.getTime() +
                        (input.audit.expiresAt.getTime() -
                            input.audit.occurredAt.getTime()),
                ),
                occurredAt: operationTime,
                outcome: 'success',
                reason: input.reason,
                targetUserId: input.targetUserId,
            }),
        );

        const detail = await readUser(persistence, transaction, row.id);
        if (!detail) {
            throw new AdminUserNotFoundError();
        }

        return detail;
    });
}

export async function mutateUser(
    persistence: AdministrationStoreContext,
    input: AdminUserMutationInput,
    operation: 'disable' | 'restore',
): Promise<AdminUserDetail> {
    return persistence.database.transaction(async (transaction) => {
        await transaction.execute(
            sql`select pg_advisory_xact_lock(${activeOwnerMutationLock})`,
        );

        await transaction.execute(
            sql`select pg_advisory_xact_lock(hashtextextended(${input.targetUserId}, 76021941))`,
        );

        const operationTime = await authorizeLockedAdminMutation(transaction, {
            actor: { id: input.actorUserId },
            sessionId: input.actorSessionId,
        });

        const [row] = await transaction
            .select({
                createdAt: usersTable.createdAt,
                handle: usersTable.handle,
                id: usersTable.id,
                status: usersTable.status,
                updatedAt: usersTable.updatedAt,
                verifiedAt: userEmailsTable.verifiedAt,
                version: usersTable.version,
            })
            .from(usersTable)
            .innerJoin(
                userEmailsTable,
                and(
                    eq(userEmailsTable.userId, usersTable.id),
                    eq(userEmailsTable.isPrimary, true),
                ),
            )
            .where(eq(usersTable.id, input.targetUserId))
            .limit(1)
            .for('update');

        if (!row) {
            throw new AdminUserNotFoundError();
        }

        if (row.version !== input.expectedVersion) {
            throw new AdminUserStateConflictError();
        }

        if (row.status === 'deletion_pending' || row.status === 'purged') {
            throw new AdminUserStateConflictError();
        }

        if (operation === 'disable' && row.status === 'active') {
            await assertNotLastOwner(persistence, transaction, row.id);
        }

        const current = User.restore(row);
        let updated: User;
        try {
            updated =
                operation === 'disable'
                    ? current.disable(operationTime)
                    : current.restoreAvailability(
                          row.verifiedAt !== null,
                          operationTime,
                      );
        } catch {
            throw new AdminUserStateConflictError();
        }

        const changed = await transaction
            .update(usersTable)
            .set({
                status: updated.status,
                updatedAt: updated.updatedAt,
                version: updated.version,
            })
            .where(
                and(
                    eq(usersTable.id, updated.id),
                    eq(usersTable.version, input.expectedVersion),
                ),
            )
            .returning({ id: usersTable.id });

        if (changed.length !== 1) {
            throw new AdminUserStateConflictError();
        }

        if (operation === 'disable') {
            await transaction
                .update(authSessionsTable)
                .set({
                    revokedAt: operationTime,
                    revocationReason: 'disabled_user',
                    updatedAt: operationTime,
                })
                .where(
                    and(
                        eq(authSessionsTable.userId, input.targetUserId),
                        isNull(authSessionsTable.revokedAt),
                    ),
                );
        }

        await transaction.insert(adminAuditEventsTable).values(
            auditValues({
                action:
                    operation === 'disable' ? 'user_disabled' : 'user_restored',
                actorUserId: input.actorUserId,
                afterStatus: updated.status,
                afterVersion: updated.version,
                beforeStatus: current.status,
                beforeVersion: current.version,
                ...input.audit,
                expiresAt: new Date(
                    operationTime.getTime() +
                        (input.audit.expiresAt.getTime() -
                            input.audit.occurredAt.getTime()),
                ),
                occurredAt: operationTime,
                outcome: 'success',
                reason: input.reason,
                targetUserId: input.targetUserId,
            }),
        );

        const detail = await readUser(persistence, transaction, updated.id);
        if (!detail) {
            throw new AdminUserNotFoundError();
        }

        return detail;
    });
}

/** Serialize owner revocation, then user disable and session rotation before touching a protected resource. */
export async function authorizeAdminHttpMutation(
    transaction: AdministrationTransaction,
    principal: AdminMutationPrincipal,
    requireFresh = true,
): Promise<Date> {
    await transaction.execute(
        sql`select pg_advisory_xact_lock(${activeOwnerMutationLock})`,
    );

    return authorizeLockedAdminMutation(transaction, principal, requireFresh);
}

async function authorizeLockedAdminMutation(
    transaction: AdministrationTransaction,
    principal: AdminMutationPrincipal,
    requireFresh = true,
): Promise<Date> {
    const [owner] = await transaction
        .select({ status: usersTable.status })
        .from(usersTable)
        .where(eq(usersTable.id, principal.actor.id))
        .for('share');

    if (owner?.status !== 'active') {
        throw new AdminAccessDeniedError();
    }

    const [membership] = await transaction
        .select({ role: adminMembershipsTable.role })
        .from(adminMembershipsTable)
        .innerJoin(
            userEmailsTable,
            and(
                eq(userEmailsTable.userId, adminMembershipsTable.userId),
                eq(userEmailsTable.isPrimary, true),
                sql`${userEmailsTable.verifiedAt} is not null`,
            ),
        )
        .where(
            and(
                eq(adminMembershipsTable.userId, principal.actor.id),
                isNull(adminMembershipsTable.revokedAt),
            ),
        )
        .for('share');

    if (membership?.role !== 'owner') {
        throw new AdminAccessDeniedError();
    }

    // Take the session lock before reading the clock so waiting never extends its expiry or freshness.
    const [session] = await transaction
        .select({
            authenticatedAt: authSessionsTable.authenticatedAt,
            revokedAt: authSessionsTable.revokedAt,
            rotatedAt: authSessionsTable.rotatedAt,
            expiresAt: authSessionsTable.absoluteExpiresAt,
        })
        .from(authSessionsTable)
        .where(
            and(
                eq(authSessionsTable.id, principal.sessionId),
                eq(authSessionsTable.userId, principal.actor.id),
            ),
        )
        .for('update');

    if (!session) {
        throw new AdminAccessDeniedError();
    }

    const at = await adminMutationTime(transaction);
    if (
        session.revokedAt ||
        session.rotatedAt ||
        session.expiresAt.getTime() <= at.getTime()
    ) {
        throw new AdminAccessDeniedError();
    }

    const authenticationAge = at.getTime() - session.authenticatedAt.getTime();
    if (
        requireFresh &&
        (authenticationAge < 0 || authenticationAge >= 5 * 60_000)
    ) {
        throw new RecentAuthenticationRequiredError();
    }

    return at;
}

export async function adminMutationTime(
    transaction: AdministrationTransaction,
): Promise<Date> {
    const [clock] = await transaction.execute<{ value: string }>(
        sql`select clock_timestamp()::text as value`,
    );
    const at = new Date(clock?.value ?? Number.NaN);

    if (!Number.isFinite(at.getTime())) {
        throw new AdminAccessDeniedError();
    }

    return at;
}

export async function assertNotLastOwner(
    persistence: AdministrationStoreContext,
    transaction: AdministrationTransaction,
    targetUserId: string,
): Promise<void> {
    const [targetMembership, ownerCount] = await Promise.all([
        transaction
            .select({ id: adminMembershipsTable.id })
            .from(adminMembershipsTable)
            .where(
                and(
                    eq(adminMembershipsTable.userId, targetUserId),
                    isNull(adminMembershipsTable.revokedAt),
                ),
            )
            .limit(1),
        transaction
            .select({ value: count() })
            .from(adminMembershipsTable)
            .innerJoin(
                usersTable,
                eq(usersTable.id, adminMembershipsTable.userId),
            )
            .where(
                and(
                    isNull(adminMembershipsTable.revokedAt),
                    eq(adminMembershipsTable.role, 'owner'),
                    eq(usersTable.status, 'active'),
                ),
            ),
    ]);

    if (targetMembership.length && (ownerCount[0]?.value ?? 0) <= 1) {
        throw new AdminLastOwnerForbiddenError();
    }
}
