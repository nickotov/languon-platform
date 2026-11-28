import {
    conversationDeletionBusy,
    eraseConversationSource,
} from './infrastructure/persistence/drizzle/conversation-deletion-participant';
import {
    conversationAdmission,
    settleInterruptedConversationCalls,
} from './infrastructure/conversation-accounting';
import type { TextAiAvailabilityPolicy } from '../text-ai';
import { createSessionAuthenticator } from '../authentication';
import { KnowledgeShareCrypto } from '../knowledge/infrastructure/knowledge-share-crypto';
import type { AccessTokenSigner } from '../authentication';
import type { AuthenticationService } from '../authentication';
import type { AuthHttpPolicy } from '../../interface/http/auth-http-policy';
import type { RateLimiter, ConcurrentRequestLimiter } from '../authentication';
import {
    HmacDictionaryCryptography,
    type DictionaryEntropySource,
} from '../dictionaries/infrastructure/crypto/dictionary-cryptography';
import { createTextsCryptography } from '../texts/composition';
import { DrizzleKnowledgeTransactionParticipant } from '../knowledge/infrastructure/persistence/drizzle/knowledge-transaction';
import { ConversationService } from './application/conversation-service';
import { ConversationWorkerService } from './application/conversation-worker-service';
import type { ClaimedConversationTurn } from './application/ports/conversation-store';
import type { TutorRunner } from './application/ports/tutor-runner';
import { ConversationSourceResolver } from './infrastructure/persistence/drizzle/conversation-source';
import {
    DrizzleConversationStore,
    type ConversationPersistenceDependencies,
} from './infrastructure/persistence/drizzle/drizzle-conversation-store';
import { createConversationRoutes } from './interface/http/conversation.routes';
import type { WorkspaceContextLimits } from './application/workspace-turn-context';
import type { PrepareListeningRecording } from './application/listening-script';
export interface ConversationsCompositionDependencies extends Pick<
    ConversationPersistenceDependencies,
    'database' | 'admitTurn' | 'settleInterrupted' | 'readPortrait'
> {
    accessTokens: AccessTokenSigner;
    authentication: Pick<AuthenticationService, 'requireActiveSession'>;
    rateLimiter: RateLimiter & ConcurrentRequestLimiter;
    policy: AuthHttpPolicy;
    dictionaryHmacSecret: string | Uint8Array;
    entropy: DictionaryEntropySource;
    clock: { now(): Date };
    workspaceContextLimits?: WorkspaceContextLimits;
    createRunner?: (
        store: DrizzleConversationStore,
        turn: ClaimedConversationTurn,
    ) => TutorRunner | Promise<TutorRunner>;
    prepareListeningRecording?: PrepareListeningRecording;
}
export function createConversationsComposition(
    dependencies: ConversationsCompositionDependencies,
) {
    const dictionary = new HmacDictionaryCryptography({
        secret: dependencies.dictionaryHmacSecret,
        entropy: dependencies.entropy,
    });
    const text = createTextsCryptography(
        dependencies.dictionaryHmacSecret,
        dependencies.entropy,
    );
    const sources = new ConversationSourceResolver({
        verifyDictionaryShare: (key, digest) =>
            dictionary.verifyShare(key, digest),
        verifyTextShare: (key, digest) => text.verifyShare(key, digest),
        verifyKnowledgeShare: (key, digest) =>
            new KnowledgeShareCrypto(dependencies.dictionaryHmacSecret).verify(
                key,
                digest,
            ),
        readNote: (tx, ownerId, id) =>
            new DrizzleKnowledgeTransactionParticipant(tx).getForSource(
                ownerId,
                id,
            ),
    });
    const store = new DrizzleConversationStore({
        database: dependencies.database,
        ...(dependencies.readPortrait
            ? { readPortrait: dependencies.readPortrait }
            : {}),
        sources,
        ...(dependencies.workspaceContextLimits
            ? { workspaceContextLimits: dependencies.workspaceContextLimits }
            : {}),
        nameUntitledNote: (tx, ownerId, noteId, title) =>
            new DrizzleKnowledgeTransactionParticipant(
                tx,
            ).nameUntitledFromFirstMessage(ownerId, noteId, title),
        now: () => dependencies.clock.now(),
        admitTurn: dependencies.admitTurn,
        publishNote: (tx, ownerId, input) =>
            new DrizzleKnowledgeTransactionParticipant(tx).publish(
                ownerId,
                input,
                dependencies.clock.now(),
            ),
        ...(dependencies.settleInterrupted
            ? { settleInterrupted: dependencies.settleInterrupted }
            : {}),
    });
    const service = new ConversationService(
        store,
        dependencies.rateLimiter,
        dependencies.rateLimiter,
    );
    const factory = dependencies.createRunner;

    return {
        store,
        service,
        routes: createConversationRoutes({
            authenticate: createSessionAuthenticator(dependencies),
            service,
            policy: dependencies.policy,
            reportRunCommandFailure: (event) =>
                console.warn('Lesson run command failed.', event),
        }),
        worker: factory
            ? new ConversationWorkerService({
                  store,
                  createRunner: (turn) => factory(store, turn),
                  ...(dependencies.prepareListeningRecording
                      ? {
                            prepareListeningRecording:
                                dependencies.prepareListeningRecording,
                        }
                      : {}),
              })
            : undefined,
    };
}

export const knowledgeConversationLifecycle = {
    busy: conversationDeletionBusy,
    erase: eraseConversationSource,
};
export function createConversationApiModule(
    input: Omit<
        ConversationsCompositionDependencies,
        'admitTurn' | 'settleInterrupted'
    >,
    policy: TextAiAvailabilityPolicy,
) {
    return createConversationsComposition({
        ...input,
        admitTurn: conversationAdmission(policy),
        settleInterrupted: settleInterruptedConversationCalls,
    });
}
