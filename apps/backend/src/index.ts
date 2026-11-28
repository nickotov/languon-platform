import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { serve } from '@hono/node-server';
import { createApp } from './app';
import {
    adminProbeFixtureEnabled,
    loadAccountDeletionJournalEnvironment,
    loadDictionaryAudioEnvironment,
    loadEnvironment,
    loadTextAiProbeEnvironment,
} from './config/environment';
import { openApiMaintenance } from './infrastructure/server/api-maintenance';
import {
    createGracefulShutdown,
    listenForShutdownSignals,
} from './infrastructure/server/graceful-shutdown';
import { createAdminTextAiRoutingComposition } from './infrastructure/text-ai/admin-routing-composition';
import { createSessionAuthenticator } from './modules/authentication';
import { createChargingAdministrationRoutes } from './modules/ai-credits/composition/administration';
import { createUserProfileModule } from './modules/users/composition';
import { createRecoveryJournal } from './modules/users/composition/recovery-journal';
import { createAdminMcpTokenModule } from './modules/admin-mcp/composition';
import { createKnowledgeWorkspaceRoutes } from './modules/knowledge/composition/workspace-routes';
import { createAuthenticationComposition } from './modules/authentication/composition';
import { createLearnerAiCreditBalanceModule } from './modules/ai-credits/composition';
import {
    createGenerationBurstLimiter,
    createTextAdmission,
    createTextAiModule,
} from './modules/text-ai/composition';
import {
    createLearnerPortraitApiModule,
    readApprovedPortraitForConversation,
} from './modules/learner-portraits/composition';
import { createNavigationModule } from './modules/navigation/composition';
import {
    createConversationApiModule,
    knowledgeConversationLifecycle,
} from './modules/conversations/composition';
import { createTextsContentComposition } from './modules/texts/composition';
import {
    createTextsJobApiModule,
    loadTextTranslationProposal,
    resolveTextTranslationProposal,
} from './modules/texts/composition/texts-ai';
import { createTextSelectionApiModule } from './modules/dictionaries/composition/text-selection';
import { createTextAiAvailabilityPolicy } from './modules/text-ai/composition/availability';
import { createAdminSentenceLibrary } from './modules/learning/composition/sentence';
import {
    createSentenceLibraryAdministrationHooks,
    authorizeAdminHttpMutation,
    createAdministrationComposition,
} from './modules/administration/composition';
import { createSpeechApiModule } from './modules/speech/composition/api';
import { createDictionaryApiModule } from './modules/dictionaries/composition/api';
import { createLearningApiModule } from './modules/learning/composition';

const localEnvironmentFile = new URL('../../../.env.local', import.meta.url);

if (existsSync(localEnvironmentFile)) {
    loadEnvFile(localEnvironmentFile);
}

const environment = loadEnvironment();
const deployed =
    environment.APP_ENV === 'staging' || environment.APP_ENV === 'production';
const journalEnvironment = deployed
    ? loadAccountDeletionJournalEnvironment(process.env, true)
    : undefined;
const recovery = createRecoveryJournal(journalEnvironment);
const authentication = await createAuthenticationComposition(environment);
const textAiPolicy = createTextAiAvailabilityPolicy(environment.textRouting);
const common = {
    textAiPolicy,
    ...authentication.productDependencies,
    policy: authentication.options.policy,
    authenticate: createSessionAuthenticator(
        authentication.productDependencies,
    ),
};
const generationBurstLimiter = createGenerationBurstLimiter(common.rateLimiter);
const maintenance = openApiMaintenance(environment.DATABASE_URL);
const administration = createAdministrationComposition(
    environment,
    authentication,
    recovery.journal,
    createAdminSentenceLibrary(
        authentication.productDependencies.database,
        createSentenceLibraryAdministrationHooks(),
    ),
);
const textAiProbeEnvironment = loadTextAiProbeEnvironment(process.env);
const syntheticAdminProbes = adminProbeFixtureEnabled(process.env);
const textAiRouting = createAdminTextAiRoutingComposition({
    database: common.database,
    administration: administration.administration,
    policy: administration.policy,
    credentials: environment.textRouting.credentials,
    ...textAiProbeEnvironment,
    syntheticFixture: syntheticAdminProbes,
    limits: syntheticAdminProbes
        ? { ...textAiProbeEnvironment.limits, cooldownSeconds: 0 }
        : textAiProbeEnvironment.limits,
});

administration.textAiProbes = textAiRouting.probes;
const audioEnvironment = loadDictionaryAudioEnvironment(process.env, {
    deployed,
    role: 'api',
});

const speech = createSpeechApiModule({
    environment,
    audioEnvironment,
    common,
    administration: administration.administration,
    burstLimiter: generationBurstLimiter,
});
const dictionaries = createDictionaryApiModule(environment, common);
let shuttingDown = false;
const textsEnabled = environment.textsAdmissions.texts;
const navigation = createNavigationModule(common);
const texts = createTextsContentComposition({
    ...common,
    dictionaryHmacSecret: environment.DICTIONARY_HMAC_SECRET,
    loadProposal: loadTextTranslationProposal,
});
const textsAi = createTextsJobApiModule({
    ...common,
    knowledgeActionsEnabled: environment.textsAdmissions.knowledge,
    burstLimiter: generationBurstLimiter,
    enabled: textsEnabled,
    fingerprintSecret: environment.DICTIONARY_HMAC_SECRET,

    budget: environment.DICTIONARY_GENERATION_PROVIDER_BUDGET,
    admissionParticipant: createTextAdmission(textAiPolicy),
});
const textSelections = createTextSelectionApiModule({
    database: common.database,
    authenticate: common.authenticate,
    policy: common.policy,
    rateLimiter: common.rateLimiter,
    admissionsEnabled: textsEnabled,
    selectionPolicy: textAiPolicy,
    globalConcurrency: 10,
    ownerConcurrency: 1,
    leaseMs: 30_000,
    verifyShare: (key, digest) => texts.cryptography.verifyShare(key, digest),
    proposal: resolveTextTranslationProposal,
});
const learnerPortraits = createLearnerPortraitApiModule({
    ...common,
    selectionPolicy: textAiPolicy,
});
const conversations = createConversationApiModule(
    {
        ...common,
        dictionaryHmacSecret: environment.DICTIONARY_HMAC_SECRET,
        workspaceContextLimits: {
            editorCharacters: environment.KNOWLEDGE_EDITOR_CONTEXT_CHAR_LIMIT,
            referenceCharacters: environment.KNOWLEDGE_REFERENCE_CHAR_LIMIT,
        },
        readPortrait: readApprovedPortraitForConversation,
    },
    textAiPolicy,
);
const app = createApp({
    adminMcpTokens: createAdminMcpTokenModule({
        appEnvironment: environment.APP_ENV,
        administration: administration.administration,
        policy: administration.policy,
        database: common.database,
    }),
    learnerPortraits,
    navigation,
    conversations: conversations.routes,
    ...createKnowledgeWorkspaceRoutes(
        {
            ...common,
            generationBurstLimiter,
            actionPersistence: textsAi.store.knowledgeActionPersistence(),
            jobs: textsAi.store,
            readSpeech: (actorId, playbackId, signal) =>
                speech.service.content(actorId, playbackId, signal),
            administration: administration.administration,
        },
        environment,
        knowledgeConversationLifecycle,
    ),
    texts: texts.routes,
    textsAi: textsAi.routes,
    textSelections,
    textAiRouting: textAiRouting.routes,
    textAi: createTextAiModule(common).routes,
    learnerAiCredits: createLearnerAiCreditBalanceModule(common).routes,
    ...createLearningApiModule(common, environment),
    administration,
    speech: speech.routes,
    modelPrices: createChargingAdministrationRoutes({
        authorizeMutation: authorizeAdminHttpMutation,
        database: common.database,
        administration: administration.administration,
        policy: common.policy,
        publishingEnabled: environment.speechRollout.priceAdmissionSupported,
    }),
    authentication: authentication.options,
    userProfiles: createUserProfileModule({
        ...common,
        journal: recovery.journal,
    }),
    dictionaries: dictionaries.routes,
    operational: {
        isShuttingDown: () => shuttingDown,
        readiness: authentication.readiness,
        releaseSha: environment.RELEASE_SHA,
    },
});
const server = serve(
    {
        fetch: app.fetch,
        hostname: environment.BACKEND_HOST,
        port: environment.BACKEND_PORT,
    },
    ({ port }) => {
        console.log(
            `Languon backend listening on http://${environment.BACKEND_HOST}:${port}`,
        );
    },
);
const stopWorkers = maintenance.start({
    maintainConversationAccounting: () =>
        conversations.store.maintainAccounting(),
    prepareNextRecordingLesson: () =>
        conversations.store.prepareNextRecordingLesson(),
    processListeningRecording: (signal) =>
        speech.processListeningRecording(signal),
});
const performShutdown = createGracefulShutdown({
    stopWorkers,
    closeResources: [
        ...maintenance.closeResources,
        () => speech.close(),
        () => dictionaries.close(),
        () => recovery.close(),
        () => authentication.close(),
    ],
    onError: () => {
        console.error('Backend resource shutdown failed.');
        process.exitCode = 1;
    },
    server,
    timeoutMs: environment.SHUTDOWN_TIMEOUT_MS,
});

function shutdown(signal: string): void {
    shuttingDown = true;
    performShutdown(signal);
}

listenForShutdownSignals(shutdown);
