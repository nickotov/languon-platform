import type {
    Environment,
    loadDictionaryAudioEnvironment,
} from '../../../config/environment';
import type { AdministrationHttpOperations } from '../../administration';
import type { GenerationBurstLimiter } from '../../text-ai';
import { createSpeechInfrastructure } from '../composition';
import {
    createSpeechRoutes,
    createAdminSpeechRoutes,
} from '../interface/http/speech.routes';
import { createDictionaryAudioAdapters } from '../infrastructure/audio/dictionary-audio-adapters';

export function createSpeechApiModule({
    environment,
    audioEnvironment,
    common,
    administration,
    burstLimiter,
}: {
    environment: Pick<
        Environment,
        | 'DICTIONARY_HMAC_SECRET'
        | 'SPEECH_PLAYBACK_ENABLED'
        | 'SPEECH_GENERATION_ENABLED'
    >;
    audioEnvironment: ReturnType<typeof loadDictionaryAudioEnvironment>;
    common: {
        database: Parameters<typeof createSpeechInfrastructure>[0]['database'];
        policy: Parameters<typeof createSpeechRoutes>[0]['policy'];
        authenticate(token: string): Promise<{ userId: string }>;
    };
    administration: AdministrationHttpOperations;
    burstLimiter: GenerationBurstLimiter;
}) {
    const audioAdapters = createDictionaryAudioAdapters({
        role: 'api',
        environment: audioEnvironment,
        database: common.database,
    });
    const speech = createSpeechInfrastructure({
        burstLimiter: burstLimiter,
        database: common.database,
        dictionaryHmacSecret: environment.DICTIONARY_HMAC_SECRET,
        environment: audioEnvironment,
        storage: audioAdapters.storage,
        provider: audioAdapters.provider,
        providers: audioAdapters.providers,
        playbackEnabled: environment.SPEECH_PLAYBACK_ENABLED,
        generationEnabled: environment.SPEECH_GENERATION_ENABLED,
    });
    const routes = createSpeechRoutes({
        service: speech.service,
        policy: common.policy,
        authenticate: async (token) =>
            (await common.authenticate(token)).userId,
    }).route(
        '/',
        createAdminSpeechRoutes({
            store: speech.store,
            storage: audioAdapters.storage,
            administration: administration,
            policy: common.policy,
        }),
    );

    return {
        routes,
        service: speech.service,
        processListeningRecording: speech.processListeningRecording,
        close: () => audioAdapters.close(),
    };
}
