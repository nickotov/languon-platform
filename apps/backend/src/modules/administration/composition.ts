import { createAdministrationHttpOperations } from './interface/http/administration-http-operations';
import type { AdminSentenceLibrary } from './application/ports/admin-sentence-library';
import type { AppAdministrationOptions } from '../../app';
import type { Environment } from '../../config/environment';
import type { AuthenticationComposition } from '../authentication/composition';
import { AuthHttpPolicy } from '../../interface/http/auth-http-policy';
import { AdministrationService } from './application/administration-service';
import { DrizzleAdministrationStore } from './infrastructure/persistence/drizzle/drizzle-administration-store';
import type { AccountDeletionRecoveryJournal } from '../users';
import {
    getAiCatalogEntry,
    getAiCatalogSummaries,
} from './infrastructure/ai-catalog';

export function createAdministrationComposition(
    environment: Environment,
    authentication: AuthenticationComposition,
    deletionJournal: AccountDeletionRecoveryJournal,
    sentenceLibrary?: AdminSentenceLibrary,
): AppAdministrationOptions {
    const dependencies = authentication.administrationDependencies;

    return {
        aiCatalog: {
            list: getAiCatalogSummaries,
            detail: getAiCatalogEntry,
        },
        administration: createAdministrationHttpOperations(
            new AdministrationService({
                authentication: dependencies.authentication,
                clock: dependencies.clock,
                ids: dependencies.ids,
                ...(sentenceLibrary ? { sentenceLibrary } : {}),
                store: new DrizzleAdministrationStore({
                    database: dependencies.database,
                    cancellationJournal: deletionJournal,
                    deployment: environment.administration,
                }),
            }),
            dependencies.accessTokens,
        ),
        authentication: authentication.options.operations,
        passkeys: authentication.options.passkeys,
        policy: new AuthHttpPolicy({
            allowedOrigins: [environment.ADMIN_BASE_URL],
            appEnvironment: environment.APP_ENV,
            refreshCookieNamespace: 'admin',
            refreshTokenTtlSeconds: environment.AUTH_REFRESH_TOKEN_TTL,
            trustProxy: environment.AUTH_TRUST_PROXY,
            trustedProxyCidrs: environment.AUTH_TRUSTED_PROXY_CIDRS,
        }),
    };
}

export { authorizeAdminHttpMutation } from './infrastructure/persistence/drizzle/administration-user-mutations';

export { createSentenceLibraryAdministrationHooks } from './infrastructure/sentence-library-administration-hooks';
