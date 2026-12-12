import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Knowledge;

model PrepareKnowledgeSentencePracticeRequestScope1 {
    ...Record<never>;
    type: "all";
}

model PrepareKnowledgeSentencePracticeRequestScope2 {
    ...Record<never>;
    type: "manual";
    @minItems(1)
    @maxItems(100)
    entryIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
}

@oneOf
union PrepareKnowledgeSentencePracticeRequestScope {
    PrepareKnowledgeSentencePracticeRequestScope1,
    PrepareKnowledgeSentencePracticeRequestScope2,
}

model PrepareKnowledgeSentencePracticeRequest {
    ...Record<never>;
    direction: "source-to-target" | "target-to-source";
    mode: "saved-first" | "new-only" | "review-only";
    scope: PrepareKnowledgeSentencePracticeRequestScope;
    explanationLanguage?: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    preparedBatchId?: Identifier;
    confirmedQuoteId?: Identifier;
    @minItems(1)
    @maxItems(100)
    replayExerciseIds?: ReplaceWorkbookNotesRequestNoteIdsEntry[];
}

model PrepareKnowledgeSentencePracticeResponse {
    ...Record<never>;
    direction: "source-to-target" | "target-to-source";
    @minValue(0) @maxValue(9007199254740991) eligibleCount: integer;
    explanationLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    mode: "saved-first" | "new-only" | "review-only";
    @minValue(0) @maxValue(9007199254740991) remainingCount: integer;
    @minValue(0) @maxValue(9007199254740991) savedReviewCount: integer;
    @minValue(0) @maxValue(9007199254740991) savedUncheckedCount: integer;
    @minValue(0) @maxValue(9007199254740991) skippedCount: integer;
    sourceLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    @minValue(0) @maxValue(9007199254740991) usedCount: integer;
}

union PrepareKnowledgeSentencePracticeErrorResponseErrorCode {
    "authentication_required",
    "dictionary_not_found",
    "source_not_found",
    "shared_dictionary_not_found",
    "entry_not_found",
    "invalid_request",
    "version_conflict",
    "idempotency_conflict",
    "learning_version_conflict",
    "undo_conflict",
    "rate_limited",
    "service_unavailable",
    "internal_error",
    "action_confirmation_required",
    "model_unavailable",
    "capacity_unavailable",
    "ai_credits_exhausted",
    "feature_disabled",
    "stale_content",
    "job_not_found",
}

model PrepareKnowledgeSentencePracticeErrorResponseErrorDetails {
    ...Record<never>;
    quote: EnqueueKnowledgeBlockFieldActionErrorResponseErrorDetailsQuote;
}

model PrepareKnowledgeSentencePracticeErrorResponseError {
    ...Record<never>;
    code: PrepareKnowledgeSentencePracticeErrorResponseErrorCode;
    @minLength(1) @maxLength(128) correlationId: string;
    details?: PrepareKnowledgeSentencePracticeErrorResponseErrorDetails;
    @minLength(1) @maxLength(300) message: string;
    @minValueExclusive(0) @maxValue(86400) retryAfterSeconds?: integer;
}

model PrepareKnowledgeSentencePracticeErrorResponse {
    ...Record<never>;
    error: PrepareKnowledgeSentencePracticeErrorResponseError;
}

model GetKnowledgeNextSentenceExerciseRequest {
    ...Record<never>;
    direction: "source-to-target" | "target-to-source";
    mode: "saved-first" | "new-only" | "review-only";
    scope: PrepareKnowledgeSentencePracticeRequestScope;
    explanationLanguage?: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    preparedBatchId?: Identifier;
    confirmedQuoteId?: Identifier;
    operationId: Identifier;
    sessionId: Identifier;
    @minItems(0)
    @maxItems(100)
    visitedExerciseIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
    replayExerciseId?: Identifier;
}

union GetKnowledgeNextSentenceExerciseResponse1ExerciseGenerationPolicyVersion {
    1,
    2,
}

model GetKnowledgeNextSentenceExerciseResponse1ExerciseHintsEntry {
    ...Record<never>;
    @maxLength(40) @pattern("^hint-[0-9]+$") id: string;
    kind?: "dictionary" | "contextual";
    text: string;
}

model GetKnowledgeNextSentenceExerciseResponse1ExerciseKnowledgeSource {
    ...Record<never>;
    blockId: Identifier;
    noteId: Identifier;
}

model GetKnowledgeNextSentenceExerciseResponse1ExerciseSegmentsEntryTarget {
    ...Record<never>;
    entryId: Identifier;
    @maxLength(40) @pattern("^hint-[0-9]+$") hintId: string;
    @maxLength(40) @pattern("^occurrence-[0-9]+$") occurrenceId: string;
}

model GetKnowledgeNextSentenceExerciseResponse1ExerciseSegmentsEntry {
    ...Record<never>;
    @maxLength(40) @pattern("^hint-[0-9]+$") contextualHintId?: string;
    @minValue(0) @maxValue(8000) end: integer;
    @maxLength(40) @pattern("^segment-[0-9]+$") id: string;
    @minValue(0) @maxValue(8000) start: integer;
    target:
        | GetKnowledgeNextSentenceExerciseResponse1ExerciseSegmentsEntryTarget
        | null;
    text: string;
}

model GetKnowledgeNextSentenceExerciseResponse1Exercise {
    ...Record<never>;
    @format("date-time") createdAt: string;
    dictionaryId: ReplaceWorkbookNotesRequestNoteIdsEntry | null;
    direction: "source-to-target" | "target-to-source";
    generationPolicyVersion: GetKnowledgeNextSentenceExerciseResponse1ExerciseGenerationPolicyVersion;
    @minItems(1)
    @maxItems(43)
    hints: GetKnowledgeNextSentenceExerciseResponse1ExerciseHintsEntry[];
    id: Identifier;
    knowledgeSource?: GetKnowledgeNextSentenceExerciseResponse1ExerciseKnowledgeSource;
    @minItems(1)
    @maxItems(256)
    segments: GetKnowledgeNextSentenceExerciseResponse1ExerciseSegmentsEntry[];
    sourceLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    sourceText: string;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
}

model GetKnowledgeNextSentenceExerciseResponse1 {
    ...Record<never>;
    exercise: GetKnowledgeNextSentenceExerciseResponse1Exercise;
    kind: "exercise";
}

union GetKnowledgeNextSentenceExerciseResponse2JobFailureCode {
    "invalid_model_output",
    "provider_unavailable",
    "provider_timeout",
    "provider_rate_limited",
    "ai_credits_exhausted",
    "model_unavailable",
    "capacity_unavailable",
    "stale_content",
    "access_revoked",
}

model GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptFeedbackIssuesEntrySpan {
    ...Record<never>;
    @minValue(0) @maxValue(8000) end: integer;
    quote: string;
    @minValue(0) @maxValue(8000) start: integer;
}

model GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptFeedbackIssuesEntry {
    ...Record<never>;
    correction: string | null;
    explanation: string;
    @maxLength(40) @pattern("^issue-[0-9]+$") id: string;
    kind: "meaning" | "grammar" | "target";
    severity: "minor" | "substantive";
    span:
        | GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptFeedbackIssuesEntrySpan
        | null;
}

model GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptFeedbackTargetsEntry {
    ...Record<never>;
    entryId: Identifier;
    explanation: string;
    status: "used" | "missing";
}

model GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptFeedback {
    ...Record<never>;
    explanation: string;
    grammar: "correct" | "minor-errors" | "substantive-errors";
    improvedTranslation: string;
    @maxItems(50)
    issues: GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptFeedbackIssuesEntry[];
    meaning: "correct" | "partial" | "incorrect";
    @minValue(0) @maxValue(100) percentage: integer;
    rating: "perfect" | "good" | "not-bad" | "practise-again-later";
    @minItems(1)
    @maxItems(3)
    targets: GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptFeedbackTargetsEntry[];
}

@maxLength(40)
@pattern("^hint-[0-9]+$")
scalar GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptRevealedHintIdsEntry
    extends string;

model GetKnowledgeNextSentenceExerciseResponse2JobResult2Attempt {
    ...Record<never>;
    answer: string;
    assisted: boolean;
    contentState: "current" | "outdated";
    @format("date-time") createdAt: string;
    exercise: GetKnowledgeNextSentenceExerciseResponse1Exercise;
    explanationLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    feedback: GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptFeedback;
    id: Identifier;
    referenceRevealed: boolean;
    @maxItems(43)
    revealedHintIds: GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptRevealedHintIdsEntry[];
    sessionId: Identifier;
}

model GetKnowledgeNextSentenceExerciseResponse2JobResult2 {
    ...Record<never>;
    attempt: GetKnowledgeNextSentenceExerciseResponse2JobResult2Attempt;
    kind: "attempt";
}

@oneOf
union GetKnowledgeNextSentenceExerciseResponse2JobResult {
    GetKnowledgeNextSentenceExerciseResponse1,
    GetKnowledgeNextSentenceExerciseResponse2JobResult2,
    unknown | null,
}

model GetKnowledgeNextSentenceExerciseResponse2Job {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) attemptCount: integer;
    billing?: EnqueueKnowledgeBlockFieldActionResponseJobBilling;
    cancellationRequested: boolean;
    @format("date-time") createdAt: string;
    failureCode: GetKnowledgeNextSentenceExerciseResponse2JobFailureCode | null;
    id: Identifier;
    kind: "sentence-generation" | "sentence-check";
    result: GetKnowledgeNextSentenceExerciseResponse2JobResult;
    state: EnqueueKnowledgeBlockFieldActionResponseJobStatus;
    @format("date-time") updatedAt: string;
}

model GetKnowledgeNextSentenceExerciseResponse2 {
    ...Record<never>;
    job: GetKnowledgeNextSentenceExerciseResponse2Job;
    kind: "job";
}

model GetKnowledgeNextSentenceExerciseResponse3 {
    ...Record<never>;
    kind: "empty";
    reason: "no-eligible-entries" | "review-exhausted";
}

@oneOf
union GetKnowledgeNextSentenceExerciseResponse {
    GetKnowledgeNextSentenceExerciseResponse1,
    GetKnowledgeNextSentenceExerciseResponse2,
    GetKnowledgeNextSentenceExerciseResponse3,
}

model CheckKnowledgeSentenceExerciseRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    operationId: Identifier;
    sessionId: Identifier;
    answer: string;
    explanationLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    @maxItems(43)
    revealedHintIds: GetKnowledgeNextSentenceExerciseResponse2JobResult2AttemptRevealedHintIdsEntry[];
}

@minLength(1)
@maxLength(512)
@pattern("^[A-Za-z0-9_-]+$")
scalar ListKnowledgeSentenceAttemptsResponseNextCursor extends string;

model ListKnowledgeSentenceAttemptsResponse {
    ...Record<never>;
    @maxItems(25)
    attempts: GetKnowledgeNextSentenceExerciseResponse2JobResult2Attempt[];
    nextCursor: ListKnowledgeSentenceAttemptsResponseNextCursor | null;
}

model GetKnowledgeSentenceProgressResponseRatings {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) good: integer;
    @minValue(0) @maxValue(9007199254740991) notBad: integer;
    @minValue(0) @maxValue(9007199254740991) perfect: integer;
    @minValue(0) @maxValue(9007199254740991) practiseAgainLater: integer;
}

model GetKnowledgeSentenceProgressResponse {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) assistedCheckCount: integer;
    @minValue(0) @maxValue(9007199254740991) completedCheckCount: integer;
    direction: "source-to-target" | "target-to-source";
    @minValue(0) @maxValue(9007199254740991) eligibleCount: integer;
    @minValue(0) @maxValue(9007199254740991) manualReviewCount: integer;
    ratings: GetKnowledgeSentenceProgressResponseRatings;
    @minValue(0) @maxValue(9007199254740991) remainingCount: integer;
    @minValue(0) @maxValue(9007199254740991) usedCount: integer;
}

model GetKnowledgeSentenceReferenceAnswerRequest {
    ...Record<never>;
    operationId: Identifier;
    sessionId: Identifier;
}

model GetKnowledgeSentenceReferenceAnswerResponseReview {
    ...Record<never>;
    contentState: "current" | "outdated";
    @format("date-time") createdAt: string;
    exercise: GetKnowledgeNextSentenceExerciseResponse1Exercise;
    id: Identifier;
    referenceTranslation: string;
    sessionId: Identifier;
}

model GetKnowledgeSentenceReferenceAnswerResponse {
    ...Record<never>;
    review: GetKnowledgeSentenceReferenceAnswerResponseReview;
}

model ListKnowledgeSentenceReviewsResponse {
    ...Record<never>;
    nextCursor: ListKnowledgeSentenceAttemptsResponseNextCursor | null;
    @maxItems(25) reviews: GetKnowledgeSentenceReferenceAnswerResponseReview[];
}

model ListKnowledgeLearningEntriesResponseEntriesEntry {
    ...Record<never>;
    entryId: Identifier;
    @minLength(1) @maxLength(400) source: string;
    @minLength(1) @maxLength(400) translation: string;
}

model ListKnowledgeLearningEntriesResponse {
    ...Record<never>;
    @maxItems(25) entries: ListKnowledgeLearningEntriesResponseEntriesEntry[];
    nextCursor: ListKnowledgeSentenceAttemptsResponseNextCursor | null;
}

union ListKnowledgeLearningEntriesErrorResponseErrorCode {
    "authentication_required",
    "dictionary_not_found",
    "source_not_found",
    "shared_dictionary_not_found",
    "entry_not_found",
    "invalid_request",
    "version_conflict",
    "idempotency_conflict",
    "learning_version_conflict",
    "undo_conflict",
    "rate_limited",
    "service_unavailable",
    "internal_error",
}

model ListKnowledgeLearningEntriesErrorResponseError {
    ...Record<never>;
    code: ListKnowledgeLearningEntriesErrorResponseErrorCode;
    @minLength(1) @maxLength(128) correlationId: string;
    @minLength(1) @maxLength(300) message: string;
    @minValueExclusive(0) @maxValue(86400) retryAfterSeconds?: integer;
}

model ListKnowledgeLearningEntriesErrorResponse {
    ...Record<never>;
    error: ListKnowledgeLearningEntriesErrorResponseError;
}

union GetKnowledgeFlashcardPreferencesResponseConfigurationBackEntry {
    "source",
    "translation",
    "transcription",
    "definition",
    "sourceExample",
    "targetExample",
}

model GetKnowledgeFlashcardPreferencesResponseConfiguration {
    ...Record<never>;
    @minItems(1)
    @maxItems(6)
    back: GetKnowledgeFlashcardPreferencesResponseConfigurationBackEntry[];
    @minItems(1)
    @maxItems(6)
    front: GetKnowledgeFlashcardPreferencesResponseConfigurationBackEntry[];
}

model GetKnowledgeFlashcardPreferencesResponse {
    ...Record<never>;
    configuration: GetKnowledgeFlashcardPreferencesResponseConfiguration;
    shuffle: boolean;
    @minValue(0) version: integer;
}

model SaveKnowledgeFlashcardPreferencesRequest {
    ...Record<never>;
    configuration: GetKnowledgeFlashcardPreferencesResponseConfiguration;
    shuffle: boolean;
    @minValue(0) expectedVersion: integer;
}

model PrepareKnowledgeFlashcardsRequestScope2 {
    ...Record<never>;
    type: "manual";
    @minItems(1)
    @maxItems(10000)
    entryIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
}

@oneOf
union PrepareKnowledgeFlashcardsRequestScope {
    PrepareKnowledgeSentencePracticeRequestScope1,
    PrepareKnowledgeFlashcardsRequestScope2,
}

model PrepareKnowledgeFlashcardsRequest {
    ...Record<never>;
    configuration: GetKnowledgeFlashcardPreferencesResponseConfiguration;
    scope: PrepareKnowledgeFlashcardsRequestScope;
}

model PrepareKnowledgeFlashcardsResponse {
    ...Record<never>;
    @minValue(0) eligibleCount: integer;
    @maxItems(10000) entryIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
    @minValue(0) fallbackCount: integer;
    @minValue(0) skippedCount: integer;
}

model GetKnowledgeFlashcardItemsRequest {
    ...Record<never>;
    configuration: GetKnowledgeFlashcardPreferencesResponseConfiguration;
    @minItems(1)
    @maxItems(25)
    entryIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
}

model GetKnowledgeFlashcardItemsResponseItemsEntryBackEntry {
    ...Record<never>;
    direction: "ltr" | "rtl";
    fallback: boolean;
    field: GetKnowledgeFlashcardPreferencesResponseConfigurationBackEntry;
    language: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    @minItems(1)
    @maxItems(6)
    requestedFields: GetKnowledgeFlashcardPreferencesResponseConfigurationBackEntry[];
    @minLength(1) @maxLength(4000) text: string;
}

model GetKnowledgeFlashcardItemsResponseItemsEntry {
    ...Record<never>;
    @minItems(1)
    @maxItems(6)
    back: GetKnowledgeFlashcardItemsResponseItemsEntryBackEntry[];
    entryId: Identifier;
    @minItems(1)
    @maxItems(6)
    front: GetKnowledgeFlashcardItemsResponseItemsEntryBackEntry[];
    @minValueExclusive(0) learningVersion: integer;
}

model GetKnowledgeFlashcardItemsResponse {
    ...Record<never>;
    @maxItems(25) items: GetKnowledgeFlashcardItemsResponseItemsEntry[];
    @maxItems(25)
    unavailableEntryIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
}

model GetKnowledgeFlashcardProgressResponse {
    ...Record<never>;
    @minValue(0) again: integer;
    @minValue(0) known: integer;
    @minValue(0) total: integer;
    @minValue(0) unstudied: integer;
}

model SubmitKnowledgeFlashcardAttemptRequest {
    ...Record<never>;
    operationId: Identifier;
    sessionId: Identifier;
    entryId: Identifier;
    @minValueExclusive(0) expectedLearningVersion: integer;
    @minValueExclusive(0) @maxValue(10000) round: integer;
    rating: "known" | "again";
    configuration: GetKnowledgeFlashcardPreferencesResponseConfiguration;
}

model SubmitKnowledgeFlashcardAttemptResponse {
    ...Record<never>;
    attemptId: Identifier;
    entryId: Identifier;
    @minValueExclusive(0) learningVersion: integer;
    rating: "known" | "again";
}

model UndoKnowledgeFlashcardAttemptResponse {
    ...Record<never>;
    attemptId: Identifier;
    entryId: Identifier;
    @minValueExclusive(0) learningVersion: integer;
    rating: "known" | "again" | null;
}

model GetKnowledgeSentenceCapabilitiesResponse {
    ...Record<never>;
    sentencesEnabled: boolean;
}

model GetKnowledgeFlashcardCapabilitiesResponse {
    ...Record<never>;
    flashcardsEnabled: boolean;
}

@post
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/prepare")
op prepareKnowledgeSentencePractice(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: PrepareKnowledgeSentencePracticeRequest,
):
    | JsonResponse<200 | 202, PrepareKnowledgeSentencePracticeResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@post
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/next")
op getKnowledgeNextSentenceExercise(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: GetKnowledgeNextSentenceExerciseRequest,
):
    | JsonResponse<200 | 202, GetKnowledgeNextSentenceExerciseResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@get
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/jobs/{jobId}")
op getKnowledgeSentenceJob(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @path jobId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200 | 202, GetKnowledgeNextSentenceExerciseResponse2Job>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@post
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/jobs/{jobId}/cancel")
op cancelKnowledgeSentenceJob(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @path jobId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200 | 202, GetKnowledgeNextSentenceExerciseResponse2Job>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@post
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/exercises/{exerciseId}/checks")
op checkKnowledgeSentenceExercise(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @path exerciseId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: CheckKnowledgeSentenceExerciseRequest,
):
    | JsonResponse<200 | 202, GetKnowledgeNextSentenceExerciseResponse2Job>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@get
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/attempts")
op listKnowledgeSentenceAttempts(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @query direction?: "source-to-target" | "target-to-source",
    @query exerciseId?: Identifier,

    @query
    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    cursor?: string,

    @query
    @minValue(1)
    @maxValue(25)
    limit?: integer = 25,

    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200 | 202, ListKnowledgeSentenceAttemptsResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@get
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/progress")
op getKnowledgeSentenceProgress(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @query direction: "source-to-target" | "target-to-source",
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200 | 202, GetKnowledgeSentenceProgressResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@post
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/exercises/{exerciseId}/reference-answer")
op getKnowledgeSentenceReferenceAnswer(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @path exerciseId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: GetKnowledgeSentenceReferenceAnswerRequest,
):
    | JsonResponse<200 | 202, GetKnowledgeSentenceReferenceAnswerResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@get
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/reviews")
op listKnowledgeSentenceReviews(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @query direction?: "source-to-target" | "target-to-source",
    @query exerciseId?: Identifier,

    @query
    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    cursor?: string,

    @query
    @minValue(1)
    @maxValue(25)
    limit?: integer = 25,

    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200 | 202, ListKnowledgeSentenceReviewsResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@get
@route("/knowledge/{noteId}/vocabulary/{blockId}/learning/entries")
op listKnowledgeLearningEntries(
    @path noteId: Identifier,
    @path blockId: Identifier,

    @query
    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    cursor?: string,

    @query search?: string,

    @query
    @minValue(1)
    @maxValue(25)
    limit?: integer = 25,

    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200, ListKnowledgeLearningEntriesResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListKnowledgeLearningEntriesErrorResponse
      >;

@get
@route("/knowledge/{noteId}/vocabulary/{blockId}/learning/preferences")
op getKnowledgeFlashcardPreferences(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200, GetKnowledgeFlashcardPreferencesResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListKnowledgeLearningEntriesErrorResponse
      >;

@put
@route("/knowledge/{noteId}/vocabulary/{blockId}/learning/preferences")
op saveKnowledgeFlashcardPreferences(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: SaveKnowledgeFlashcardPreferencesRequest,
):
    | JsonResponse<200, GetKnowledgeFlashcardPreferencesResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListKnowledgeLearningEntriesErrorResponse
      >;

@post
@route("/knowledge/{noteId}/vocabulary/{blockId}/learning/prepare")
op prepareKnowledgeFlashcards(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: PrepareKnowledgeFlashcardsRequest,
):
    | JsonResponse<200, PrepareKnowledgeFlashcardsResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListKnowledgeLearningEntriesErrorResponse
      >;

@post
@route("/knowledge/{noteId}/vocabulary/{blockId}/learning/items")
op getKnowledgeFlashcardItems(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: GetKnowledgeFlashcardItemsRequest,
):
    | JsonResponse<200, GetKnowledgeFlashcardItemsResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListKnowledgeLearningEntriesErrorResponse
      >;

@get
@route("/knowledge/{noteId}/vocabulary/{blockId}/learning/progress")
op getKnowledgeFlashcardProgress(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200, GetKnowledgeFlashcardProgressResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListKnowledgeLearningEntriesErrorResponse
      >;

@post
@route("/knowledge/{noteId}/vocabulary/{blockId}/learning/attempts")
op submitKnowledgeFlashcardAttempt(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: SubmitKnowledgeFlashcardAttemptRequest,
):
    | JsonResponse<200, SubmitKnowledgeFlashcardAttemptResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListKnowledgeLearningEntriesErrorResponse
      >;

@post
@route("/knowledge/{noteId}/vocabulary/{blockId}/learning/attempts/{attemptId}/undo")
op undoKnowledgeFlashcardAttempt(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @path attemptId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: CreateKnowledgeDraftRequest,
):
    | JsonResponse<200, UndoKnowledgeFlashcardAttemptResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListKnowledgeLearningEntriesErrorResponse
      >;

@get
@route("/knowledge/{noteId}/vocabulary/{blockId}/sentences/capabilities")
op getKnowledgeSentenceCapabilities(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200 | 202, GetKnowledgeSentenceCapabilitiesResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          PrepareKnowledgeSentencePracticeErrorResponse
      >;

@get
@route("/knowledge/{noteId}/vocabulary/{blockId}/learning/capabilities")
op getKnowledgeFlashcardCapabilities(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
):
    | JsonResponse<200, GetKnowledgeFlashcardCapabilitiesResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListKnowledgeLearningEntriesErrorResponse
      >;
