import { authorizeAdminHttpMutation } from '../administration/composition';
import {
    createWorkerListeningRequest,
    createListeningQueueProcessor,
    ListeningSpeechPending,
} from './infrastructure/listening-recording-queue';
import { createListeningRecordingPreparer } from './infrastructure/audio/prepare-listening-recording';
import { DrizzleKnowledgeMediaStore } from '../knowledge/infrastructure/persistence/drizzle/media-store';
import { KnowledgeShareCrypto } from '../knowledge/infrastructure/knowledge-share-crypto';
import { dictionaryAudioBudget } from './infrastructure/audio/dictionary-audio-budget';
import { randomBytes } from 'node:crypto';
import type { PostgresJsDatabase } from '@languon/database';
import type { databaseSchema } from '../../infrastructure/database/schema';
import type { loadDictionaryAudioEnvironment } from './infrastructure/audio/dictionary-audio-environment';
import { HmacDictionaryCryptography } from '../dictionaries/infrastructure/crypto/dictionary-cryptography';
import type {
    AudioObjectStorage,
    SpeechProfileResolver,
    SpeechSynthesisProvider,
} from './application/ports';
import { SpeechService } from './application/speech-service';
import { SpeechWorker } from './application/speech-worker';
import { DrizzleSpeechSourceResolver } from './infrastructure/source-resolver';
import { DrizzleSpeechStore } from './infrastructure/drizzle-speech-store';
import type { GenerationBurstLimiter } from '../text-ai';

export function createSpeechInfrastructure(input: {
    database: PostgresJsDatabase<typeof databaseSchema>;
    dictionaryHmacSecret: string;
    environment: ReturnType<typeof loadDictionaryAudioEnvironment>;
    storage: AudioObjectStorage;
    provider: SpeechProfileResolver;
    providers: ReadonlyMap<string, SpeechSynthesisProvider>;
    playbackEnabled: boolean;
    generationEnabled: boolean;
    burstLimiter: GenerationBurstLimiter;
}) {
    const resolver = new DrizzleSpeechSourceResolver(
        input.database,
        new HmacDictionaryCryptography({
            secret: input.dictionaryHmacSecret,
            entropy: { randomBytes },
        }),
        new KnowledgeShareCrypto(input.dictionaryHmacSecret),
    );
    const budget = dictionaryAudioBudget(input.environment);
    const store = new DrizzleSpeechStore({
        authorizeAdminMutation: authorizeAdminHttpMutation,
        database: input.database,
        fingerprintSecret: input.environment.fingerprintSecret,
        profileResolver: input.provider,
        fixtureMode: input.environment.provider === 'fixture',
        storageIdentity: input.storage.identity,
        generationEnabled: input.generationEnabled,
        playbackEnabled: input.playbackEnabled,
        revalidateSource: (actorId, source, transaction) =>
            resolver.resolveInTransaction(actorId, source, transaction),
        maxCharacters: input.environment.maxCharacters,
        retainedFingerprintSecrets:
            input.environment.retainedFingerprintSecrets,
        ownerQueuedLimit: budget.ownerQueued,
        ownerActiveLimit: budget.ownerActive,
        globalActiveLimit: budget.globalActive,
        maxCostUnitsPerClip: budget.maxCostPerClip ?? 10000,
        ownerBudgetUnits: budget.ownerDailyCost,
        globalBudgetUnits: budget.globalDailyCost,
    });

    const service = new SpeechService({
        store,
        resolver,
        storage: input.storage,
        burstLimiter: input.burstLimiter,
    });
    const worker = new SpeechWorker({
        store,
        providers: input.providers,
        storage: input.storage,
    });

    return {
        store,
        resolver,
        service,
        worker,
        prepareListeningRecording: createWorkerListeningRequest(
            input.database,
            worker,
        ),
        processListeningRecording: createListeningQueueProcessor(
            input.database,
            createListeningRecordingPreparer({
                decoder: input.environment.decoder,
                service,
                pending: async (bindingId) => {
                    throw new ListeningSpeechPending(bindingId);
                },
                provider: input.provider,
                enqueue: (admission) =>
                    store.enqueueListeningUtterances(admission),
                media: new DrizzleKnowledgeMediaStore(
                    input.database,
                    new KnowledgeShareCrypto(input.dictionaryHmacSecret),
                ),
            }),
        ),
    };
}
