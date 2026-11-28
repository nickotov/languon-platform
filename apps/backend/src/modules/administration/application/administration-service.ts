import { sentenceLibraryAuditAction } from './sentence-library-audit-action';
import type {
    AdminPrincipal,
    AdminSessionIdentity,
} from './admin-mutation-principal';
import { mutateCreditAccount } from './use-cases/mutate-credit-account';
import type {
    AdminActor,
    AdminAuditAction,
    AdminSentenceDictionaryQuery,
    AdminSentenceLibraryQuery,
    AdminSentenceLibrarySnapshotRequest,
    AdminSentenceLibraryMutationRequest,
    AdminAiCreditAdjustmentRequest,
    AdminAiCreditPolicyMutationRequest,
    AdminAiCreditsQuery,
    AdminAiSettingsMutationRequest,
    AdminAuditEventsQuery,
    AdminReason,
    AdminUserStatusMutationRequest,
    AdminUsersQuery,
    AdminUserStatus,
} from '@languon/contracts';

import type { AuthenticationService } from '../../authentication';
import { RecentAuthenticationRequiredError } from '../../authentication/application/authentication-errors';
import type { AdminSentenceLibrary } from './ports/admin-sentence-library';
import { SentenceLibraryDeletionBusyError } from '../../learning/application/ports/sentence-library-store';
import {
    SentenceConflictError,
    SentenceUnavailableError,
} from '../../learning';
import { AdminSentenceLibraryUnavailableError } from './administration-errors';
import type { Clock } from '../../authentication';
import type { IdGenerator } from '../../authentication';
import {
    AdminAccessDeniedError,
    AdminAiSettingsConflictError,
    AdminAiSettingsUnavailableError,
    AdminDeletionCancellationUnavailableError,
    AdminLastOwnerForbiddenError,
    AdminSelfDisableForbiddenError,
    AdminUserNotFoundError,
    AdminUserStateConflictError,
} from './administration-errors';
import type {
    AdministrationStore,
    AdminAiSettingsMutationInput,
    AdminUserMutationInput,
} from './ports/administration-store';

import { auditRetentionMilliseconds } from './administration-audit-retention';

export interface AdministrationServiceDependencies {
    authentication: AuthenticationService;
    clock: Clock;
    ids: IdGenerator;
    store: AdministrationStore;
    sentenceLibrary?: AdminSentenceLibrary;
}

export class AdministrationService {
    public constructor(
        private readonly dependencies: AdministrationServiceDependencies,
    ) {}

    public async authorizeOperation(
        identity: AdminSessionIdentity,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity, correlationId);
        if (principal.actor.role !== 'owner') {
            throw new AdminAccessDeniedError();
        }

        return principal;
    }

    public async authorizeSensitiveOperation(
        identity: AdminSessionIdentity,
        correlationId: string,
    ) {
        const principal = await this.authorizeOperation(
            identity,
            correlationId,
        );

        await this.requireRecent(principal);

        return principal;
    }

    public async currentActor(
        identity: AdminSessionIdentity,
    ): Promise<AdminActor> {
        return (await this.authorize(identity)).actor;
    }

    public async assertActiveMembership(userId: string, correlationId: string) {
        const membership =
            await this.dependencies.store.findActiveMembership(userId);

        if (membership) {
            return membership;
        }

        await this.recordRejected({
            action: 'access_denied',
            actorUserId: userId,
            correlationId,
            reason: 'Administrator membership is not active',
        });

        throw new AdminAccessDeniedError();
    }

    public async dashboard(identity: AdminSessionIdentity) {
        await this.authorize(identity);

        return this.dependencies.store.dashboard();
    }

    public async listUsers(
        identity: AdminSessionIdentity,
        query: AdminUsersQuery,
    ) {
        await this.authorize(identity);

        return this.dependencies.store.listUsers(query);
    }

    public async user(identity: AdminSessionIdentity, userId: string) {
        await this.authorize(identity);

        return this.dependencies.store.findUser(userId);
    }

    public async listAuditEvents(
        identity: AdminSessionIdentity,
        query: AdminAuditEventsQuery,
    ) {
        await this.authorize(identity);

        return this.dependencies.store.listAuditEvents(query);
    }

    public async aiSettings(identity: AdminSessionIdentity) {
        await this.authorize(identity);

        return this.dependencies.store.aiSettings();
    }

    public async aiCredits(
        identity: AdminSessionIdentity,
        targetUserId: string,
        query: AdminAiCreditsQuery,
    ) {
        await this.authorize(identity);

        return this.dependencies.store.aiCredits(
            targetUserId,
            query,
            this.dependencies.clock.now(),
        );
    }

    public async updateAiCreditPolicy(
        identity: AdminSessionIdentity,
        targetUserId: string,
        input: AdminAiCreditPolicyMutationRequest,
        correlationId: string,
    ) {
        return this.mutateAiCredits(
            'ai_credit_policy_updated',
            identity,
            targetUserId,
            input,
            correlationId,
        );
    }

    public async adjustAiCredits(
        identity: AdminSessionIdentity,
        targetUserId: string,
        input: AdminAiCreditAdjustmentRequest,
        correlationId: string,
    ) {
        return this.mutateAiCredits(
            'ai_credits_adjusted',
            identity,
            targetUserId,
            input,
            correlationId,
        );
    }

    public async updateAiSettings(
        identity: AdminSessionIdentity,
        input: AdminAiSettingsMutationRequest,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity, correlationId);
        try {
            await this.requireRecent(principal);
            const occurredAt = this.dependencies.clock.now();
            const mutation: AdminAiSettingsMutationInput = {
                ...input,
                actorSessionId: principal.sessionId,
                actorUserId: principal.actor.id,
                audit: {
                    correlationId,
                    expiresAt: new Date(
                        occurredAt.getTime() + auditRetentionMilliseconds,
                    ),
                    id: this.dependencies.ids.generate(),
                    occurredAt,
                },
                revisionId: this.dependencies.ids.generate(),
            };

            return await this.dependencies.store.updateAiSettings(mutation);
        } catch (error) {
            if (!(
                error instanceof AdminAiSettingsConflictError ||
                error instanceof AdminAiSettingsUnavailableError ||
                error instanceof RecentAuthenticationRequiredError ||
                error instanceof AdminAccessDeniedError
            )) {
                throw error;
            }

            const current = await this.dependencies.store.aiSettings();
            await this.recordRejected({
                action: 'ai_settings_updated',
                actorUserId: principal.actor.id,
                ...(current.settings.version > 0
                    ? { beforeVersion: current.settings.version }
                    : {}),
                correlationId,
                metadata: {
                    expectedVersion: input.expectedVersion,
                    rejection:
                        error instanceof AdminAiSettingsConflictError
                            ? 'ai_settings_conflict'
                            : error instanceof AdminAiSettingsUnavailableError
                              ? 'capability_unavailable'
                              : error instanceof
                                  RecentAuthenticationRequiredError
                                ? 'recent_authentication_required'
                                : 'admin_access_denied',
                    targetKind: 'dictionary_ai_configuration',
                    targetId: 'global',
                },
                reason: input.reason,
            });

            throw error;
        }
    }

    public async disableUser(
        identity: AdminSessionIdentity,
        targetUserId: string,
        input: AdminUserStatusMutationRequest,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity, correlationId);
        if (principal.actor.id === targetUserId) {
            const current =
                await this.dependencies.store.findUser(targetUserId);

            await this.recordRejected({
                action: 'user_disabled',
                actorUserId: principal.actor.id,
                ...(current
                    ? {
                          beforeStatus: current.status,
                          beforeVersion: current.version,
                      }
                    : {}),
                correlationId,
                metadata: {
                    expectedVersion: input.expectedVersion,
                    rejection: 'self_disable_forbidden',
                    requestedTargetUserId: targetUserId,
                },
                reason: input.reason,
                targetUserId,
            });

            throw new AdminSelfDisableForbiddenError();
        }

        return this.mutateUser(
            'user_disabled',
            principal,
            targetUserId,
            input,
            correlationId,
        );
    }

    public async restoreUser(
        identity: AdminSessionIdentity,
        targetUserId: string,
        input: AdminUserStatusMutationRequest,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity, correlationId);

        return this.mutateUser(
            'user_restored',
            principal,
            targetUserId,
            input,
            correlationId,
        );
    }

    public async cancelUserDeletion(
        identity: AdminSessionIdentity,
        targetUserId: string,
        input: AdminUserStatusMutationRequest,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity, correlationId);

        return this.mutateUser(
            'user_deletion_cancelled',
            principal,
            targetUserId,
            input,
            correlationId,
        );
    }

    private async authorize(
        identity: AdminSessionIdentity,
        correlationId = this.dependencies.ids.generate(),
    ): Promise<AdminPrincipal> {
        const { account } =
            await this.dependencies.authentication.requireActiveSession({
                sessionId: identity.sessionId,
                userId: identity.userId,
            });
        const membership = await this.assertActiveMembership(
            identity.userId,
            correlationId,
        );

        return {
            actor: {
                id: identity.userId,
                primaryEmail: account.email.toLowerCase(),
                role: membership.role,
            },
            sessionId: identity.sessionId,
        };
    }

    private async mutateUser(
        action: 'user_disabled' | 'user_restored' | 'user_deletion_cancelled',
        principal: AdminPrincipal,
        targetUserId: string,
        input: AdminUserStatusMutationRequest,
        correlationId: string,
    ) {
        try {
            await this.requireRecent(principal);
            const mutation = this.mutationInput(
                principal,
                targetUserId,
                input,
                correlationId,
            );

            if (action === 'user_disabled') {
                return this.dependencies.store.disableUser(mutation);
            }

            if (action === 'user_restored') {
                return this.dependencies.store.restoreUser(mutation);
            }

            return this.dependencies.store.cancelUserDeletion(mutation);
        } catch (error) {
            if (!isAuditableMutationRejection(error)) {
                throw error;
            }

            const current =
                await this.dependencies.store.findUser(targetUserId);

            await this.recordRejected({
                action,
                actorUserId: principal.actor.id,
                ...(current
                    ? {
                          beforeStatus: current.status,
                          beforeVersion: current.version,
                          targetUserId: current.id,
                      }
                    : {}),
                correlationId,
                metadata: {
                    expectedVersion: input.expectedVersion,
                    rejection: rejectionCode(error),
                    requestedTargetUserId: targetUserId,
                },
                reason: input.reason,
            });

            throw error;
        }
    }

    private async mutateAiCredits(
        action: 'ai_credit_policy_updated' | 'ai_credits_adjusted',
        identity: AdminSessionIdentity,
        targetUserId: string,
        input:
            AdminAiCreditPolicyMutationRequest | AdminAiCreditAdjustmentRequest,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity, correlationId);
        try {
            await this.requireRecent(principal);
        } catch (error) {
            if (!(error instanceof RecentAuthenticationRequiredError)) {
                throw error;
            }

            const target = await this.dependencies.store.findUser(targetUserId);
            await this.recordRejected({
                action,
                actorUserId: principal.actor.id,
                correlationId,
                metadata: {
                    expectedVersion: input.expectedVersion,
                    rejection: 'recent_authentication_required',
                    requestedTargetUserId: targetUserId,
                    targetId: targetUserId,
                    targetKind: 'ai_credit_account',
                },
                reason: input.reason,
                ...(target ? { targetUserId: target.id } : {}),
            });

            throw error;
        }

        return mutateCreditAccount(
            this.dependencies,
            principal,
            action,
            targetUserId,
            input,
            correlationId,
        );
    }

    async sentenceDictionaries(
        identity: AdminSessionIdentity,
        targetUserId: string,
        query: AdminSentenceDictionaryQuery,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity);
        const scope = {
            actorId: principal.actor.id,
            actorSessionId: principal.sessionId,
            targetUserId,
            audit: {
                id: this.dependencies.ids.generate(),
                correlationId,
                expiresAt: new Date(
                    this.dependencies.clock.now().getTime() +
                        auditRetentionMilliseconds,
                ),
            },
        };

        return this.requireSentenceLibrary().adminDictionaries(
            scope,
            query,
            this.sentenceLibraryContext(),
        );
    }

    async sentenceLibraryList(
        identity: AdminSessionIdentity,
        targetUserId: string,
        dictionaryId: string,
        query: AdminSentenceLibraryQuery,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity);
        const library = this.requireSentenceLibrary();

        return library.adminList(
            this.sentenceLibraryScope(
                principal,
                targetUserId,
                dictionaryId,
                correlationId,
            ),
            query,
            this.sentenceLibraryContext(),
        );
    }

    async sentenceLibraryDetail(
        identity: AdminSessionIdentity,
        targetUserId: string,
        dictionaryId: string,
        exerciseId: string,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity);
        const library = this.requireSentenceLibrary();

        return library.adminDetail(
            this.sentenceLibraryScope(
                principal,
                targetUserId,
                dictionaryId,
                correlationId,
            ),
            exerciseId,
            this.sentenceLibraryContext(),
        );
    }

    async sentenceLibrarySnapshot(
        identity: AdminSessionIdentity,
        targetUserId: string,
        dictionaryId: string,
        input: AdminSentenceLibrarySnapshotRequest,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity);
        await this.requireRecent(principal);

        return this.requireSentenceLibrary().adminSnapshot(
            this.sentenceLibraryScope(
                principal,
                targetUserId,
                dictionaryId,
                correlationId,
            ),
            input,
            this.sentenceLibraryContext(),
        );
    }

    async mutateSentenceLibrary(
        identity: AdminSessionIdentity,
        targetUserId: string,
        dictionaryId: string,
        input: AdminSentenceLibraryMutationRequest,
        correlationId: string,
    ) {
        const principal = await this.authorize(identity);
        try {
            await this.requireRecent(principal);

            return await this.requireSentenceLibrary().adminMutate(
                this.sentenceLibraryScope(
                    principal,
                    targetUserId,
                    dictionaryId,
                    correlationId,
                ),
                input,
                this.sentenceLibraryContext(),
            );
        } catch (error) {
            const code =
                error instanceof SentenceLibraryDeletionBusyError
                    ? 'sentence_library_deletion_busy'
                    : error instanceof SentenceConflictError
                      ? 'sentence_library_conflict'
                      : error instanceof SentenceUnavailableError ||
                          error instanceof AdminSentenceLibraryUnavailableError
                        ? 'sentence_library_unavailable'
                        : isAuditableMutationRejection(error)
                          ? rejectionCode(error)
                          : null;
            const target = code
                ? await this.dependencies.store.findUser(targetUserId)
                : null;

            if (code) {
                await this.recordRejected({
                    action: sentenceLibraryAuditAction(input.operation),
                    actorUserId: principal.actor.id,
                    ...(target ? { targetUserId } : {}),
                    correlationId,
                    reason: input.reason,
                    metadata: {
                        targetKind: 'sentence_library',
                        requestedTargetUserId: targetUserId,
                        dictionaryId,
                        operationId: input.operationId,
                        selectionKind: input.selection.type,
                        code,
                    },
                });
            }

            throw error;
        }
    }

    private requireSentenceLibrary(): AdminSentenceLibrary {
        if (!this.dependencies.sentenceLibrary) {
            throw new AdminSentenceLibraryUnavailableError();
        }

        return this.dependencies.sentenceLibrary;
    }

    private sentenceLibraryScope(
        principal: AdminPrincipal,
        targetUserId: string,
        dictionaryId: string,
        correlationId: string,
    ) {
        return {
            actorId: principal.actor.id,
            actorSessionId: principal.sessionId,
            targetUserId,
            dictionaryId,
            audit: {
                id: this.dependencies.ids.generate(),
                correlationId,
                expiresAt: new Date(
                    this.dependencies.clock.now().getTime() +
                        auditRetentionMilliseconds,
                ),
            },
        };
    }

    private sentenceLibraryContext() {
        return {
            now: this.dependencies.clock.now(),
            signal: new AbortController().signal,
        };
    }

    private async requireRecent(principal: AdminPrincipal): Promise<void> {
        await this.dependencies.authentication.requireRecentlyAuthenticatedSession(
            {
                sessionId: principal.sessionId,
                userId: principal.actor.id,
            },
        );
    }

    private mutationInput(
        principal: AdminPrincipal,
        targetUserId: string,
        input: AdminUserStatusMutationRequest,
        correlationId: string,
    ): AdminUserMutationInput {
        const occurredAt = this.dependencies.clock.now();

        return {
            actorSessionId: principal.sessionId,
            actorUserId: principal.actor.id,
            audit: {
                correlationId,
                expiresAt: new Date(
                    occurredAt.getTime() + auditRetentionMilliseconds,
                ),
                id: this.dependencies.ids.generate(),
                occurredAt,
            },
            expectedVersion: input.expectedVersion,
            reason: input.reason,
            targetUserId,
        };
    }

    private async recordRejected(input: {
        action: AdminAuditAction;
        actorUserId: string;
        beforeStatus?: AdminUserStatus;
        beforeVersion?: number;
        correlationId: string;
        metadata?: Record<string, unknown>;
        reason: AdminReason | string;
        targetUserId?: string;
    }): Promise<void> {
        const occurredAt = this.dependencies.clock.now();
        await this.dependencies.store.recordAudit({
            action: input.action,
            actorUserId: input.actorUserId,
            ...(input.beforeStatus ? { beforeStatus: input.beforeStatus } : {}),
            ...(input.beforeVersion
                ? { beforeVersion: input.beforeVersion }
                : {}),
            correlationId: input.correlationId,
            expiresAt: new Date(
                occurredAt.getTime() + auditRetentionMilliseconds,
            ),
            id: this.dependencies.ids.generate(),
            ...(input.metadata ? { metadata: input.metadata } : {}),
            occurredAt,
            outcome: 'rejected',
            reason: input.reason,
            ...(input.targetUserId ? { targetUserId: input.targetUserId } : {}),
        });
    }
}

function isAuditableMutationRejection(error: unknown): error is Error {
    return (
        error instanceof AdminAccessDeniedError ||
        error instanceof AdminLastOwnerForbiddenError ||
        error instanceof AdminUserNotFoundError ||
        error instanceof AdminUserStateConflictError ||
        error instanceof AdminDeletionCancellationUnavailableError ||
        error instanceof RecentAuthenticationRequiredError
    );
}

function rejectionCode(error: Error): string {
    if (error instanceof AdminAccessDeniedError) {
        return 'admin_access_denied';
    }

    if (error instanceof AdminLastOwnerForbiddenError) {
        return 'last_owner_forbidden';
    }

    if (error instanceof AdminUserNotFoundError) {
        return 'user_not_found';
    }

    if (error instanceof AdminUserStateConflictError) {
        return 'user_state_conflict';
    }

    if (error instanceof AdminDeletionCancellationUnavailableError) {
        return 'deletion_cancellation_unavailable';
    }

    return 'recent_authentication_required';
}
