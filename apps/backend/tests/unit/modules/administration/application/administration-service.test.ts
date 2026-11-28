import { createAdministrationHttpOperations } from '../../../../../src/modules/administration/interface/http/administration-http-operations';
import { describe, expect, it, vi } from 'vitest';
import type { AdminSentenceLibrary } from '../../../../../src/modules/administration/application/ports/admin-sentence-library';
import { SentenceLibraryDeletionBusyError } from '../../../../../src/modules/learning/application/ports/sentence-library-store';

import type { AuthenticationService } from '../../../../../src/modules/authentication/application/authentication-service';
import { RecentAuthenticationRequiredError } from '../../../../../src/modules/authentication/application/authentication-errors';
import type { AccessTokenSigner } from '../../../../../src/modules/authentication/application/ports/access-token';
import type { Clock } from '../../../../../src/modules/authentication/application/ports/clock';
import type { IdGenerator } from '../../../../../src/modules/authentication/application/ports/id-generator';
import {
    AdminAccessDeniedError,
    AdminAiCreditAccountConflictError,
    AdminSelfDisableForbiddenError,
} from '../../../../../src/modules/administration/application/administration-errors';
import { AdministrationService } from '../../../../../src/modules/administration/application/administration-service';
import type { AdministrationStore } from '../../../../../src/modules/administration/application/ports/administration-store';

const actorId = '0198c200-2cf4-7d47-9db5-337544133323';
const targetId = '0198c200-6e90-7caa-a0ce-93e7faf1405f';
const sessionId = '0198c200-9c28-7d02-81d4-1ea13de886a8';
const now = new Date('2026-08-20T08:00:00.000Z');

function setup(
    options: {
        membership?: boolean;
        sentenceLibrary?: AdminSentenceLibrary;
    } = {},
) {
    const store = {
        adjustAiCredits: vi.fn().mockResolvedValue({
            ok: true,
            response: creditResponse(),
        }),
        aiCredits: vi.fn().mockResolvedValue(creditResponse()),
        aiSettings: vi.fn().mockResolvedValue({
            providers: [],
            settings: {
                activeProvider: null,
                defaultModel: null,
                enabledModels: [],
                updatedAt: null,
                version: 0,
            },
        }),
        cancelUserDeletion: vi.fn().mockResolvedValue({ id: targetId }),
        dashboard: vi.fn(),
        disableUser: vi.fn().mockResolvedValue({ id: targetId }),
        findActiveMembership: vi.fn().mockResolvedValue(
            options.membership === false
                ? null
                : {
                      grantedAt: now,
                      id: '0198c201-599f-7ee5-98e2-932611f20abe',
                      role: 'owner',
                      userId: actorId,
                  },
        ),
        findUser: vi.fn(),
        listAuditEvents: vi.fn(),
        listUsers: vi.fn(),
        recordAudit: vi.fn().mockResolvedValue(undefined),
        restoreUser: vi.fn().mockResolvedValue({ id: targetId }),
        updateAiSettings: vi.fn().mockResolvedValue({
            providers: [],
            settings: {
                activeProvider: 'deepseek',
                defaultModel: 'deepseek-flash',
                enabledModels: ['deepseek-flash'],
                updatedAt: now.toISOString(),
                version: 1,
            },
        }),
        updateAiCreditPolicy: vi.fn().mockResolvedValue({
            ok: true,
            response: creditResponse(),
        }),
    } as unknown as AdministrationStore;
    const authentication = {
        requireActiveSession: vi.fn().mockResolvedValue({
            account: { email: 'Owner@Example.com' },
            session: { id: sessionId },
        }),
        requireRecentlyAuthenticatedSession: vi.fn().mockResolvedValue({}),
    } as unknown as AuthenticationService;
    const accessTokens = {
        verify: vi.fn().mockResolvedValue({
            sessionId,
            userId: actorId,
        }),
    } as unknown as AccessTokenSigner;
    let sequence = 0;
    const ids = {
        generate: () =>
            [
                '0198c202-0d06-7757-a7db-aef28ec4c747',
                '0198c202-45a1-7fa1-bbb3-b9a32a340b20',
                '0198c202-727d-7685-b926-1a9b2e8ef8be',
            ][sequence++] ?? '0198c202-9d49-7559-ac35-d13762fc3ee2',
    } satisfies IdGenerator;
    const clock = { now: () => now } satisfies Clock;

    return {
        authentication,
        service: createAdministrationHttpOperations(
            new AdministrationService({
                authentication,
                clock,
                ids,
                store,
                ...(options.sentenceLibrary
                    ? { sentenceLibrary: options.sentenceLibrary }
                    : {}),
            }),
            accessTokens,
        ),
        accessTokens,
        store,
    };
}

describe('AdministrationService', () => {
    it('rejects an invalid bearer before session lookup or an administrative read', async () => {
        const { service, accessTokens, authentication, store } = setup();
        vi.mocked(accessTokens.verify).mockRejectedValue(
            new Error('invalid bearer'),
        );

        await expect(
            service.aiCredits('invalid', targetId, { page: 1, pageSize: 10 }),
        ).rejects.toThrow('invalid bearer');

        expect(authentication.requireActiveSession).not.toHaveBeenCalled();
        expect(store.aiCredits).not.toHaveBeenCalled();
    });

    it('reads AI credits at the application clock time', async () => {
        const { service, store } = setup();

        await service.aiCredits('access-token', targetId, {
            page: 2,
            pageSize: 10,
        });

        expect(store.aiCredits).toHaveBeenCalledWith(
            targetId,
            { page: 2, pageSize: 10 },
            now,
        );
    });

    it('requires recent authentication and delegates an audited credit policy mutation', async () => {
        const { authentication, service, store } = setup();
        const input = {
            expectedVersion: 0,
            mode: 'unlimited' as const,
            reason: 'Enable support-approved unlimited access',
            unlimitedUntil: null,
        };

        await service.updateAiCreditPolicy(
            'access-token',
            targetId,
            input,
            '0198c203-6b64-71cd-877b-752ff3fe056f',
        );

        expect(
            authentication.requireRecentlyAuthenticatedSession,
        ).toHaveBeenCalledWith({ sessionId, userId: actorId });

        expect(store.updateAiCreditPolicy).toHaveBeenCalledWith(
            expect.objectContaining({
                ...input,
                actorSessionId: sessionId,
                actorUserId: actorId,
                targetUserId: targetId,
            }),
        );
    });

    it('throws the public conflict only after the store returns an audited rejection', async () => {
        const { service, store } = setup();
        vi.mocked(store.adjustAiCredits).mockResolvedValue({
            ok: false,
            rejection: 'account_conflict',
        });

        await expect(
            service.adjustAiCredits(
                'access-token',
                targetId,
                {
                    amountCredits: 100,
                    expectedVersion: 2,
                    expiresAt: null,
                    reason: 'Support approved a manual credit grant',
                },
                '0198c203-7c47-7334-9488-a1a5175127a5',
            ),
        ).rejects.toBeInstanceOf(AdminAiCreditAccountConflictError);

        expect(store.recordAudit).not.toHaveBeenCalled();
    });

    it('requires recent authentication and supplies immutable AI revision identity', async () => {
        const { authentication, service, store } = setup();
        const input = {
            activeProvider: 'deepseek' as const,
            defaultModel: 'deepseek-flash',
            enabledModels: ['deepseek-flash'],
            expectedVersion: 0,
            reason: 'Enable verified dictionary generation',
        };

        await service.updateAiSettings(
            'access-token',
            input,
            '0198c203-6b64-71cd-877b-752ff3fe056f',
        );

        expect(
            authentication.requireRecentlyAuthenticatedSession,
        ).toHaveBeenCalledWith({
            sessionId,
            userId: actorId,
        });

        expect(store.updateAiSettings).toHaveBeenCalledWith(
            expect.objectContaining({
                ...input,
                actorSessionId: sessionId,
                actorUserId: actorId,
                revisionId: expect.any(String),
            }),
        );
    });

    it('requires recent admin authentication and a distinct audited cancellation action', async () => {
        const { authentication, service, store } = setup();
        const input = {
            expectedVersion: 3,
            reason: 'Verified cancellation requested by support',
        };
        const correlationId = '0198c203-6b64-71cd-877b-752ff3fe056f';

        await service.cancelUserDeletion(
            'access-token',
            targetId,
            input,
            correlationId,
        );

        expect(
            authentication.requireRecentlyAuthenticatedSession,
        ).toHaveBeenCalledWith({ sessionId, userId: actorId });

        expect(store.cancelUserDeletion).toHaveBeenCalledWith(
            expect.objectContaining({
                actorSessionId: sessionId,
                actorUserId: actorId,
                expectedVersion: input.expectedVersion,
                reason: input.reason,
                targetUserId: targetId,
                audit: expect.objectContaining({ correlationId }),
            }),
        );
    });

    it('discovers dictionaries through the authorized learning projection', async () => {
        const library = {
            adminDictionaries: vi
                .fn()
                .mockResolvedValue({ items: [], nextCursor: null }),
            adminList: vi.fn(),
            adminDetail: vi.fn(),
            adminSnapshot: vi.fn(),
            adminMutate: vi.fn(),
        } satisfies AdminSentenceLibrary;
        const { service } = setup({ sentenceLibrary: library });
        await expect(
            service.sentenceDictionaries(
                'access-token',
                targetId,
                { limit: 25 },
                sessionId,
            ),
        ).resolves.toEqual({ items: [], nextCursor: null });

        expect(library.adminDictionaries).toHaveBeenCalledWith(
            expect.objectContaining({
                actorId,
                targetUserId: targetId,
                actorSessionId: sessionId,
            }),
            { limit: 25 },
            expect.any(Object),
        );

        expect(library.adminDictionaries.mock.calls[0]?.[0]).not.toHaveProperty(
            'dictionaryId',
        );
    });

    it('authorizes sentence previews and passes a target-scoped, content-free audit context', async () => {
        const library = {
            adminDictionaries: vi.fn(),
            adminList: vi
                .fn()
                .mockResolvedValue({ items: [], nextCursor: null }),
            adminDetail: vi.fn(),
            adminSnapshot: vi.fn(),
            adminMutate: vi.fn(),
        } satisfies AdminSentenceLibrary;
        const { service, authentication } = setup({ sentenceLibrary: library });
        await expect(
            service.sentenceLibraryList(
                'access-token',
                targetId,
                sessionId,
                {
                    personalArchive: 'active',
                    globalArchive: 'all',
                    contentState: 'all',
                    relation: 'all',
                    limit: 25,
                },
                sessionId,
            ),
        ).resolves.toEqual({ items: [], nextCursor: null });

        expect(library.adminList).toHaveBeenCalledWith(
            expect.objectContaining({
                actorId,
                actorSessionId: sessionId,
                targetUserId: targetId,
                dictionaryId: sessionId,
                audit: expect.objectContaining({ correlationId: sessionId }),
            }),
            expect.any(Object),
            expect.objectContaining({ now }),
        );

        expect(
            authentication.requireRecentlyAuthenticatedSession,
        ).not.toHaveBeenCalled();
    });

    it('blocks sentence management when membership is inactive', async () => {
        const library = {
            adminDictionaries: vi.fn(),
            adminList: vi.fn(),
            adminDetail: vi.fn(),
            adminSnapshot: vi.fn(),
            adminMutate: vi.fn(),
        } satisfies AdminSentenceLibrary;
        const { service } = setup({
            sentenceLibrary: library,
            membership: false,
        });

        await expect(
            service.sentenceLibraryList(
                'access-token',
                targetId,
                sessionId,
                {
                    personalArchive: 'active',
                    globalArchive: 'all',
                    contentState: 'all',
                    relation: 'all',
                    limit: 25,
                },
                sessionId,
            ),
        ).rejects.toBeInstanceOf(AdminAccessDeniedError);

        expect(library.adminList).not.toHaveBeenCalled();
    });

    it('requires recent auth for archive and audits rejection without sentence content', async () => {
        const library = {
            adminDictionaries: vi.fn(),
            adminList: vi.fn(),
            adminDetail: vi.fn(),
            adminSnapshot: vi.fn(),
            adminMutate: vi.fn(),
        } satisfies AdminSentenceLibrary;
        const { service, authentication, store } = setup({
            sentenceLibrary: library,
        });

        vi.mocked(store.findUser).mockResolvedValue({ id: targetId } as never);
        vi.mocked(
            authentication.requireRecentlyAuthenticatedSession,
        ).mockRejectedValue(new RecentAuthenticationRequiredError());

        await expect(
            service.mutateSentenceLibrary(
                'access-token',
                targetId,
                sessionId,
                {
                    operation: 'archive',
                    operationId: sessionId,
                    selection: {
                        type: 'selected',
                        items: [{ exerciseId: sessionId, expectedVersion: 0 }],
                    },
                    reason: 'User requested removal',
                },
                sessionId,
            ),
        ).rejects.toBeInstanceOf(RecentAuthenticationRequiredError);

        expect(library.adminMutate).not.toHaveBeenCalled();
        expect(store.recordAudit).toHaveBeenCalledWith(
            expect.objectContaining({
                action: 'sentence_personally_archived',
                outcome: 'rejected',
                targetUserId: targetId,
                metadata: {
                    targetKind: 'sentence_library',
                    requestedTargetUserId: targetId,
                    dictionaryId: sessionId,
                    operationId: sessionId,
                    selectionKind: 'selected',
                    code: 'recent_authentication_required',
                },
            }),
        );
    });

    it('audits a retryable purge busy result without creating deferred work', async () => {
        const library = {
            adminDictionaries: vi.fn(),
            adminList: vi.fn(),
            adminDetail: vi.fn(),
            adminSnapshot: vi.fn(),
            adminMutate: vi
                .fn()
                .mockRejectedValue(new SentenceLibraryDeletionBusyError()),
        } satisfies AdminSentenceLibrary;
        const { service, store } = setup({ sentenceLibrary: library });
        await expect(
            service.mutateSentenceLibrary(
                'access-token',
                targetId,
                sessionId,
                {
                    operation: 'delete',
                    operationId: sessionId,
                    selection: {
                        type: 'selected',
                        items: [{ exerciseId: sessionId, expectedVersion: 0 }],
                    },
                    reason: 'Confirmed permanent removal',
                    confirmation: 'delete-archived-examples',
                },
                sessionId,
            ),
        ).rejects.toBeInstanceOf(SentenceLibraryDeletionBusyError);

        expect(store.recordAudit).toHaveBeenCalledWith(
            expect.objectContaining({
                action: 'sentence_permanently_deleted',
                outcome: 'rejected',
                metadata: expect.objectContaining({
                    code: 'sentence_library_deletion_busy',
                }),
            }),
        );
    });

    it('authorizes from active persisted membership instead of token claims', async () => {
        const { service, store } = setup();

        await expect(service.currentActor('access-token')).resolves.toEqual({
            id: actorId,
            primaryEmail: 'owner@example.com',
            role: 'owner',
        });

        expect(store.findActiveMembership).toHaveBeenCalledWith(actorId);
    });

    it('rejects a valid user without membership and records a bounded event', async () => {
        const { service, store } = setup({ membership: false });

        await expect(service.dashboard('access-token')).rejects.toBeInstanceOf(
            AdminAccessDeniedError,
        );

        expect(store.recordAudit).toHaveBeenCalledWith(
            expect.objectContaining({
                action: 'access_denied',
                actorUserId: actorId,
                outcome: 'rejected',
                reason: 'Administrator membership is not active',
            }),
        );
    });

    it('records an authorized recent-authentication rejection', async () => {
        const { authentication, service, store } = setup();
        vi.mocked(
            authentication.requireRecentlyAuthenticatedSession,
        ).mockRejectedValue(new RecentAuthenticationRequiredError());

        vi.mocked(store.findUser).mockResolvedValue({
            id: targetId,
            status: 'active',
            version: 7,
        } as never);

        await expect(
            service.restoreUser(
                'access-token',
                targetId,
                { expectedVersion: 6, reason: 'Reviewed restore request' },
                '0198c203-7c47-7334-9488-a1a5175127a5',
            ),
        ).rejects.toBeInstanceOf(RecentAuthenticationRequiredError);

        expect(store.recordAudit).toHaveBeenCalledWith(
            expect.objectContaining({
                action: 'user_restored',
                beforeStatus: 'active',
                beforeVersion: 7,
                correlationId: '0198c203-7c47-7334-9488-a1a5175127a5',
                metadata: expect.objectContaining({
                    expectedVersion: 6,
                    rejection: 'recent_authentication_required',
                }),
                outcome: 'rejected',
                targetUserId: targetId,
            }),
        );
    });

    it('requires recent authentication before status mutation', async () => {
        const { authentication, service, store } = setup();

        await service.disableUser(
            'access-token',
            targetId,
            { expectedVersion: 2, reason: 'Confirmed policy violation' },
            '0198c203-0b1f-77dc-847c-8d023c81f03b',
        );

        expect(
            authentication.requireRecentlyAuthenticatedSession,
        ).toHaveBeenCalledWith({ sessionId, userId: actorId });

        expect(store.disableUser).toHaveBeenCalledWith(
            expect.objectContaining({
                actorSessionId: sessionId,
                actorUserId: actorId,
                expectedVersion: 2,
                reason: 'Confirmed policy violation',
                targetUserId: targetId,
            }),
        );
    });

    it('rejects self-disable before touching persistence and audits the attempt', async () => {
        const { service, store } = setup();
        vi.mocked(store.findUser).mockResolvedValue({
            id: actorId,
            status: 'active',
            version: 5,
        } as never);

        await expect(
            service.disableUser(
                'access-token',
                actorId,
                { expectedVersion: 4, reason: 'Operator requested disable' },
                '0198c203-5049-711a-81e9-b173b201c71d',
            ),
        ).rejects.toBeInstanceOf(AdminSelfDisableForbiddenError);

        expect(store.disableUser).not.toHaveBeenCalled();
        expect(store.recordAudit).toHaveBeenCalledWith(
            expect.objectContaining({
                action: 'user_disabled',
                beforeStatus: 'active',
                beforeVersion: 5,
                metadata: {
                    expectedVersion: 4,
                    rejection: 'self_disable_forbidden',
                    requestedTargetUserId: actorId,
                },
                targetUserId: actorId,
                outcome: 'rejected',
            }),
        );
    });
});

function creditResponse() {
    return {
        account: {
            availableCredits: 0,
            configuredMode: 'limited' as const,
            effectiveMode: 'limited' as const,
            enforcementEnabled: false,
            lifetimeConsumedCredits: 0,
            managementVersion: 0,
            nextExpirationAt: null,
            reservedCredits: 0,
            unlimitedUntil: null,
            userId: targetId,
        },
        history: [],
        page: 1,
        pageSize: 25,
        total: 0,
    };
}
