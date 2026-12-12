import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { checkAudiencePackages } from './check-audience-packages.mjs';

export const inventory = {
    'post /dictionaries/{dictionaryId}/document-uploads': [
        'createDictionaryDocumentUpload',
        'web',
    ],
    'post /dictionary-document-uploads/{uploadId}/complete': [
        'completeDictionaryDocumentUpload',
        'web',
    ],
    'get /knowledge/workbooks': ['listWorkbooks', 'web'],
    'post /knowledge/workbooks': ['createWorkbook', 'web'],
    'get /knowledge/workbooks/shared/{locator}': ['getSharedWorkbook', 'web'],
    'get /knowledge/workbooks/{workbookId}': ['getWorkbook', 'web'],
    'patch /knowledge/workbooks/{workbookId}': ['updateWorkbook', 'web'],
    'delete /knowledge/workbooks/{workbookId}': ['deleteWorkbook', 'web'],
    'put /knowledge/workbooks/{workbookId}/notes': [
        'replaceWorkbookNotes',
        'web',
    ],
    'post /knowledge/workbooks/{workbookId}/share': [
        'issueWorkbookShare',
        'web',
    ],
    'delete /knowledge/workbooks/{workbookId}/share': [
        'revokeWorkbookShare',
        'web',
    ],
    'post /knowledge/workbooks/shared/{locator}/copy': [
        'copySharedWorkbook',
        'web',
    ],
    'post /knowledge/workbooks/{workbookId}/copy': ['copyWorkbook', 'web'],
    'get /knowledge/workbooks/{workbookId}/progress': [
        'getWorkbookProgress',
        'web',
    ],
    'get /knowledge/{noteId}/learning': ['getKnowledgeLearning', 'web'],
    'post /knowledge/{noteId}/learning/attempts': [
        'submitKnowledgeLearningAttempt',
        'web',
    ],
    'post /knowledge/{noteId}/learning/events': [
        'recordKnowledgeLearningEvent',
        'web',
    ],
    'post /knowledge/{noteId}/learning/reset': [
        'resetKnowledgeLearning',
        'web',
    ],
    'post /knowledge/{noteId}/learning/completion': [
        'completeKnowledgeLearning',
        'web',
    ],
    'post /knowledge/{noteId}/block-field-actions': [
        'enqueueKnowledgeBlockFieldAction',
        'web',
    ],
    'get /knowledge/{noteId}/block-field-actions/{jobId}': [
        'getKnowledgeBlockFieldJob',
        'web',
    ],
    'post /knowledge/{noteId}/block-field-actions/{jobId}/cancel': [
        'cancelKnowledgeBlockFieldJob',
        'web',
    ],
    'post /knowledge/{noteId}/learning/evaluations': [
        'enqueueKnowledgeExerciseEvaluation',
        'web',
    ],
    'get /knowledge/{noteId}/learning/evaluations/{jobId}': [
        'getKnowledgeExerciseEvaluation',
        'web',
    ],
    'post /knowledge/{noteId}/learning/evaluations/{jobId}/cancel': [
        'cancelKnowledgeExerciseEvaluation',
        'web',
    ],
    'get /knowledge/{noteId}/blocks/{blockId}/private-translations': [
        'listPrivateKnowledgeTranslations',
        'web',
    ],
    'post /knowledge/{noteId}/blocks/{blockId}/private-translations': [
        'enqueuePrivateKnowledgeTranslation',
        'web',
    ],
    'get /knowledge/{noteId}/blocks/{blockId}/private-translations/jobs/{jobId}':
        ['getPrivateKnowledgeTranslationJob', 'web'],
    'post /knowledge/{noteId}/blocks/{blockId}/private-translations/jobs/{jobId}/cancel':
        ['cancelPrivateKnowledgeTranslationJob', 'web'],
    'post /knowledge/notes/{noteId}/media': ['uploadKnowledgeMedia', 'web'],
    'get /knowledge/notes/{noteId}/media/{assetId}': [
        'getKnowledgeMedia',
        'web',
    ],
    'post /knowledge/notes/{noteId}/media/from-speech': [
        'saveKnowledgeMediaFromSpeech',
        'web',
    ],
    'post /knowledge/library/vocabulary/preview': [
        'previewVocabularyLibraryCopy',
        'web',
    ],
    'post /knowledge/library/vocabulary/copy': [
        'copyVocabularyFromLibrary',
        'web',
    ],
    'post /knowledge/library/text/preview': ['previewTextLibraryCopy', 'web'],
    'post /knowledge/library/text/copy': ['copyTextFromLibrary', 'web'],
    'post /knowledge/notes/{noteId}/blocks/copy': [
        'copyKnowledgeBlocks',
        'web',
    ],
    'post /knowledge/{noteId}/transcriptions': [
        'enqueueKnowledgeTranscription',
        'web',
    ],
    'get /knowledge/{noteId}/transcriptions/{operationId}': [
        'getKnowledgeTranscription',
        'web',
    ],
    'post /knowledge/{noteId}/transcriptions/{operationId}/cancel': [
        'cancelKnowledgeTranscription',
        'web',
    ],
    'get /knowledge/workspaces': ['listKnowledgeWorkspaces', 'web'],
    'post /knowledge/drafts': ['createKnowledgeDraft', 'web'],
    'get /knowledge/shared/{locator}': ['getSharedKnowledgeNote', 'web'],
    'post /knowledge/shared/{locator}/copy': ['copySharedKnowledgeNote', 'web'],
    'get /knowledge': ['listKnowledgeNotes', 'web'],
    'post /knowledge': ['createKnowledgeNote', 'web'],
    'get /knowledge/{noteId}': ['getKnowledgeNote', 'web'],
    'patch /knowledge/{noteId}': ['updateKnowledgeNote', 'web'],
    'delete /knowledge/{noteId}': ['deleteKnowledgeNote', 'web'],
    'get /knowledge/{noteId}/workspace': ['getKnowledgeWorkspace', 'web'],
    'patch /knowledge/{noteId}/working': [
        'updateKnowledgeWorkingEdition',
        'web',
    ],
    'post /knowledge/{noteId}/resolve-working': [
        'resolveKnowledgeWorkingEdition',
        'web',
    ],
    'post /knowledge/{noteId}/save': ['saveKnowledgeNote', 'web'],
    'post /knowledge/{noteId}/save-copy': ['saveKnowledgeNoteCopy', 'web'],
    'get /knowledge/{noteId}/share': ['getKnowledgeShare', 'web'],
    'post /knowledge/{noteId}/share': ['issueKnowledgeShare', 'web'],
    'delete /knowledge/{noteId}/share': ['revokeKnowledgeShare', 'web'],
    'get /knowledge/{noteId}/revisions': ['listKnowledgeRevisions', 'web'],
    'post /knowledge/{noteId}/restore': ['restoreKnowledgeRevision', 'web'],
    'post /knowledge/{noteId}/vocabulary/{blockId}/sentences/prepare': [
        'prepareKnowledgeSentencePractice',
        'web',
    ],
    'post /knowledge/{noteId}/vocabulary/{blockId}/sentences/next': [
        'getKnowledgeNextSentenceExercise',
        'web',
    ],
    'get /knowledge/{noteId}/vocabulary/{blockId}/sentences/jobs/{jobId}': [
        'getKnowledgeSentenceJob',
        'web',
    ],
    'post /knowledge/{noteId}/vocabulary/{blockId}/sentences/jobs/{jobId}/cancel':
        ['cancelKnowledgeSentenceJob', 'web'],
    'post /knowledge/{noteId}/vocabulary/{blockId}/sentences/exercises/{exerciseId}/checks':
        ['checkKnowledgeSentenceExercise', 'web'],
    'get /knowledge/{noteId}/vocabulary/{blockId}/sentences/attempts': [
        'listKnowledgeSentenceAttempts',
        'web',
    ],
    'get /knowledge/{noteId}/vocabulary/{blockId}/sentences/progress': [
        'getKnowledgeSentenceProgress',
        'web',
    ],
    'post /knowledge/{noteId}/vocabulary/{blockId}/sentences/exercises/{exerciseId}/reference-answer':
        ['getKnowledgeSentenceReferenceAnswer', 'web'],
    'get /knowledge/{noteId}/vocabulary/{blockId}/sentences/reviews': [
        'listKnowledgeSentenceReviews',
        'web',
    ],
    'get /knowledge/{noteId}/vocabulary/{blockId}/learning/entries': [
        'listKnowledgeLearningEntries',
        'web',
    ],
    'get /knowledge/{noteId}/vocabulary/{blockId}/learning/preferences': [
        'getKnowledgeFlashcardPreferences',
        'web',
    ],
    'put /knowledge/{noteId}/vocabulary/{blockId}/learning/preferences': [
        'saveKnowledgeFlashcardPreferences',
        'web',
    ],
    'post /knowledge/{noteId}/vocabulary/{blockId}/learning/prepare': [
        'prepareKnowledgeFlashcards',
        'web',
    ],
    'post /knowledge/{noteId}/vocabulary/{blockId}/learning/items': [
        'getKnowledgeFlashcardItems',
        'web',
    ],
    'get /knowledge/{noteId}/vocabulary/{blockId}/learning/progress': [
        'getKnowledgeFlashcardProgress',
        'web',
    ],
    'post /knowledge/{noteId}/vocabulary/{blockId}/learning/attempts': [
        'submitKnowledgeFlashcardAttempt',
        'web',
    ],
    'post /knowledge/{noteId}/vocabulary/{blockId}/learning/attempts/{attemptId}/undo':
        ['undoKnowledgeFlashcardAttempt', 'web'],
    'get /knowledge/{noteId}/vocabulary/{blockId}/sentences/capabilities': [
        'getKnowledgeSentenceCapabilities',
        'web',
    ],
    'get /knowledge/{noteId}/vocabulary/{blockId}/learning/capabilities': [
        'getKnowledgeFlashcardCapabilities',
        'web',
    ],
    'get /learning/capabilities': ['getLearningCapabilities', 'web'],
    'get /learning/sentences/capabilities': [
        'getSentencePracticeCapabilities',
        'web',
    ],
    'get /learning/dictionaries/{dictionaryId}/sentences/library': [
        'listOwnerSentences',
        'web',
    ],
    'get /learning/dictionaries/{dictionaryId}/sentences/library/{exerciseId}':
        ['getOwnerSentence', 'web'],
    'post /learning/dictionaries/{dictionaryId}/sentences/library/snapshots': [
        'createOwnerSentenceSnapshot',
        'web',
    ],
    'post /learning/dictionaries/{dictionaryId}/sentences/library/mutations': [
        'mutateOwnerSentences',
        'web',
    ],
    'post /learning/dictionaries/{dictionaryId}/sentences/preparations': [
        'createOwnerSentencePreparation',
        'web',
    ],
    'get /learning/dictionaries/{dictionaryId}/sentences/preparations/{preparationId}':
        ['getOwnerSentencePreparation', 'web'],
    'post /learning/dictionaries/{dictionaryId}/sentences/preparations/{preparationId}/commands':
        ['commandOwnerSentencePreparation', 'web'],
    'get /learning/dictionaries/{dictionaryId}/sentences/preparations/{preparationId}/batches':
        ['listOwnerSentencePreparationBatches', 'web'],
    'get /learning/dictionaries/{dictionaryId}/sentences/prepared-batches/{batchId}':
        ['getOwnerPreparedSentenceBatch', 'web'],
    'post /learning/dictionaries/{dictionaryId}/sentences/prepare': [
        'prepareOwnerSentencePractice',
        'web',
    ],
    'post /learning/dictionaries/{dictionaryId}/sentences/next': [
        'getOwnerNextSentenceExercise',
        'web',
    ],
    'get /learning/dictionaries/{dictionaryId}/sentences/jobs/{jobId}': [
        'getOwnerSentenceJob',
        'web',
    ],
    'post /learning/dictionaries/{dictionaryId}/sentences/jobs/{jobId}/cancel':
        ['cancelOwnerSentenceJob', 'web'],
    'post /learning/dictionaries/{dictionaryId}/sentences/exercises/{exerciseId}/checks':
        ['checkOwnerSentenceExercise', 'web'],
    'get /learning/dictionaries/{dictionaryId}/sentences/attempts': [
        'listOwnerSentenceAttempts',
        'web',
    ],
    'get /learning/dictionaries/{dictionaryId}/sentences/progress': [
        'getOwnerSentenceProgress',
        'web',
    ],
    'post /learning/dictionaries/{dictionaryId}/sentences/exercises/{exerciseId}/reference-answer':
        ['getOwnerSentenceReferenceAnswer', 'web'],
    'get /learning/dictionaries/{dictionaryId}/sentences/reviews': [
        'listOwnerSentenceReviews',
        'web',
    ],
    'get /learning/shared-dictionaries/{shareId}/sentences/library': [
        'listSharedSentences',
        'web',
    ],
    'get /learning/shared-dictionaries/{shareId}/sentences/library/{exerciseId}':
        ['getSharedSentence', 'web'],
    'post /learning/shared-dictionaries/{shareId}/sentences/library/snapshots':
        ['createSharedSentenceSnapshot', 'web'],
    'post /learning/shared-dictionaries/{shareId}/sentences/library/mutations':
        ['mutateSharedSentences', 'web'],
    'post /learning/shared-dictionaries/{shareId}/sentences/preparations': [
        'createSharedSentencePreparation',
        'web',
    ],
    'get /learning/shared-dictionaries/{shareId}/sentences/preparations/{preparationId}':
        ['getSharedSentencePreparation', 'web'],
    'post /learning/shared-dictionaries/{shareId}/sentences/preparations/{preparationId}/commands':
        ['commandSharedSentencePreparation', 'web'],
    'get /learning/shared-dictionaries/{shareId}/sentences/preparations/{preparationId}/batches':
        ['listSharedSentencePreparationBatches', 'web'],
    'get /learning/shared-dictionaries/{shareId}/sentences/prepared-batches/{batchId}':
        ['getSharedPreparedSentenceBatch', 'web'],
    'post /learning/shared-dictionaries/{shareId}/sentences/prepare': [
        'prepareSharedSentencePractice',
        'web',
    ],
    'post /learning/shared-dictionaries/{shareId}/sentences/next': [
        'getSharedNextSentenceExercise',
        'web',
    ],
    'get /learning/shared-dictionaries/{shareId}/sentences/jobs/{jobId}': [
        'getSharedSentenceJob',
        'web',
    ],
    'post /learning/shared-dictionaries/{shareId}/sentences/jobs/{jobId}/cancel':
        ['cancelSharedSentenceJob', 'web'],
    'post /learning/shared-dictionaries/{shareId}/sentences/exercises/{exerciseId}/checks':
        ['checkSharedSentenceExercise', 'web'],
    'get /learning/shared-dictionaries/{shareId}/sentences/attempts': [
        'listSharedSentenceAttempts',
        'web',
    ],
    'get /learning/shared-dictionaries/{shareId}/sentences/progress': [
        'getSharedSentenceProgress',
        'web',
    ],
    'post /learning/shared-dictionaries/{shareId}/sentences/exercises/{exerciseId}/reference-answer':
        ['getSharedSentenceReferenceAnswer', 'web'],
    'get /learning/shared-dictionaries/{shareId}/sentences/reviews': [
        'listSharedSentenceReviews',
        'web',
    ],
    'get /learning/dictionaries/{dictionaryId}/entries': [
        'listOwnerLearningEntries',
        'web',
    ],
    'get /learning/dictionaries/{dictionaryId}/flashcards/preferences': [
        'getOwnerFlashcardPreferences',
        'web',
    ],
    'put /learning/dictionaries/{dictionaryId}/flashcards/preferences': [
        'saveOwnerFlashcardPreferences',
        'web',
    ],
    'post /learning/dictionaries/{dictionaryId}/flashcards/prepare': [
        'prepareOwnerFlashcards',
        'web',
    ],
    'post /learning/dictionaries/{dictionaryId}/flashcards/items': [
        'getOwnerFlashcardItems',
        'web',
    ],
    'get /learning/dictionaries/{dictionaryId}/flashcards/progress': [
        'getOwnerFlashcardProgress',
        'web',
    ],
    'post /learning/dictionaries/{dictionaryId}/flashcards/attempts': [
        'submitOwnerFlashcardAttempt',
        'web',
    ],
    'post /learning/dictionaries/{dictionaryId}/flashcards/attempts/{attemptId}/undo':
        ['undoOwnerFlashcardAttempt', 'web'],
    'get /learning/shared-dictionaries/{shareId}/entries': [
        'listSharedLearningEntries',
        'web',
    ],
    'get /learning/shared-dictionaries/{shareId}/flashcards/preferences': [
        'getSharedFlashcardPreferences',
        'web',
    ],
    'put /learning/shared-dictionaries/{shareId}/flashcards/preferences': [
        'saveSharedFlashcardPreferences',
        'web',
    ],
    'post /learning/shared-dictionaries/{shareId}/flashcards/prepare': [
        'prepareSharedFlashcards',
        'web',
    ],
    'post /learning/shared-dictionaries/{shareId}/flashcards/items': [
        'getSharedFlashcardItems',
        'web',
    ],
    'get /learning/shared-dictionaries/{shareId}/flashcards/progress': [
        'getSharedFlashcardProgress',
        'web',
    ],
    'post /learning/shared-dictionaries/{shareId}/flashcards/attempts': [
        'submitSharedFlashcardAttempt',
        'web',
    ],
    'post /learning/shared-dictionaries/{shareId}/flashcards/attempts/{attemptId}/undo':
        ['undoSharedFlashcardAttempt', 'web'],
    'get /conversations': ['listConversations', 'web'],
    'post /conversations': ['createConversation', 'web'],
    'get /conversations/{conversationId}': ['getConversation', 'web'],
    'patch /conversations/{conversationId}': ['updateConversation', 'web'],
    'delete /conversations/{conversationId}': ['deleteConversation', 'web'],
    'post /conversations/{conversationId}/turns': [
        'submitConversationTurn',
        'web',
    ],
    'post /conversations/{conversationId}/turns/{turnId}/stop': [
        'stopConversationTurn',
        'web',
    ],
    'get /conversations/{conversationId}/context': [
        'getConversationContext',
        'web',
    ],
    'get /conversations/{conversationId}/references': [
        'listConversationReferences',
        'web',
    ],
    'get /conversations/{conversationId}/references/{textId}': [
        'getConversationReference',
        'web',
    ],
    'get /conversation-settings': ['getConversationSettings', 'web'],
    'put /conversation-settings': ['saveConversationSettings', 'web'],
    'patch /conversations/{conversationId}/drafts/{draftId}': [
        'updateConversationDraft',
        'web',
    ],
    'delete /conversations/{conversationId}/drafts/{draftId}': [
        'deleteConversationDraft',
        'web',
    ],
    'post /conversations/{conversationId}/drafts/{draftId}/publish': [
        'publishConversationDraft',
        'web',
    ],
    'get /conversations/{conversationId}/generation-runs': [
        'listConversationGenerationRuns',
        'web',
    ],
    'get /conversations/{conversationId}/generation-runs/{runId}': [
        'getConversationGenerationRun',
        'web',
    ],
    'post /conversations/{conversationId}/generation-runs/{runId}/continue': [
        'continueConversationGenerationRun',
        'web',
    ],
    'post /conversations/{conversationId}/generation-runs/{runId}/revise': [
        'reviseConversationGenerationRun',
        'web',
    ],
    'post /conversations/{conversationId}/generation-runs/{runId}/apply-revision':
        ['applyConversationGenerationRevision', 'web'],
    'post /conversations/{conversationId}/generation-runs/{runId}/resolve-source':
        ['resolveConversationGenerationSource', 'web'],
    'post /conversations/{conversationId}/generation-runs/{runId}/stop': [
        'stopConversationGenerationRun',
        'web',
    ],
    'post /conversations/{conversationId}/generation-runs/{runId}/discard': [
        'discardConversationGenerationRun',
        'web',
    ],
    'get /conversations/{conversationId}/generation-runs/{runId}/preview': [
        'previewConversationGenerationRun',
        'web',
    ],
    'get /conversations/{conversationId}/content-proposals': [
        'listConversationContentProposals',
        'web',
    ],
    'post /conversations/{conversationId}/content-proposals/{proposalId}/apply':
        ['applyConversationContentProposal', 'web'],
    'get /conversations/{conversationId}/dictionary-snippets': [
        'listConversationDictionarySnippets',
        'web',
    ],
    'post /conversations/{conversationId}/dictionary-snippets/{snippetId}/apply':
        ['applyConversationDictionarySnippet', 'web'],
    'get /conversations/{conversationId}/events': [
        'getConversationEvents',
        'web',
    ],
    'get /admin/users/{userId}/sentence-dictionaries': [
        'listAdminSentenceDictionaries',
        'admin',
    ],
    'get /admin/users/{userId}/dictionaries/{dictionaryId}/sentences': [
        'listAdminSentences',
        'admin',
    ],
    'get /admin/users/{userId}/dictionaries/{dictionaryId}/sentences/{exerciseId}':
        ['getAdminSentence', 'admin'],
    'post /admin/users/{userId}/dictionaries/{dictionaryId}/sentences/snapshots':
        ['createAdminSentenceSnapshot', 'admin'],
    'post /admin/users/{userId}/dictionaries/{dictionaryId}/sentences/mutations':
        ['mutateAdminSentences', 'admin'],
    'get /admin/dashboard': ['getAdminDashboard', 'admin'],
    'get /admin/ai-settings': ['getAdminAiSettings', 'admin'],
    'patch /admin/ai-settings': ['updateAdminAiSettings', 'admin'],
    'get /admin/users': ['listAdminUsers', 'admin'],
    'get /admin/users/{userId}': ['getAdminUser', 'admin'],
    'get /admin/users/{userId}/ai-credits': ['getAdminAiCredits', 'admin'],
    'patch /admin/users/{userId}/ai-credits/policy': [
        'updateAdminAiCreditPolicy',
        'admin',
    ],
    'post /admin/users/{userId}/ai-credits/adjustments': [
        'adjustAdminAiCredits',
        'admin',
    ],
    'post /admin/users/{userId}/disable': ['disableAdminUser', 'admin'],
    'post /admin/users/{userId}/restore': ['restoreAdminUser', 'admin'],
    'post /admin/users/{userId}/deletion/cancel': [
        'cancelAdminUserDeletion',
        'admin',
    ],
    'get /admin/audit-events': ['listAdminAuditEvents', 'admin'],
    'get /admin/ai-settings/probes': ['listAdminTextAiProbes', 'admin'],
    'post /admin/ai-settings/probes': ['runAdminTextAiProbe', 'admin'],
    'post /admin/ai-settings/probes/{probeId}/recover': [
        'recoverAdminTextAiProbe',
        'admin',
    ],
    'get /admin/ai-catalog': ['listAdminAiCatalog', 'admin'],
    'get /admin/ai-catalog/{kind}/{id}': ['getAdminAiCatalogEntry', 'admin'],
    'get /admin/mcp/tokens': ['listAdminMcpTokens', 'admin'],
    'post /admin/mcp/tokens': ['issueAdminMcpToken', 'admin'],
    'post /admin/mcp/tokens/{tokenId}/revoke': ['revokeAdminMcpToken', 'admin'],
    'get /admin/mcp/audit': ['listAdminMcpAuditEvents', 'admin'],
    'get /admin/ai/routing': ['getAdminAiRouting', 'admin'],
    'post /admin/ai/routing': ['publishAdminAiRouting', 'admin'],
    'post /admin/ai/routing/disable': ['disableAdminAiRoute', 'admin'],
    'get /admin/ai/transcription': ['getAdminTranscription', 'admin'],
    'post /admin/ai/transcription/preview': [
        'previewAdminTranscription',
        'admin',
    ],
    'post /admin/ai/transcription/apply': ['applyAdminTranscription', 'admin'],
    'get /admin/ai/model-prices': ['listAdminModelPrices', 'admin'],
    'post /admin/ai/model-prices': ['publishAdminModelPrice', 'admin'],
    'get /admin/ai/capability-policies': [
        'listAdminCapabilityPolicies',
        'admin',
    ],
    'post /admin/ai/capability-policies': [
        'publishAdminCapabilityPolicy',
        'admin',
    ],
    'get /admin/ai/accounting-settings': [
        'getAdminAccountingSettings',
        'admin',
    ],
    'patch /admin/ai/accounting-settings': [
        'publishAdminAccountingSettings',
        'admin',
    ],
    'post /admin/ai/accounting/records': [
        'recordAdminAccountingEntry',
        'admin',
    ],
    'get /admin/ai/accounting/records': ['listAdminAccountingRecords', 'admin'],
    'get /admin/ai/accounting/report': ['getAdminAccountingReport', 'admin'],
    'get /admin/ai/accounting/records/{paymentId}/refund-context': [
        'getAdminRefundContext',
        'admin',
    ],
    'get /admin/ai/accounting/provider-prices': [
        'listAdminProviderPrices',
        'admin',
    ],
    'post /admin/ai/accounting/provider-prices': [
        'publishAdminProviderPrice',
        'admin',
    ],
    'post /speech/availability': ['getSpeechAvailability', 'web'],
    'post /speech/prepare': ['prepareSpeechPlayback', 'web'],
    'post /speech/confirm': ['confirmSpeechPlayback', 'web'],
    'get /speech/requests/{id}': ['getSpeechRequest', 'web'],
    'get /admin/speech/recordings': ['listAdminSpeechRecordings', 'admin'],
    'post /admin/speech/recordings/delete': [
        'deleteAdminSpeechRecordings',
        'admin',
    ],
    'get /speech/playbacks/{id}/content': ['getSpeechPlaybackContent', 'web'],
    'get /admin/speech/recordings/{id}/content': [
        'getAdminSpeechRecordingContent',
        'admin',
    ],
    'post /admin/auth/login/password': ['adminPasswordLogin', 'admin'],
    'post /admin/auth/passkeys/authentication/options': [
        'getAdminPasskeyAuthenticationOptions',
        'admin',
    ],
    'post /admin/auth/passkeys/authentication/verify': [
        'verifyAdminPasskeyAuthentication',
        'admin',
    ],
    'post /admin/auth/refresh': ['refreshAdminSession', 'admin'],
    'post /admin/auth/logout': ['signOutAdmin', 'admin'],
    'get /dictionary-generation-capabilities': [
        'readDictionaryGenerationCapabilities',
        'web',
    ],
    'post /dictionaries/{dictionaryId}/cards/{cardId}/card-authoring-generations':
        ['enqueueDictionaryCardAuthoringUpdate', 'web'],
    'post /dictionaries/{dictionaryId}/batch-generations': [
        'enqueueDictionaryPastedTerms',
        'web',
    ],
    'post /dictionaries/{dictionaryId}/card-authoring-generations': [
        'enqueueDictionaryCardAuthoring',
        'web',
    ],
    'post /dictionaries/{dictionaryId}/cards/{cardId}/generations': [
        'enqueueDictionaryCardGeneration',
        'web',
    ],
    'get /dictionaries/{dictionaryId}/cards/{cardId}/generations/latest': [
        'readLatestDictionaryCardGeneration',
        'web',
    ],
    'get /dictionary-generation-jobs/{jobId}': [
        'readDictionaryGenerationJob',
        'web',
    ],
    'post /dictionary-generation-jobs/{jobId}/retry-pasted-terms': [
        'retryDictionaryPastedTerms',
        'web',
    ],
    'post /dictionary-generation-jobs/{jobId}/retry-document-terms': [
        'retryDictionaryDocumentTerms',
        'web',
    ],
    'post /dictionary-generation-jobs/{jobId}/retry-import-pairs': [
        'retryDictionaryImportPairs',
        'web',
    ],
    'post /dictionary-generation-jobs/{jobId}/cancel': [
        'cancelDictionaryGenerationJob',
        'web',
    ],
    'post /dictionary-generation-jobs/{jobId}/discard': [
        'discardDictionaryGenerationJob',
        'web',
    ],
    'post /dictionary-generation-jobs/{jobId}/accept': [
        'acceptDictionaryGenerationJob',
        'web',
    ],
    'post /dictionary-generation-jobs/{jobId}/regenerate': [
        'regenerateDictionaryGenerationJob',
        'web',
    ],
    'post /dictionary-generation-jobs/{jobId}/regenerate-card-authoring': [
        'regenerateDictionaryCardAuthoring',
        'web',
    ],
    'get /text-folders': ['listTextFolders', 'web'],
    'post /text-folders': ['createTextFolder', 'web'],
    'patch /text-folders/{folderId}': ['updateTextFolder', 'web'],
    'post /text-folders/{folderId}/archive': ['archiveTextFolder', 'web'],
    'post /text-folders/{folderId}/restore': ['restoreTextFolder', 'web'],
    'get /text-folders/{folderId}/texts': ['listTextFolderTexts', 'web'],
    'get /texts': ['listIndependentTexts', 'web'],
    'post /texts': ['createText', 'web'],
    'get /texts/{textId}': ['getText', 'web'],
    'put /texts/{textId}': ['saveText', 'web'],
    'patch /texts/{textId}/folder': ['moveText', 'web'],
    'post /texts/{textId}/archive': ['archiveText', 'web'],
    'post /texts/{textId}/restore': ['restoreText', 'web'],
    'post /texts/{id}/share': ['issueTextShare', 'web'],
    'delete /texts/{id}/share': ['revokeTextShare', 'web'],
    'get /shared-texts/{shareId}': ['readSharedText', 'web'],
    'post /shared-texts/{shareId}/copy': ['copySharedText', 'web'],
    'post /text-folders/{id}/share': ['issueTextFolderShare', 'web'],
    'delete /text-folders/{id}/share': ['revokeTextFolderShare', 'web'],
    'get /shared-text-folders/{shareId}': ['readSharedTextFolder', 'web'],
    'post /shared-text-folders/{shareId}/copy': ['copySharedTextFolder', 'web'],
    'post /shared-text-folders/{shareId}/texts/{textId}/copy': [
        'copySharedFolderText',
        'web',
    ],
    'get /texts/{textId}/pending-job': ['getPendingTextAiJob', 'web'],
    'post /texts/ai/detection': ['enqueueTextLanguageDetection', 'web'],
    'post /texts/ai/translation': ['enqueueTextTranslation', 'web'],
    'get /texts/ai/jobs/{jobId}': ['getTextAiJob', 'web'],
    'post /texts/ai/jobs/{jobId}/cancel': ['cancelTextAiJob', 'web'],
    'post /dictionaries/text-selections': ['enqueueTextSelection', 'web'],
    'get /dictionaries/text-selections/{jobId}': ['getTextSelectionJob', 'web'],
    'post /dictionaries/text-selections/{jobId}/cancel': [
        'cancelTextSelectionJob',
        'web',
    ],
    'get /learner-portrait': ['readLearnerPortrait', 'web'],
    'get /learner-portrait/interview/status': [
        'readPortraitInterviewStatus',
        'web',
    ],
    'patch /learner-portrait/draft': ['savePortraitDraft', 'web'],
    'post /learner-portrait/approve': ['approvePortrait', 'web'],
    'patch /learner-portrait/use': ['setPortraitUse', 'web'],
    'delete /learner-portrait': ['deleteLearnerPortrait', 'web'],
    'post /learner-portrait/interview': ['startPortraitInterview', 'web'],
    'post /learner-portrait/interview/discard': [
        'discardPortraitInterview',
        'web',
    ],
    'post /learner-portrait/interview/responses': [
        'submitPortraitInterview',
        'web',
    ],
    'patch /learner-portrait/interview/locale': [
        'setPortraitInterviewLocale',
        'web',
    ],
    'get /learner-portrait/interview/responses/{operationId}': [
        'readPortraitInterviewOperation',
        'web',
    ],
    'post /learner-portrait/interview/responses/{operationId}/stop': [
        'stopPortraitInterviewOperation',
        'web',
    ],
    'get /dictionaries/{dictionaryId}/export': ['exportDictionary', 'web'],
    'post /dictionary-imports/preview': ['previewDictionaryImport', 'web'],
    'post /dictionary-imports': ['importDictionary', 'web'],
    'get /dictionaries/{dictionaryId}/cards': ['listDictionaryCards', 'web'],
    'post /dictionaries/{dictionaryId}/cards': ['createDictionaryCard', 'web'],
    'get /dictionaries/{dictionaryId}/cards/{cardId}': [
        'readDictionaryCard',
        'web',
    ],
    'patch /dictionaries/{dictionaryId}/cards/{cardId}': [
        'updateDictionaryCard',
        'web',
    ],
    'post /dictionaries/{dictionaryId}/cards/{cardId}/archive': [
        'archiveDictionaryCard',
        'web',
    ],
    'post /dictionaries/{dictionaryId}/cards/{cardId}/restore': [
        'restoreDictionaryCard',
        'web',
    ],
    'post /dictionaries/{dictionaryId}/cards/reorder': [
        'reorderDictionaryCards',
        'web',
    ],
    'post /dictionaries/{dictionaryId}/share-key/rotate': [
        'rotateDictionaryShareKey',
        'web',
    ],
    'get /shared/dictionaries/{shareId}': ['readSharedDictionary', 'web'],
    'post /shared/dictionaries/{shareId}/fork': ['forkSharedDictionary', 'web'],
    'get /dictionary-deletions/preview': ['previewDictionaryDeletion', 'web'],
    'post /dictionary-deletions': ['deleteDictionaries', 'web'],
    'get /dictionaries/{dictionaryId}/card-deletions/preview': [
        'previewDictionaryCardDeletion',
        'web',
    ],
    'post /dictionaries/{dictionaryId}/card-deletions': [
        'deleteDictionaryCards',
        'web',
    ],
    'post /dictionaries/{dictionaryId}/archive': ['archiveDictionary', 'web'],
    'post /dictionaries/{dictionaryId}/restore': ['restoreDictionary', 'web'],
    'get /languages': ['listLanguages', 'web'],
    'get /dictionaries': ['listDictionaries', 'web'],
    'post /dictionaries': ['createDictionary', 'web'],
    'get /dictionaries/{dictionaryId}': ['readDictionary', 'web'],
    'patch /dictionaries/{dictionaryId}': ['updateDictionary', 'web'],
    'post /auth/passkeys/registration/options': [
        'getPasskeyRegistrationOptions',
        'web',
    ],
    'post /auth/passkeys/registration/verify': [
        'verifyPasskeyRegistration',
        'web',
    ],
    'post /auth/passkeys/authentication/options': [
        'getPasskeyAuthenticationOptions',
        'web',
    ],
    'post /auth/passkeys/authentication/verify': [
        'verifyPasskeyAuthentication',
        'web',
    ],
    'get /auth/passkeys': ['listPasskeys', 'web'],
    'patch /auth/passkeys/{passkeyId}': ['renamePasskey', 'web'],
    'delete /auth/passkeys/{passkeyId}': ['revokePasskey', 'web'],
    'get /livez': ['getBackendLiveness', 'backend'],
    'get /readyz': ['getBackendReadiness', 'backend'],
    'post /auth/sign-up': ['signUp', 'web'],
    'post /auth/login/password': ['passwordLogin', 'web'],
    'post /auth/refresh': ['refreshSession', 'web'],
    'post /auth/logout': ['signOut', 'web'],
    'post /auth/logout-all': ['signOutAll', 'web'],
    'post /auth/password/change': ['changePassword', 'web'],
    'post /auth/email-verification/resend': ['resendEmailVerification', 'web'],
    'post /auth/email-verification/verify': ['verifyEmail', 'web'],
    'post /auth/password/forgot': ['forgotPassword', 'web'],
    'post /auth/password/reset': ['resetPassword', 'web'],
    'get /users/me/ai-credits': ['getLearnerCreditBalance', 'web'],
    'post /users/me/deletion': ['scheduleAccountDeletion', 'web'],
    'get /text-ai/models': ['getTextAiModels', 'web'],
    'get /users/me/ai-model-preference': ['getTextAiPreference', 'web'],
    'put /users/me/ai-model-preference': ['updateTextAiPreference', 'web'],
    'get /auth/capabilities': ['getAuthCapabilities', 'web', 'mobile'],
    'get /users/me': ['getCurrentUser', 'web'],
    'patch /users/me/handle': ['updateUserHandle', 'web'],
    'get /admin/me': ['getCurrentAdmin', 'admin'],
    'get /navigation/resources': ['getNavigationResources', 'web'],
    'get /navigation/recent': ['getRecentNavigationResources', 'web'],
    'post /navigation/resources/{kind}/{id}/opened': [
        'markNavigationResourceOpened',
        'web',
    ],
    'put /navigation/resources/{kind}/{id}/pin': [
        'setNavigationResourcePin',
        'web',
    ],
};

function mapValues(object, mapper) {
    return Object.fromEntries(
        Object.entries(object).map(([key, value]) => [key, mapper(value, key)]),
    );
}

function resolveReference(document, reference) {
    assert.ok(
        reference.startsWith('#/components/'),
        `Expected component reference: ${reference}`,
    );

    const value = reference
        .slice(2)
        .split('/')
        .reduce(
            (parent, key) =>
                parent?.[key.replaceAll('~1', '/').replaceAll('~0', '~')],
            document,
        );

    assert.ok(value, `Missing ${reference}`);

    return value;
}

// Compare wire schemas, preserving constraints, defaults and closed/open object semantics.
// The current Hono emitter uses the OpenAPI 3.0 nullable keyword inside its 3.1 document.
function wireSchema(schema) {
    if (typeof schema !== 'object' || schema === null) {
        return schema;
    }

    const {
        title: _title,
        description: _description,
        examples: _examples,
        example: _example,
        ...shape
    } = schema;

    // With no applicators, the declared properties are exactly the evaluated ones.
    // TypeSpec emits Record<never> as {"unevaluatedProperties":{"not":{}}}.
    if (
        shape.type === 'object' &&
        Object.keys(shape).every((key) =>
            [
                'type',
                'properties',
                'required',
                'default',
                'unevaluatedProperties',
            ].includes(key),
        ) &&
        JSON.stringify(shape.unevaluatedProperties) === '{"not":{}}'
    ) {
        delete shape.unevaluatedProperties;
        shape.additionalProperties = false;
    }

    if (shape.properties) {
        if (Object.keys(shape.properties).length === 0) {
            delete shape.properties;
        } else {
            shape.properties = mapValues(shape.properties, wireSchema);
        }
    }

    if (shape.items) {
        shape.items = wireSchema(shape.items);
    }

    if (shape.additionalProperties === true) {
        delete shape.additionalProperties;
    }

    if (typeof shape.additionalProperties === 'object') {
        shape.additionalProperties = wireSchema(shape.additionalProperties);
    }

    if (shape.required) {
        shape.required = [...shape.required].sort();
    }

    if ('const' in shape) {
        shape.enum = [shape.const];
        shape.type ??= typeof shape.const;
        delete shape.const;
    }

    if (shape.enum) {
        shape.enum = [...shape.enum].sort();
    }

    // The emitters may choose integer or number for an integer literal.
    if (
        shape.type === 'number' &&
        shape.enum?.length &&
        shape.enum.every(Number.isInteger)
    ) {
        shape.type = 'integer';
    }

    // Hono describes exclusive bounds with the OpenAPI 3.0 boolean form.
    for (const [bound, exclusive] of [
        ['minimum', 'exclusiveMinimum'],
        ['maximum', 'exclusiveMaximum'],
    ]) {
        if (typeof shape[exclusive] === 'boolean') {
            if (shape[exclusive]) {
                shape[exclusive] = shape[bound];
                delete shape[bound];
            } else {
                delete shape[exclusive];
            }
        }
    }

    if (shape.nullable === true) {
        delete shape.nullable;
        const { default: defaultValue, ...nonNull } = shape;
        if (nonNull.enum?.includes(null)) {
            nonNull.enum = nonNull.enum.filter((value) => value !== null);
        }

        return {
            anyOf: [nonNull, { type: 'null' }],
            ...('default' in shape ? { default: defaultValue } : {}),
        };
    }

    if (
        Array.isArray(shape.type) &&
        shape.type.length === 2 &&
        shape.type.includes('null')
    ) {
        return {
            anyOf: [
                { ...shape, type: shape.type.find((type) => type !== 'null') },
                { type: 'null' },
            ],
        };
    }

    for (const key of ['anyOf', 'oneOf', 'allOf']) {
        if (!shape[key]) {
            continue;
        }

        const alternatives = shape[key].map(wireSchema);
        const [first] = alternatives;
        if (
            key === 'anyOf' &&
            Object.keys(shape).length === 1 &&
            first?.type &&
            alternatives.every(
                (item) =>
                    item.type === first.type &&
                    Array.isArray(item.enum) &&
                    Object.keys(item).length === 2,
            )
        ) {
            return {
                type: first.type,
                enum: [
                    ...new Set(alternatives.flatMap((item) => item.enum)),
                ].sort(),
            };
        }

        const nonNull = alternatives.filter(
            (alternative) => alternative.type !== 'null',
        );

        if (
            key !== 'allOf' &&
            alternatives.length === 2 &&
            nonNull.length === 1 &&
            Object.keys(shape).length === 1 &&
            nonNull[0].type
        ) {
            return { anyOf: [nonNull[0], { type: 'null' }] };
        }

        shape[key] = alternatives;
    }

    return shape;
}

function readOperation(document, method, path, reached) {
    function dereference(value, stack = []) {
        if (Array.isArray(value)) {
            return value.map((item) => dereference(item, stack));
        }

        if (value === null || typeof value !== 'object') {
            return value;
        }

        if (value.$ref) {
            const { $ref, ...siblings } = value;
            assert.ok(
                !stack.includes($ref),
                `Recursive reference requires an explicit comparison: ${$ref}`,
            );

            reached.add($ref);

            return dereference(
                { ...resolveReference(document, $ref), ...siblings },
                [...stack, $ref],
            );
        }

        return mapValues(value, (item) => dereference(item, stack));
    }

    const pathItem = document.paths[path];
    const op = dereference(pathItem[method]);
    const content = (mapping) =>
        mapValues(mapping ?? {}, (media) => ({
            ...media,
            schema: wireSchema(media.schema),
        }));
    function responseContract(response) {
        const headers = { ...response.headers };
        const media = content(response.content);
        const contentType = headers['content-type'];
        const values = contentType?.schema?.enum;
        if (
            contentType?.required === true &&
            contentType.schema.type === 'string' &&
            Object.keys(contentType.schema).length === 2 &&
            values?.length === Object.keys(media).length &&
            values.every(
                (value) => typeof value === 'string' && value.includes(';'),
            )
        ) {
            const qualifiedMedia = values.map((value) => [
                value,
                value.split(';', 1)[0].trim(),
            ]);
            if (
                new Set(qualifiedMedia.map(([, base]) => base)).size ===
                    qualifiedMedia.length &&
                qualifiedMedia.every(([, base]) => Object.hasOwn(media, base))
            ) {
                // Legacy export described the charset in a separate header.
                // The emitter carries it on the response media types directly.
                delete headers['content-type'];
                return {
                    headers,
                    content: Object.fromEntries(
                        qualifiedMedia.map(([value, base]) => [
                            value,
                            media[base],
                        ]),
                    ),
                };
            }
        }

        return { headers, content: media };
    }
    const parameters = [
        ...dereference(pathItem.parameters ?? []),
        ...(op.parameters ?? []),
    ];
    const security = (op.security ?? document.security ?? [])
        .map((requirement) =>
            Object.entries(requirement).map(([name, scopes]) => {
                const reference = '#/components/securitySchemes/' + name;
                reached.add(reference);
                const {
                    description: _description,
                    bearerFormat: _format,
                    ...scheme
                } = resolveReference(document, reference);

                if (scheme.type === 'http') {
                    scheme.scheme = scheme.scheme.toLowerCase();
                }

                return { scheme, scopes };
            }),
        )
        .sort((left, right) =>
            JSON.stringify(left).localeCompare(JSON.stringify(right)),
        );

    return {
        parameters: Object.fromEntries(
            parameters.map((parameter) => {
                const {
                    name,
                    in: location,
                    schema,
                    description: _description,
                    ...options
                } = parameter;
                const style =
                    options.style ??
                    (location === 'query' || location === 'cookie'
                        ? 'form'
                        : 'simple');

                return [
                    location + ' ' + name,
                    {
                        required: false,
                        ...options,
                        style,
                        // The explode flag only changes array/object serialization.
                        explode: [
                            'string',
                            'integer',
                            'number',
                            'boolean',
                        ].includes(schema?.type)
                            ? false
                            : (options.explode ?? style === 'form'),
                        schema: wireSchema(schema),
                    },
                ];
            }),
        ),
        body: op.requestBody && {
            required: op.requestBody.required ?? false,
            content: content(op.requestBody.content),
        },
        responses: mapValues(op.responses, responseContract),
        security,
    };
}

function operationKeys(document) {
    return Object.entries(document.paths).flatMap(([path, item]) =>
        Object.keys(item)
            .filter((method) =>
                [
                    'get',
                    'put',
                    'post',
                    'patch',
                    'delete',
                    'head',
                    'options',
                    'trace',
                ].includes(method),
            )
            .map((method) => method + ' ' + path),
    );
}

function compareOperation(document, baseline, audience, key, reached) {
    const [method, path] = key.split(' ');
    assert.ok(
        baseline.paths[path]?.[method],
        `${audience}: missing reference operation ${key}`,
    );

    assert.deepEqual(
        readOperation(document, method, path, reached),
        readOperation(baseline, method, path, new Set()),
        `${audience}: ${key}`,
    );
}

export function checkAudience(
    document,
    audience,
    baseline,
    operations = inventory,
) {
    assert.equal(
        document.openapi,
        baseline.openapi,
        `${audience} OpenAPI version`,
    );

    const allowed = Object.keys(operations).filter(
        (key) =>
            audience === 'backend' ||
            operations[key].slice(1).includes(audience),
    );
    const actual = operationKeys(document);
    assert.deepEqual(
        actual.sort(),
        allowed.sort(),
        `${audience} operation inventory`,
    );

    const reached = new Set();
    for (const key of allowed) {
        const [method, path] = key.split(' ');
        assert.equal(
            document.paths[path][method].operationId,
            operations[key][0],
            `${key} SDK name`,
        );

        compareOperation(document, baseline, audience, key, reached);
    }

    for (const [kind, entries] of Object.entries(document.components ?? {})) {
        for (const name of Object.keys(entries)) {
            const reference = `#/components/${kind}/${name}`;
            assert.ok(
                reached.has(reference),
                `${audience} contains unused component ${reference}`,
            );
        }
    }
}

export function checkBackend(
    backend,
    served,
    historical,
    operations = inventory,
) {
    const ids = new Set();

    for (const [key, [id, ...audiences]] of Object.entries(operations)) {
        const [method, path] = key.split(' ');
        assert.ok(
            id && !ids.has(id),
            `Duplicate or missing inventory ID for ${key}`,
        );

        ids.add(id);
        const backendOnly =
            audiences.length === 1 && audiences[0] === 'backend';

        assert.ok(
            backendOnly ||
                (audiences.length &&
                    audiences.every((audience) =>
                        ['web', 'admin', 'mobile'].includes(audience),
                    )),
            `Unclassified operation ${key}. Select client audiences or backend only.`,
        );

        assert.equal(
            served.paths[path]?.[method]?.operationId,
            id,
            `Missing or renamed served operation ${key}`,
        );
    }

    checkAudience(backend, 'backend', served, operations);
    for (const key of operationKeys(historical)) {
        assert.ok(key in operations, `Missing original pilot operation ${key}`);
        compareOperation(backend, historical, 'pilot', key, new Set());
    }
}

async function readSnapshot(path) {
    const bytes = await readFile(new URL(path, import.meta.url));

    return JSON.parse(gunzipSync(bytes).toString('utf8'));
}

if (import.meta.main) {
    // The pilot fixture captures the Hono operations before TypeSpec adoption
    // (3573b9c7). A served snapshot regenerated from the SDK input alone
    // cannot detect a regression against the original wire contract.
    const historical = await readSnapshot(
        '../tests/fixtures/pilot-http-baseline.json.gz',
    );
    const served = await readSnapshot(
        '../../../apps/backend/tests/contracts/openapi.json.gz',
    );

    const backend = JSON.parse(
        await readFile(
            new URL('../openapi/backend.json', import.meta.url),
            'utf8',
        ),
    );

    checkBackend(backend, served, historical);
    const preRollout = await readSnapshot(
        '../tests/fixtures/pre-rollout-http-baseline.json.gz',
    );
    assert.deepEqual(
        operationKeys(served).sort(),
        operationKeys(backend).sort(),
    );
    for (const key of operationKeys(preRollout)) {
        assert.ok(key in inventory, `Missing pre-rollout operation ${key}`);
        compareOperation(backend, preRollout, 'pre-rollout', key, new Set());
    }

    for (const audience of ['web', 'admin', 'mobile']) {
        const file = new URL(`../openapi/${audience}.json`, import.meta.url);
        const document = JSON.parse(await readFile(file, 'utf8'));
        checkAudience(document, audience, backend);
        await checkAudiencePackages(audience, inventory);
    }

    console.log(
        'Verified audience operation sets, component reachability, package isolation and HTTP parity.',
    );
}
