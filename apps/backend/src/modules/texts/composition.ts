import { createSessionAuthenticator } from '../authentication';
import { createHmac } from 'node:crypto';
import type { AccessTokenSigner } from '../authentication';
import type { AuthenticationService } from '../authentication';
import type { AuthHttpPolicy } from '../../interface/http/auth-http-policy';
import type { RateLimiter } from '../authentication';
import {
    HmacDictionaryCryptography,
    type DictionaryEntropySource,
} from '../dictionaries/infrastructure/crypto/dictionary-cryptography';
import { TextContentService } from './application/text-content-service';
import {
    DrizzleTextContentStore,
    type TextProposalLoader,
} from './infrastructure/persistence/drizzle/drizzle-text-content-store';
import type { TextsContentDatabase } from './infrastructure/persistence/drizzle/text-content-support';
import { createTextContentRoutes } from './interface/http/text-content.routes';
export function createTextsCryptography(
    secret: string | Uint8Array,
    entropy: DictionaryEntropySource,
) {
    return new HmacDictionaryCryptography({
        entropy,
        secret: createHmac('sha256', secret)
            .update('languon-texts-capabilities-v1')
            .digest(),
    });
}

export interface TextsContentCompositionDependencies {
    database: TextsContentDatabase;
    accessTokens: AccessTokenSigner;
    authentication: Pick<AuthenticationService, 'requireActiveSession'>;
    clock: { now(): Date };
    ids: { generate(): string };
    entropy: DictionaryEntropySource;
    dictionaryHmacSecret: string | Uint8Array;
    rateLimiter: RateLimiter;
    policy: AuthHttpPolicy;
    loadProposal?: TextProposalLoader;
}
export function createTextsContentComposition(
    dependencies: TextsContentCompositionDependencies,
) {
    const cryptography = createTextsCryptography(
        dependencies.dictionaryHmacSecret,
        dependencies.entropy,
    );
    const store = new DrizzleTextContentStore(
        dependencies.database,
        dependencies.ids,
        dependencies.clock,
        cryptography,
        dependencies.loadProposal,
    );
    const service = new TextContentService({
        store,
        rateLimiter: dependencies.rateLimiter,
    });

    return {
        store,
        service,
        cryptography,
        routes: createTextContentRoutes({
            authenticate: createSessionAuthenticator(dependencies),
            service,
            policy: dependencies.policy,
        }),
    };
}
