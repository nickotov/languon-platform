import type { AdminSessionIdentity } from '../../application/admin-mutation-principal';
import type { AccessTokenSigner } from '../../../authentication';
import type { AdministrationService } from '../../application/administration-service';

/** Verify each bearer at the HTTP boundary. The service rechecks live session and role before every operation. */
export function createAdministrationHttpOperations(
    service: AdministrationService,
    accessTokens: Pick<AccessTokenSigner, 'verify'>,
) {
    function authenticated<Args extends unknown[], Result>(
        operation: (
            identity: AdminSessionIdentity,
            ...args: Args
        ) => Promise<Result>,
    ) {
        return async (token: string, ...args: Args): Promise<Result> => {
            const { sessionId, userId } = await accessTokens.verify(token);

            return operation.call(service, { sessionId, userId }, ...args);
        };
    }

    return {
        // The sign-in controller has already authenticated this user with the credential flow.
        assertActiveMembership: service.assertActiveMembership.bind(service),
        authorizeOperation: authenticated(service.authorizeOperation),
        authorizeSensitiveOperation: authenticated(
            service.authorizeSensitiveOperation,
        ),
        currentActor: authenticated(service.currentActor),
        dashboard: authenticated(service.dashboard),
        listUsers: authenticated(service.listUsers),
        user: authenticated(service.user),
        listAuditEvents: authenticated(service.listAuditEvents),
        aiSettings: authenticated(service.aiSettings),
        aiCredits: authenticated(service.aiCredits),
        updateAiCreditPolicy: authenticated(service.updateAiCreditPolicy),
        adjustAiCredits: authenticated(service.adjustAiCredits),
        updateAiSettings: authenticated(service.updateAiSettings),
        disableUser: authenticated(service.disableUser),
        restoreUser: authenticated(service.restoreUser),
        cancelUserDeletion: authenticated(service.cancelUserDeletion),
        sentenceDictionaries: authenticated(service.sentenceDictionaries),
        sentenceLibraryList: authenticated(service.sentenceLibraryList),
        sentenceLibraryDetail: authenticated(service.sentenceLibraryDetail),
        sentenceLibrarySnapshot: authenticated(service.sentenceLibrarySnapshot),
        mutateSentenceLibrary: authenticated(service.mutateSentenceLibrary),
    };
}

export type AdministrationHttpOperations = ReturnType<
    typeof createAdministrationHttpOperations
>;
