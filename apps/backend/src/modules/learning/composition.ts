import { createSentenceComposition } from './composition/sentence';
import type { Environment } from '../../config/environment';
import { createSessionAuthenticator } from '../authentication';
import type { PostgresJsDatabase } from '@languon/database';
import type { databaseSchema } from '../../infrastructure/database/schema';
import type { AccessTokenSigner } from '../authentication';
import type { AuthenticationService } from '../authentication';
import type { RateLimiter } from '../authentication';
import type { AuthHttpPolicy } from '../../interface/http/auth-http-policy';
import {
    HmacDictionaryCryptography,
    type DictionaryEntropySource,
} from '../dictionaries/infrastructure/crypto/dictionary-cryptography';
import { DrizzleDictionaryStore } from '../dictionaries/infrastructure/persistence/drizzle/drizzle-dictionary-store';
import type { DictionaryIdGenerator } from '../dictionaries/infrastructure/persistence/drizzle/dictionary-id-generator';
import { LearningService } from './application/learning-service';
import { createLearningRoutes } from './interface/http/learning.routes';
import { DrizzleLearningStore } from './infrastructure/persistence/drizzle/drizzle-learning-store';

export interface LearningCompositionDependencies {
    clock: { now(): Date };
    accessTokens: AccessTokenSigner;
    authentication: Pick<AuthenticationService, 'requireActiveSession'>;
    database: PostgresJsDatabase<typeof databaseSchema>;
    dictionaryHmacSecret: string | Uint8Array;
    entropy: DictionaryEntropySource;
    ids: DictionaryIdGenerator;
    rateLimiter: RateLimiter;
    policy: AuthHttpPolicy;
    enabled: boolean;
}
export function createLearningComposition(
    dependencies: LearningCompositionDependencies,
) {
    const cryptography = new HmacDictionaryCryptography({
        entropy: dependencies.entropy,
        secret: dependencies.dictionaryHmacSecret,
    });
    const service = new LearningService({
        clock: dependencies.clock,
        enabled: dependencies.enabled,
        rateLimiter: dependencies.rateLimiter,
        cryptography,
        dictionaries: new DrizzleDictionaryStore(
            dependencies.database,
            dependencies.ids,
        ),
        store: new DrizzleLearningStore(dependencies.database),
    });

    return {
        service,
        routes: createLearningRoutes({
            authenticate: createSessionAuthenticator(dependencies),
            service,
            policy: dependencies.policy,
        }),
    };
}

export function createLearningApiModule(
    input: Omit<
        LearningCompositionDependencies,
        'enabled' | 'dictionaryHmacSecret'
    > &
        Pick<Parameters<typeof createSentenceComposition>[0], 'textAiPolicy'>,
    settings: Environment,
) {
    const shared = {
        ...input,
        dictionaryHmacSecret: settings.DICTIONARY_HMAC_SECRET,
    };

    return {
        learning: createLearningComposition({
            ...shared,
            enabled: settings.LEARNING_FLASHCARDS_ENABLED,
        }).routes,
        sentenceLearning: createSentenceComposition({
            ...shared,
            enabled: settings.LEARNING_SENTENCES_ENABLED,
            admission: {
                generationFormat: settings.LEARNING_SENTENCE_GENERATION_FORMAT,
            },
        }).routes,
    };
}
