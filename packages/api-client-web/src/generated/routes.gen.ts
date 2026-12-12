// Generated from the web OpenAPI contract.
export const routes = {
  "getAuthCapabilities": {
    "method": "GET",
    "path": "/auth/capabilities"
  },
  "resendEmailVerification": {
    "method": "POST",
    "path": "/auth/email-verification/resend"
  },
  "verifyEmail": {
    "method": "POST",
    "path": "/auth/email-verification/verify"
  },
  "passwordLogin": {
    "method": "POST",
    "path": "/auth/login/password"
  },
  "signOut": {
    "method": "POST",
    "path": "/auth/logout"
  },
  "signOutAll": {
    "method": "POST",
    "path": "/auth/logout-all"
  },
  "listPasskeys": {
    "method": "GET",
    "path": "/auth/passkeys"
  },
  "getPasskeyAuthenticationOptions": {
    "method": "POST",
    "path": "/auth/passkeys/authentication/options"
  },
  "verifyPasskeyAuthentication": {
    "method": "POST",
    "path": "/auth/passkeys/authentication/verify"
  },
  "getPasskeyRegistrationOptions": {
    "method": "POST",
    "path": "/auth/passkeys/registration/options"
  },
  "verifyPasskeyRegistration": {
    "method": "POST",
    "path": "/auth/passkeys/registration/verify"
  },
  "renamePasskey": {
    "method": "PATCH",
    "path": "/auth/passkeys/{passkeyId}"
  },
  "revokePasskey": {
    "method": "DELETE",
    "path": "/auth/passkeys/{passkeyId}"
  },
  "changePassword": {
    "method": "POST",
    "path": "/auth/password/change"
  },
  "forgotPassword": {
    "method": "POST",
    "path": "/auth/password/forgot"
  },
  "resetPassword": {
    "method": "POST",
    "path": "/auth/password/reset"
  },
  "refreshSession": {
    "method": "POST",
    "path": "/auth/refresh"
  },
  "signUp": {
    "method": "POST",
    "path": "/auth/sign-up"
  },
  "getConversationSettings": {
    "method": "GET",
    "path": "/conversation-settings"
  },
  "saveConversationSettings": {
    "method": "PUT",
    "path": "/conversation-settings"
  },
  "listConversations": {
    "method": "GET",
    "path": "/conversations"
  },
  "createConversation": {
    "method": "POST",
    "path": "/conversations"
  },
  "getConversation": {
    "method": "GET",
    "path": "/conversations/{conversationId}"
  },
  "updateConversation": {
    "method": "PATCH",
    "path": "/conversations/{conversationId}"
  },
  "deleteConversation": {
    "method": "DELETE",
    "path": "/conversations/{conversationId}"
  },
  "listConversationContentProposals": {
    "method": "GET",
    "path": "/conversations/{conversationId}/content-proposals"
  },
  "applyConversationContentProposal": {
    "method": "POST",
    "path": "/conversations/{conversationId}/content-proposals/{proposalId}/apply"
  },
  "getConversationContext": {
    "method": "GET",
    "path": "/conversations/{conversationId}/context"
  },
  "listConversationDictionarySnippets": {
    "method": "GET",
    "path": "/conversations/{conversationId}/dictionary-snippets"
  },
  "applyConversationDictionarySnippet": {
    "method": "POST",
    "path": "/conversations/{conversationId}/dictionary-snippets/{snippetId}/apply"
  },
  "updateConversationDraft": {
    "method": "PATCH",
    "path": "/conversations/{conversationId}/drafts/{draftId}"
  },
  "deleteConversationDraft": {
    "method": "DELETE",
    "path": "/conversations/{conversationId}/drafts/{draftId}"
  },
  "publishConversationDraft": {
    "method": "POST",
    "path": "/conversations/{conversationId}/drafts/{draftId}/publish"
  },
  "getConversationEvents": {
    "method": "GET",
    "path": "/conversations/{conversationId}/events"
  },
  "listConversationGenerationRuns": {
    "method": "GET",
    "path": "/conversations/{conversationId}/generation-runs"
  },
  "getConversationGenerationRun": {
    "method": "GET",
    "path": "/conversations/{conversationId}/generation-runs/{runId}"
  },
  "applyConversationGenerationRevision": {
    "method": "POST",
    "path": "/conversations/{conversationId}/generation-runs/{runId}/apply-revision"
  },
  "continueConversationGenerationRun": {
    "method": "POST",
    "path": "/conversations/{conversationId}/generation-runs/{runId}/continue"
  },
  "discardConversationGenerationRun": {
    "method": "POST",
    "path": "/conversations/{conversationId}/generation-runs/{runId}/discard"
  },
  "previewConversationGenerationRun": {
    "method": "GET",
    "path": "/conversations/{conversationId}/generation-runs/{runId}/preview"
  },
  "resolveConversationGenerationSource": {
    "method": "POST",
    "path": "/conversations/{conversationId}/generation-runs/{runId}/resolve-source"
  },
  "reviseConversationGenerationRun": {
    "method": "POST",
    "path": "/conversations/{conversationId}/generation-runs/{runId}/revise"
  },
  "stopConversationGenerationRun": {
    "method": "POST",
    "path": "/conversations/{conversationId}/generation-runs/{runId}/stop"
  },
  "listConversationReferences": {
    "method": "GET",
    "path": "/conversations/{conversationId}/references"
  },
  "getConversationReference": {
    "method": "GET",
    "path": "/conversations/{conversationId}/references/{textId}"
  },
  "submitConversationTurn": {
    "method": "POST",
    "path": "/conversations/{conversationId}/turns"
  },
  "stopConversationTurn": {
    "method": "POST",
    "path": "/conversations/{conversationId}/turns/{turnId}/stop"
  },
  "listDictionaries": {
    "method": "GET",
    "path": "/dictionaries"
  },
  "createDictionary": {
    "method": "POST",
    "path": "/dictionaries"
  },
  "enqueueTextSelection": {
    "method": "POST",
    "path": "/dictionaries/text-selections"
  },
  "getTextSelectionJob": {
    "method": "GET",
    "path": "/dictionaries/text-selections/{jobId}"
  },
  "cancelTextSelectionJob": {
    "method": "POST",
    "path": "/dictionaries/text-selections/{jobId}/cancel"
  },
  "readDictionary": {
    "method": "GET",
    "path": "/dictionaries/{dictionaryId}"
  },
  "updateDictionary": {
    "method": "PATCH",
    "path": "/dictionaries/{dictionaryId}"
  },
  "archiveDictionary": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/archive"
  },
  "enqueueDictionaryPastedTerms": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/batch-generations"
  },
  "enqueueDictionaryCardAuthoring": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/card-authoring-generations"
  },
  "deleteDictionaryCards": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/card-deletions"
  },
  "previewDictionaryCardDeletion": {
    "method": "GET",
    "path": "/dictionaries/{dictionaryId}/card-deletions/preview"
  },
  "listDictionaryCards": {
    "method": "GET",
    "path": "/dictionaries/{dictionaryId}/cards"
  },
  "createDictionaryCard": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/cards"
  },
  "reorderDictionaryCards": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/cards/reorder"
  },
  "readDictionaryCard": {
    "method": "GET",
    "path": "/dictionaries/{dictionaryId}/cards/{cardId}"
  },
  "updateDictionaryCard": {
    "method": "PATCH",
    "path": "/dictionaries/{dictionaryId}/cards/{cardId}"
  },
  "archiveDictionaryCard": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/cards/{cardId}/archive"
  },
  "enqueueDictionaryCardAuthoringUpdate": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/cards/{cardId}/card-authoring-generations"
  },
  "enqueueDictionaryCardGeneration": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/cards/{cardId}/generations"
  },
  "readLatestDictionaryCardGeneration": {
    "method": "GET",
    "path": "/dictionaries/{dictionaryId}/cards/{cardId}/generations/latest"
  },
  "restoreDictionaryCard": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/cards/{cardId}/restore"
  },
  "createDictionaryDocumentUpload": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/document-uploads"
  },
  "exportDictionary": {
    "method": "GET",
    "path": "/dictionaries/{dictionaryId}/export"
  },
  "restoreDictionary": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/restore"
  },
  "rotateDictionaryShareKey": {
    "method": "POST",
    "path": "/dictionaries/{dictionaryId}/share-key/rotate"
  },
  "deleteDictionaries": {
    "method": "POST",
    "path": "/dictionary-deletions"
  },
  "previewDictionaryDeletion": {
    "method": "GET",
    "path": "/dictionary-deletions/preview"
  },
  "completeDictionaryDocumentUpload": {
    "method": "POST",
    "path": "/dictionary-document-uploads/{uploadId}/complete"
  },
  "readDictionaryGenerationCapabilities": {
    "method": "GET",
    "path": "/dictionary-generation-capabilities"
  },
  "readDictionaryGenerationJob": {
    "method": "GET",
    "path": "/dictionary-generation-jobs/{jobId}"
  },
  "acceptDictionaryGenerationJob": {
    "method": "POST",
    "path": "/dictionary-generation-jobs/{jobId}/accept"
  },
  "cancelDictionaryGenerationJob": {
    "method": "POST",
    "path": "/dictionary-generation-jobs/{jobId}/cancel"
  },
  "discardDictionaryGenerationJob": {
    "method": "POST",
    "path": "/dictionary-generation-jobs/{jobId}/discard"
  },
  "regenerateDictionaryGenerationJob": {
    "method": "POST",
    "path": "/dictionary-generation-jobs/{jobId}/regenerate"
  },
  "regenerateDictionaryCardAuthoring": {
    "method": "POST",
    "path": "/dictionary-generation-jobs/{jobId}/regenerate-card-authoring"
  },
  "retryDictionaryDocumentTerms": {
    "method": "POST",
    "path": "/dictionary-generation-jobs/{jobId}/retry-document-terms"
  },
  "retryDictionaryImportPairs": {
    "method": "POST",
    "path": "/dictionary-generation-jobs/{jobId}/retry-import-pairs"
  },
  "retryDictionaryPastedTerms": {
    "method": "POST",
    "path": "/dictionary-generation-jobs/{jobId}/retry-pasted-terms"
  },
  "importDictionary": {
    "method": "POST",
    "path": "/dictionary-imports"
  },
  "previewDictionaryImport": {
    "method": "POST",
    "path": "/dictionary-imports/preview"
  },
  "listKnowledgeNotes": {
    "method": "GET",
    "path": "/knowledge"
  },
  "createKnowledgeNote": {
    "method": "POST",
    "path": "/knowledge"
  },
  "createKnowledgeDraft": {
    "method": "POST",
    "path": "/knowledge/drafts"
  },
  "copyTextFromLibrary": {
    "method": "POST",
    "path": "/knowledge/library/text/copy"
  },
  "previewTextLibraryCopy": {
    "method": "POST",
    "path": "/knowledge/library/text/preview"
  },
  "copyVocabularyFromLibrary": {
    "method": "POST",
    "path": "/knowledge/library/vocabulary/copy"
  },
  "previewVocabularyLibraryCopy": {
    "method": "POST",
    "path": "/knowledge/library/vocabulary/preview"
  },
  "copyKnowledgeBlocks": {
    "method": "POST",
    "path": "/knowledge/notes/{noteId}/blocks/copy"
  },
  "uploadKnowledgeMedia": {
    "method": "POST",
    "path": "/knowledge/notes/{noteId}/media"
  },
  "saveKnowledgeMediaFromSpeech": {
    "method": "POST",
    "path": "/knowledge/notes/{noteId}/media/from-speech"
  },
  "getKnowledgeMedia": {
    "method": "GET",
    "path": "/knowledge/notes/{noteId}/media/{assetId}"
  },
  "getSharedKnowledgeNote": {
    "method": "GET",
    "path": "/knowledge/shared/{locator}"
  },
  "copySharedKnowledgeNote": {
    "method": "POST",
    "path": "/knowledge/shared/{locator}/copy"
  },
  "listWorkbooks": {
    "method": "GET",
    "path": "/knowledge/workbooks"
  },
  "createWorkbook": {
    "method": "POST",
    "path": "/knowledge/workbooks"
  },
  "getSharedWorkbook": {
    "method": "GET",
    "path": "/knowledge/workbooks/shared/{locator}"
  },
  "copySharedWorkbook": {
    "method": "POST",
    "path": "/knowledge/workbooks/shared/{locator}/copy"
  },
  "getWorkbook": {
    "method": "GET",
    "path": "/knowledge/workbooks/{workbookId}"
  },
  "updateWorkbook": {
    "method": "PATCH",
    "path": "/knowledge/workbooks/{workbookId}"
  },
  "deleteWorkbook": {
    "method": "DELETE",
    "path": "/knowledge/workbooks/{workbookId}"
  },
  "copyWorkbook": {
    "method": "POST",
    "path": "/knowledge/workbooks/{workbookId}/copy"
  },
  "replaceWorkbookNotes": {
    "method": "PUT",
    "path": "/knowledge/workbooks/{workbookId}/notes"
  },
  "getWorkbookProgress": {
    "method": "GET",
    "path": "/knowledge/workbooks/{workbookId}/progress"
  },
  "issueWorkbookShare": {
    "method": "POST",
    "path": "/knowledge/workbooks/{workbookId}/share"
  },
  "revokeWorkbookShare": {
    "method": "DELETE",
    "path": "/knowledge/workbooks/{workbookId}/share"
  },
  "listKnowledgeWorkspaces": {
    "method": "GET",
    "path": "/knowledge/workspaces"
  },
  "getKnowledgeNote": {
    "method": "GET",
    "path": "/knowledge/{noteId}"
  },
  "updateKnowledgeNote": {
    "method": "PATCH",
    "path": "/knowledge/{noteId}"
  },
  "deleteKnowledgeNote": {
    "method": "DELETE",
    "path": "/knowledge/{noteId}"
  },
  "enqueueKnowledgeBlockFieldAction": {
    "method": "POST",
    "path": "/knowledge/{noteId}/block-field-actions"
  },
  "getKnowledgeBlockFieldJob": {
    "method": "GET",
    "path": "/knowledge/{noteId}/block-field-actions/{jobId}"
  },
  "cancelKnowledgeBlockFieldJob": {
    "method": "POST",
    "path": "/knowledge/{noteId}/block-field-actions/{jobId}/cancel"
  },
  "listPrivateKnowledgeTranslations": {
    "method": "GET",
    "path": "/knowledge/{noteId}/blocks/{blockId}/private-translations"
  },
  "enqueuePrivateKnowledgeTranslation": {
    "method": "POST",
    "path": "/knowledge/{noteId}/blocks/{blockId}/private-translations"
  },
  "getPrivateKnowledgeTranslationJob": {
    "method": "GET",
    "path": "/knowledge/{noteId}/blocks/{blockId}/private-translations/jobs/{jobId}"
  },
  "cancelPrivateKnowledgeTranslationJob": {
    "method": "POST",
    "path": "/knowledge/{noteId}/blocks/{blockId}/private-translations/jobs/{jobId}/cancel"
  },
  "getKnowledgeLearning": {
    "method": "GET",
    "path": "/knowledge/{noteId}/learning"
  },
  "submitKnowledgeLearningAttempt": {
    "method": "POST",
    "path": "/knowledge/{noteId}/learning/attempts"
  },
  "completeKnowledgeLearning": {
    "method": "POST",
    "path": "/knowledge/{noteId}/learning/completion"
  },
  "enqueueKnowledgeExerciseEvaluation": {
    "method": "POST",
    "path": "/knowledge/{noteId}/learning/evaluations"
  },
  "getKnowledgeExerciseEvaluation": {
    "method": "GET",
    "path": "/knowledge/{noteId}/learning/evaluations/{jobId}"
  },
  "cancelKnowledgeExerciseEvaluation": {
    "method": "POST",
    "path": "/knowledge/{noteId}/learning/evaluations/{jobId}/cancel"
  },
  "recordKnowledgeLearningEvent": {
    "method": "POST",
    "path": "/knowledge/{noteId}/learning/events"
  },
  "resetKnowledgeLearning": {
    "method": "POST",
    "path": "/knowledge/{noteId}/learning/reset"
  },
  "resolveKnowledgeWorkingEdition": {
    "method": "POST",
    "path": "/knowledge/{noteId}/resolve-working"
  },
  "restoreKnowledgeRevision": {
    "method": "POST",
    "path": "/knowledge/{noteId}/restore"
  },
  "listKnowledgeRevisions": {
    "method": "GET",
    "path": "/knowledge/{noteId}/revisions"
  },
  "saveKnowledgeNote": {
    "method": "POST",
    "path": "/knowledge/{noteId}/save"
  },
  "saveKnowledgeNoteCopy": {
    "method": "POST",
    "path": "/knowledge/{noteId}/save-copy"
  },
  "getKnowledgeShare": {
    "method": "GET",
    "path": "/knowledge/{noteId}/share"
  },
  "issueKnowledgeShare": {
    "method": "POST",
    "path": "/knowledge/{noteId}/share"
  },
  "revokeKnowledgeShare": {
    "method": "DELETE",
    "path": "/knowledge/{noteId}/share"
  },
  "enqueueKnowledgeTranscription": {
    "method": "POST",
    "path": "/knowledge/{noteId}/transcriptions"
  },
  "getKnowledgeTranscription": {
    "method": "GET",
    "path": "/knowledge/{noteId}/transcriptions/{operationId}"
  },
  "cancelKnowledgeTranscription": {
    "method": "POST",
    "path": "/knowledge/{noteId}/transcriptions/{operationId}/cancel"
  },
  "submitKnowledgeFlashcardAttempt": {
    "method": "POST",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/learning/attempts"
  },
  "undoKnowledgeFlashcardAttempt": {
    "method": "POST",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/learning/attempts/{attemptId}/undo"
  },
  "getKnowledgeFlashcardCapabilities": {
    "method": "GET",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/learning/capabilities"
  },
  "listKnowledgeLearningEntries": {
    "method": "GET",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/learning/entries"
  },
  "getKnowledgeFlashcardItems": {
    "method": "POST",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/learning/items"
  },
  "getKnowledgeFlashcardPreferences": {
    "method": "GET",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/learning/preferences"
  },
  "saveKnowledgeFlashcardPreferences": {
    "method": "PUT",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/learning/preferences"
  },
  "prepareKnowledgeFlashcards": {
    "method": "POST",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/learning/prepare"
  },
  "getKnowledgeFlashcardProgress": {
    "method": "GET",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/learning/progress"
  },
  "listKnowledgeSentenceAttempts": {
    "method": "GET",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/attempts"
  },
  "getKnowledgeSentenceCapabilities": {
    "method": "GET",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/capabilities"
  },
  "checkKnowledgeSentenceExercise": {
    "method": "POST",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/exercises/{exerciseId}/checks"
  },
  "getKnowledgeSentenceReferenceAnswer": {
    "method": "POST",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/exercises/{exerciseId}/reference-answer"
  },
  "getKnowledgeSentenceJob": {
    "method": "GET",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/jobs/{jobId}"
  },
  "cancelKnowledgeSentenceJob": {
    "method": "POST",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/jobs/{jobId}/cancel"
  },
  "getKnowledgeNextSentenceExercise": {
    "method": "POST",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/next"
  },
  "prepareKnowledgeSentencePractice": {
    "method": "POST",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/prepare"
  },
  "getKnowledgeSentenceProgress": {
    "method": "GET",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/progress"
  },
  "listKnowledgeSentenceReviews": {
    "method": "GET",
    "path": "/knowledge/{noteId}/vocabulary/{blockId}/sentences/reviews"
  },
  "updateKnowledgeWorkingEdition": {
    "method": "PATCH",
    "path": "/knowledge/{noteId}/working"
  },
  "getKnowledgeWorkspace": {
    "method": "GET",
    "path": "/knowledge/{noteId}/workspace"
  },
  "listLanguages": {
    "method": "GET",
    "path": "/languages"
  },
  "readLearnerPortrait": {
    "method": "GET",
    "path": "/learner-portrait"
  },
  "deleteLearnerPortrait": {
    "method": "DELETE",
    "path": "/learner-portrait"
  },
  "approvePortrait": {
    "method": "POST",
    "path": "/learner-portrait/approve"
  },
  "savePortraitDraft": {
    "method": "PATCH",
    "path": "/learner-portrait/draft"
  },
  "startPortraitInterview": {
    "method": "POST",
    "path": "/learner-portrait/interview"
  },
  "discardPortraitInterview": {
    "method": "POST",
    "path": "/learner-portrait/interview/discard"
  },
  "setPortraitInterviewLocale": {
    "method": "PATCH",
    "path": "/learner-portrait/interview/locale"
  },
  "submitPortraitInterview": {
    "method": "POST",
    "path": "/learner-portrait/interview/responses"
  },
  "readPortraitInterviewOperation": {
    "method": "GET",
    "path": "/learner-portrait/interview/responses/{operationId}"
  },
  "stopPortraitInterviewOperation": {
    "method": "POST",
    "path": "/learner-portrait/interview/responses/{operationId}/stop"
  },
  "readPortraitInterviewStatus": {
    "method": "GET",
    "path": "/learner-portrait/interview/status"
  },
  "setPortraitUse": {
    "method": "PATCH",
    "path": "/learner-portrait/use"
  },
  "getLearningCapabilities": {
    "method": "GET",
    "path": "/learning/capabilities"
  },
  "listOwnerLearningEntries": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/entries"
  },
  "submitOwnerFlashcardAttempt": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/flashcards/attempts"
  },
  "undoOwnerFlashcardAttempt": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/flashcards/attempts/{attemptId}/undo"
  },
  "getOwnerFlashcardItems": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/flashcards/items"
  },
  "getOwnerFlashcardPreferences": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/flashcards/preferences"
  },
  "saveOwnerFlashcardPreferences": {
    "method": "PUT",
    "path": "/learning/dictionaries/{dictionaryId}/flashcards/preferences"
  },
  "prepareOwnerFlashcards": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/flashcards/prepare"
  },
  "getOwnerFlashcardProgress": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/flashcards/progress"
  },
  "listOwnerSentenceAttempts": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/attempts"
  },
  "checkOwnerSentenceExercise": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/exercises/{exerciseId}/checks"
  },
  "getOwnerSentenceReferenceAnswer": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/exercises/{exerciseId}/reference-answer"
  },
  "getOwnerSentenceJob": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/jobs/{jobId}"
  },
  "cancelOwnerSentenceJob": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/jobs/{jobId}/cancel"
  },
  "listOwnerSentences": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/library"
  },
  "mutateOwnerSentences": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/library/mutations"
  },
  "createOwnerSentenceSnapshot": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/library/snapshots"
  },
  "getOwnerSentence": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/library/{exerciseId}"
  },
  "getOwnerNextSentenceExercise": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/next"
  },
  "createOwnerSentencePreparation": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/preparations"
  },
  "getOwnerSentencePreparation": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/preparations/{preparationId}"
  },
  "listOwnerSentencePreparationBatches": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/preparations/{preparationId}/batches"
  },
  "commandOwnerSentencePreparation": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/preparations/{preparationId}/commands"
  },
  "prepareOwnerSentencePractice": {
    "method": "POST",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/prepare"
  },
  "getOwnerPreparedSentenceBatch": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/prepared-batches/{batchId}"
  },
  "getOwnerSentenceProgress": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/progress"
  },
  "listOwnerSentenceReviews": {
    "method": "GET",
    "path": "/learning/dictionaries/{dictionaryId}/sentences/reviews"
  },
  "getSentencePracticeCapabilities": {
    "method": "GET",
    "path": "/learning/sentences/capabilities"
  },
  "listSharedLearningEntries": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/entries"
  },
  "submitSharedFlashcardAttempt": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/flashcards/attempts"
  },
  "undoSharedFlashcardAttempt": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/flashcards/attempts/{attemptId}/undo"
  },
  "getSharedFlashcardItems": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/flashcards/items"
  },
  "getSharedFlashcardPreferences": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/flashcards/preferences"
  },
  "saveSharedFlashcardPreferences": {
    "method": "PUT",
    "path": "/learning/shared-dictionaries/{shareId}/flashcards/preferences"
  },
  "prepareSharedFlashcards": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/flashcards/prepare"
  },
  "getSharedFlashcardProgress": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/flashcards/progress"
  },
  "listSharedSentenceAttempts": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/attempts"
  },
  "checkSharedSentenceExercise": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/exercises/{exerciseId}/checks"
  },
  "getSharedSentenceReferenceAnswer": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/exercises/{exerciseId}/reference-answer"
  },
  "getSharedSentenceJob": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/jobs/{jobId}"
  },
  "cancelSharedSentenceJob": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/jobs/{jobId}/cancel"
  },
  "listSharedSentences": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/library"
  },
  "mutateSharedSentences": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/library/mutations"
  },
  "createSharedSentenceSnapshot": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/library/snapshots"
  },
  "getSharedSentence": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/library/{exerciseId}"
  },
  "getSharedNextSentenceExercise": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/next"
  },
  "createSharedSentencePreparation": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/preparations"
  },
  "getSharedSentencePreparation": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/preparations/{preparationId}"
  },
  "listSharedSentencePreparationBatches": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/preparations/{preparationId}/batches"
  },
  "commandSharedSentencePreparation": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/preparations/{preparationId}/commands"
  },
  "prepareSharedSentencePractice": {
    "method": "POST",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/prepare"
  },
  "getSharedPreparedSentenceBatch": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/prepared-batches/{batchId}"
  },
  "getSharedSentenceProgress": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/progress"
  },
  "listSharedSentenceReviews": {
    "method": "GET",
    "path": "/learning/shared-dictionaries/{shareId}/sentences/reviews"
  },
  "getRecentNavigationResources": {
    "method": "GET",
    "path": "/navigation/recent"
  },
  "getNavigationResources": {
    "method": "GET",
    "path": "/navigation/resources"
  },
  "markNavigationResourceOpened": {
    "method": "POST",
    "path": "/navigation/resources/{kind}/{id}/opened"
  },
  "setNavigationResourcePin": {
    "method": "PUT",
    "path": "/navigation/resources/{kind}/{id}/pin"
  },
  "readSharedTextFolder": {
    "method": "GET",
    "path": "/shared-text-folders/{shareId}"
  },
  "copySharedTextFolder": {
    "method": "POST",
    "path": "/shared-text-folders/{shareId}/copy"
  },
  "copySharedFolderText": {
    "method": "POST",
    "path": "/shared-text-folders/{shareId}/texts/{textId}/copy"
  },
  "readSharedText": {
    "method": "GET",
    "path": "/shared-texts/{shareId}"
  },
  "copySharedText": {
    "method": "POST",
    "path": "/shared-texts/{shareId}/copy"
  },
  "readSharedDictionary": {
    "method": "GET",
    "path": "/shared/dictionaries/{shareId}"
  },
  "forkSharedDictionary": {
    "method": "POST",
    "path": "/shared/dictionaries/{shareId}/fork"
  },
  "getSpeechAvailability": {
    "method": "POST",
    "path": "/speech/availability"
  },
  "confirmSpeechPlayback": {
    "method": "POST",
    "path": "/speech/confirm"
  },
  "getSpeechPlaybackContent": {
    "method": "GET",
    "path": "/speech/playbacks/{id}/content"
  },
  "prepareSpeechPlayback": {
    "method": "POST",
    "path": "/speech/prepare"
  },
  "getSpeechRequest": {
    "method": "GET",
    "path": "/speech/requests/{id}"
  },
  "getTextAiModels": {
    "method": "GET",
    "path": "/text-ai/models"
  },
  "listTextFolders": {
    "method": "GET",
    "path": "/text-folders"
  },
  "createTextFolder": {
    "method": "POST",
    "path": "/text-folders"
  },
  "updateTextFolder": {
    "method": "PATCH",
    "path": "/text-folders/{folderId}"
  },
  "archiveTextFolder": {
    "method": "POST",
    "path": "/text-folders/{folderId}/archive"
  },
  "restoreTextFolder": {
    "method": "POST",
    "path": "/text-folders/{folderId}/restore"
  },
  "listTextFolderTexts": {
    "method": "GET",
    "path": "/text-folders/{folderId}/texts"
  },
  "issueTextFolderShare": {
    "method": "POST",
    "path": "/text-folders/{id}/share"
  },
  "revokeTextFolderShare": {
    "method": "DELETE",
    "path": "/text-folders/{id}/share"
  },
  "listIndependentTexts": {
    "method": "GET",
    "path": "/texts"
  },
  "createText": {
    "method": "POST",
    "path": "/texts"
  },
  "enqueueTextLanguageDetection": {
    "method": "POST",
    "path": "/texts/ai/detection"
  },
  "getTextAiJob": {
    "method": "GET",
    "path": "/texts/ai/jobs/{jobId}"
  },
  "cancelTextAiJob": {
    "method": "POST",
    "path": "/texts/ai/jobs/{jobId}/cancel"
  },
  "enqueueTextTranslation": {
    "method": "POST",
    "path": "/texts/ai/translation"
  },
  "issueTextShare": {
    "method": "POST",
    "path": "/texts/{id}/share"
  },
  "revokeTextShare": {
    "method": "DELETE",
    "path": "/texts/{id}/share"
  },
  "getText": {
    "method": "GET",
    "path": "/texts/{textId}"
  },
  "saveText": {
    "method": "PUT",
    "path": "/texts/{textId}"
  },
  "archiveText": {
    "method": "POST",
    "path": "/texts/{textId}/archive"
  },
  "moveText": {
    "method": "PATCH",
    "path": "/texts/{textId}/folder"
  },
  "getPendingTextAiJob": {
    "method": "GET",
    "path": "/texts/{textId}/pending-job"
  },
  "restoreText": {
    "method": "POST",
    "path": "/texts/{textId}/restore"
  },
  "getCurrentUser": {
    "method": "GET",
    "path": "/users/me"
  },
  "getLearnerCreditBalance": {
    "method": "GET",
    "path": "/users/me/ai-credits"
  },
  "getTextAiPreference": {
    "method": "GET",
    "path": "/users/me/ai-model-preference"
  },
  "updateTextAiPreference": {
    "method": "PUT",
    "path": "/users/me/ai-model-preference"
  },
  "scheduleAccountDeletion": {
    "method": "POST",
    "path": "/users/me/deletion"
  },
  "updateUserHandle": {
    "method": "PATCH",
    "path": "/users/me/handle"
  }
} as const;
