import { authorizeAdminHttpMutation } from '../../administration/composition';
import { createKnowledgeApiService } from '../composition';
import type { Environment } from '../../../config/environment';
import { KnowledgeBlockFieldService } from '../application/block-field-service';
import { DrizzleKnowledgeBlockFieldStore } from '../infrastructure/persistence/drizzle/block-field-store';
import { createKnowledgeBlockFieldRoutes } from '../interface/http/block-field-routes';
import { KnowledgeExerciseEvaluationService } from '../application/exercise-evaluation-service';
import { DrizzleKnowledgeExerciseEvaluationStore } from '../infrastructure/persistence/drizzle/exercise-evaluation-store';
import { createKnowledgeExerciseEvaluationRoutes } from '../interface/http/exercise-evaluation-routes';
import { createKnowledgeSentenceComposition } from './knowledge-sentence';
import { KnowledgePrivateTranslationService } from '../application/private-translation-service';
import { DrizzleKnowledgePrivateTranslationStore } from '../infrastructure/persistence/drizzle/private-translation-store';
import { createKnowledgePrivateTranslationRoutes } from '../interface/http/private-translation-routes';
import { transcriptionCredentialFingerprint } from '../infrastructure/transcription-credential-fingerprint';
import { createKnowledgeTranscriptionService } from './transcription-job';
import { createKnowledgeTranscriptionJobRoutes } from '../interface/http/transcription-job-routes';
import { TranscriptionAdminService } from '../application/transcription-admin-service';
import { DrizzleTranscriptionAdminStore } from '../infrastructure/persistence/drizzle/transcription-admin-store';
import { TranscriptionAdminProof } from '../infrastructure/transcription-admin-proof';
import { createTranscriptionAdminRoutes } from '../interface/http/transcription-admin-routes';
import { knowledgeTranscriptionExecutionReady } from '../infrastructure/transcription-worker-readiness';
import { WorkbookService } from '../application/workbook-service';
import { VocabularyPracticeService } from '../application/vocabulary-practice-service';
import { DrizzleVocabularyPracticeStore } from '../infrastructure/persistence/drizzle/vocabulary-practice-store';
import { createVocabularyPracticeRoutes } from '../interface/http/vocabulary-practice-routes';
import { KnowledgeBlockCopyService } from '../application/block-copy-service';
import { DrizzleKnowledgeBlockCopyStore } from '../infrastructure/persistence/drizzle/block-copy-store';
import { createKnowledgeBlockCopyRoutes } from '../interface/http/block-copy.routes';
import { createKnowledgeLibraryCopyComposition } from './library-copy';
import { KnowledgeMediaService } from '../application/media-service';
import { DrizzleKnowledgeMediaStore } from '../infrastructure/persistence/drizzle/media-store';
import { verifyKnowledgeAudio } from '../infrastructure/media-audio-validation';
import { createKnowledgeMediaRoutes } from '../interface/http/media.routes';
import { LearnerService } from '../application/learner-service';
import { DrizzleLearnerStore } from '../infrastructure/persistence/drizzle/learner-store';
import { createLearnerRoutes } from '../interface/http/learner-routes';
import { DrizzleWorkbookStore } from '../infrastructure/persistence/drizzle/workbook-store';
import { KnowledgeShareCrypto } from '../infrastructure/knowledge-share-crypto';
import { createWorkbookRoutes } from '../interface/http/workbook.routes';
import { createKnowledgeRoutes } from '../interface/http/knowledge.routes';

import type { GenerationBurstLimiter } from '../../text-ai';
import type { KnowledgeTranslationJobs } from '../application/private-translation-store';

type LibraryDependencies = Parameters<
    typeof createKnowledgeLibraryCopyComposition
>[0];
interface WorkspaceDependencies extends LibraryDependencies {
    textAiPolicy: Parameters<
        typeof createKnowledgeSentenceComposition
    >[0]['textAiPolicy'];
    dictionaryHmacSecret: string;
    generationBurstLimiter: GenerationBurstLimiter;
    actionPersistence: ConstructorParameters<
        typeof DrizzleKnowledgeBlockFieldStore
    >[0];
    jobs: KnowledgeTranslationJobs;
    textsEnabled: boolean;
    sentencesEnabled: boolean;
    generationFormat: 'sentence-generation:v1' | 'sentence-generation:v2';
    flashcardsEnabled: boolean;
    readSpeech: NonNullable<
        ConstructorParameters<typeof KnowledgeMediaService>[0]['readSpeech']
    >;
    transcriptionApiKey: string | undefined;
    administration: Parameters<
        typeof createTranscriptionAdminRoutes
    >[0]['administration'];
    knowledge: Parameters<typeof createKnowledgeRoutes>[0]['service'];
}

type WorkspacePorts = Omit<
    WorkspaceDependencies,
    | 'knowledge'
    | 'dictionaryHmacSecret'
    | 'shareSecret'
    | 'textsEnabled'
    | 'sentencesEnabled'
    | 'generationFormat'
    | 'flashcardsEnabled'
    | 'transcriptionApiKey'
>;
export function createKnowledgeWorkspaceRoutes(
    ports: WorkspacePorts,
    environment: Environment,
    conversation: Parameters<typeof createKnowledgeApiService>[1],
) {
    const secret = environment.DICTIONARY_HMAC_SECRET;
    const options: WorkspaceDependencies = {
        ...ports,
        dictionaryHmacSecret: secret,
        shareSecret: secret,
        textsEnabled: environment.textsAdmissions.texts,
        sentencesEnabled: environment.LEARNING_SENTENCES_ENABLED,
        generationFormat: environment.LEARNING_SENTENCE_GENERATION_FORMAT,
        flashcardsEnabled: environment.LEARNING_FLASHCARDS_ENABLED,
        transcriptionApiKey: environment.OPENAI_API_KEY,
        knowledge: createKnowledgeApiService(
            {
                database: ports.database,
                rateLimiter: ports.rateLimiter,
                shareSecret: secret,
                limits: {
                    referenceChars: environment.KNOWLEDGE_REFERENCE_CHAR_LIMIT,
                    editorChars:
                        environment.KNOWLEDGE_EDITOR_CONTEXT_CHAR_LIMIT,
                },
            },
            conversation,
        ),
    };
    const {
        database,
        authenticate,
        rateLimiter,
        policy,
        generationBurstLimiter,
    } = options;
    const crypto = new KnowledgeShareCrypto(options.shareSecret);

    return {
        workbooks: createWorkbookRoutes({
            authority: { authenticate, rateLimiter },
            service: new WorkbookService({
                store: new DrizzleWorkbookStore(database, crypto),

                rateLimiter,
            }),
            policy,
        }),
        knowledgeBlockFields: createKnowledgeBlockFieldRoutes({
            authority: { authenticate, rateLimiter },
            service: new KnowledgeBlockFieldService({
                store: new DrizzleKnowledgeBlockFieldStore(
                    options.actionPersistence,
                ),

                burstLimiter: generationBurstLimiter,
            }),
            policy,
        }),
        knowledgeExerciseEvaluations: createKnowledgeExerciseEvaluationRoutes({
            authority: { authenticate, rateLimiter },
            service: new KnowledgeExerciseEvaluationService({
                store: new DrizzleKnowledgeExerciseEvaluationStore(
                    options.actionPersistence,
                    crypto,
                ),

                burstLimiter: generationBurstLimiter,
            }),
            policy,
        }),
        knowledgePrivateTranslations: createKnowledgePrivateTranslationRoutes({
            authority: { authenticate, rateLimiter },
            service: new KnowledgePrivateTranslationService({
                store: new DrizzleKnowledgePrivateTranslationStore({
                    database,
                    crypto,
                    jobs: options.jobs,
                    enabled: options.textsEnabled,
                }),

                burstLimiter: generationBurstLimiter,
            }),
            policy,
        }),
        knowledgeSentences: createKnowledgeSentenceComposition({
            textAiPolicy: options.textAiPolicy,
            database,
            secret: options.dictionaryHmacSecret,
            enabled: options.sentencesEnabled,
            generationFormat: options.generationFormat,
            authenticate,
            rateLimiter,
            policy,
        }).routes,
        knowledgeVocabulary: createVocabularyPracticeRoutes({
            authority: { authenticate, rateLimiter },
            enabled: options.flashcardsEnabled,
            service: new VocabularyPracticeService({
                store: new DrizzleVocabularyPracticeStore(database, crypto),
            }),
            policy,
        }),
        knowledgeBlockCopy: createKnowledgeBlockCopyRoutes({
            authority: { authenticate, rateLimiter },
            service: new KnowledgeBlockCopyService({
                store: new DrizzleKnowledgeBlockCopyStore(database, crypto),
            }),
            policy,
        }),
        knowledgeLibrary: createKnowledgeLibraryCopyComposition(options).routes,
        knowledgeMedia: createKnowledgeMediaRoutes({
            authority: { authenticate, rateLimiter },
            service: new KnowledgeMediaService({
                store: new DrizzleKnowledgeMediaStore(database, crypto),

                verify: verifyKnowledgeAudio,
                readSpeech: options.readSpeech,
            }),
            policy,
        }),
        workbookLearning: createLearnerRoutes({
            authority: { authenticate, rateLimiter },
            service: new LearnerService({
                store: new DrizzleLearnerStore(database, crypto),
            }),
            policy,
        }),
        knowledgeTranscription: createKnowledgeTranscriptionJobRoutes({
            authority: { authenticate, rateLimiter },
            service: createKnowledgeTranscriptionService({
                database,
                ...(options.transcriptionApiKey
                    ? { apiKey: options.transcriptionApiKey }
                    : {}),
            }),
            policy,
        }),
        transcriptionAdministration: createTranscriptionAdminRoutes({
            administration: options.administration,
            policy,
            service: new TranscriptionAdminService(
                new DrizzleTranscriptionAdminStore(
                    database,
                    authorizeAdminHttpMutation,
                    async () => ({
                        credentialsConfigured: !!options.transcriptionApiKey,
                        credentialFingerprint:
                            transcriptionCredentialFingerprint(
                                options.transcriptionApiKey,
                            ),
                        executionReady:
                            !!options.transcriptionApiKey &&
                            (await knowledgeTranscriptionExecutionReady(
                                database,
                            )),
                    }),
                ),
                new TranscriptionAdminProof(options.dictionaryHmacSecret, () =>
                    transcriptionCredentialFingerprint(
                        options.transcriptionApiKey,
                    ),
                ),
            ),
        }),
        knowledge: createKnowledgeRoutes({
            authority: { authenticate, rateLimiter },
            service: options.knowledge,
            policy,
        }),
    };
}
