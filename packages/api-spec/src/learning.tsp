import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Learning;

model GetLearningCapabilitiesResponse {
    ...Record<never>;
    flashcardsEnabled: boolean;
}

union LearningErrorCode {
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

model LearningError {
    ...Record<never>;
    code: LearningErrorCode;
    @minLength(1) @maxLength(128) correlationId: string;
    @minLength(1) @maxLength(300) message: string;
    @minValueExclusive(0) @maxValue(86400) retryAfterSeconds?: integer;
}

model LearningErrorResponse {
    ...Record<never>;
    error: LearningError;
}

model GetSentencePracticeCapabilitiesResponse {
    ...Record<never>;
    sentencesEnabled: boolean;
}

union SentencePracticeErrorCode {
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

model SentencePracticeErrorDetailsQuote {
    ...Record<never>;
    @minValue(1) @maxValue(10000) approximateOutputTokens: integer;
    @format("date-time") expiresAt: string;
    id: Identifier;
    maximumCredits: string;
}

model SentencePracticeErrorDetails {
    ...Record<never>;
    quote: SentencePracticeErrorDetailsQuote;
}

model SentencePracticeError {
    ...Record<never>;
    code: SentencePracticeErrorCode;
    @minLength(1) @maxLength(128) correlationId: string;
    details?: SentencePracticeErrorDetails;
    @minLength(1) @maxLength(300) message: string;
    @minValueExclusive(0) @maxValue(86400) retryAfterSeconds?: integer;
}

model SentencePracticeErrorResponse {
    ...Record<never>;
    error: SentencePracticeError;
}

@format("date-time")
scalar SentenceLibraryEntryGlobalArchivedAt extends string;

union SentenceLibraryEntrySourceLanguage {
    "ar",
    "de",
    "en",
    "es",
    "fr",
    "he",
    "hi",
    "it",
    "ja",
    "ko",
    "pl",
    "pt",
    "ru",
    "tr",
    "uk",
    "zh-Hans",
}

model SentenceLibraryEntry {
    ...Record<never>;
    contentState: "current" | "outdated";
    @format("date-time") createdAt: string;
    dictionaryId: Identifier;
    direction: "source-to-target" | "target-to-source";
    exerciseId: Identifier;
    globalArchivedAt: SentenceLibraryEntryGlobalArchivedAt | null;
    personalArchivedAt: SentenceLibraryEntryGlobalArchivedAt | null;
    sharing: "private" | "shared";
    sourceLanguage: SentenceLibraryEntrySourceLanguage;
    sourceText: string;
    targetLanguage: SentenceLibraryEntrySourceLanguage;
    @minValue(0) @maxValue(9007199254740991) version: integer;
}

@minLength(1)
@maxLength(512)
@pattern("^[A-Za-z0-9_-]+$")
scalar SentenceLibraryCursor extends string;

model ListOwnerSentencesResponse {
    ...Record<never>;
    @maxItems(100) items: SentenceLibraryEntry[];
    nextCursor: SentenceLibraryCursor | null;
}

@format("uuid")
scalar SentenceExerciseDictionaryId extends string;

union SentenceExerciseGenerationPolicyVersion {
    1,
    2,
}

model SentenceExerciseHintsEntry {
    ...Record<never>;
    @maxLength(40) @pattern("^hint-[0-9]+$") id: string;
    kind?: "dictionary" | "contextual";
    text: string;
}

model SentenceExerciseKnowledgeSource {
    ...Record<never>;
    blockId: Identifier;
    noteId: Identifier;
}

model SentenceExerciseSegmentsEntryTarget {
    ...Record<never>;
    entryId: Identifier;
    @maxLength(40) @pattern("^hint-[0-9]+$") hintId: string;
    @maxLength(40) @pattern("^occurrence-[0-9]+$") occurrenceId: string;
}

model SentenceExerciseSegmentsEntry {
    ...Record<never>;
    @maxLength(40) @pattern("^hint-[0-9]+$") contextualHintId?: string;
    @minValue(0) @maxValue(8000) end: integer;
    @maxLength(40) @pattern("^segment-[0-9]+$") id: string;
    @minValue(0) @maxValue(8000) start: integer;
    target: SentenceExerciseSegmentsEntryTarget | null;
    text: string;
}

model SentenceExercise {
    ...Record<never>;
    @format("date-time") createdAt: string;
    dictionaryId: SentenceExerciseDictionaryId | null;
    direction: "source-to-target" | "target-to-source";
    generationPolicyVersion: SentenceExerciseGenerationPolicyVersion;
    @minItems(1) @maxItems(43) hints: SentenceExerciseHintsEntry[];
    id: Identifier;
    knowledgeSource?: SentenceExerciseKnowledgeSource;
    @minItems(1) @maxItems(256) segments: SentenceExerciseSegmentsEntry[];
    sourceLanguage: SentenceLibraryEntrySourceLanguage;
    sourceText: string;
    targetLanguage: SentenceLibraryEntrySourceLanguage;
}

model SentenceRequiredTarget {
    ...Record<never>;
    entryId: Identifier;
    @minValueExclusive(0) learningVersion: integer;
}

model SentenceLibraryDetail {
    ...Record<never>;
    exercise: SentenceExercise;
    item: SentenceLibraryEntry;
    referenceTranslation: string;
    @minItems(1) @maxItems(3) requiredTargets: SentenceRequiredTarget[];
}

model CreateOwnerSentenceSnapshotRequestQuery {
    ...Record<never>;
    direction?: "source-to-target" | "target-to-source";
    personalArchive?: "active" | "archived" | "all" = "active";
    globalArchive?: "active" | "archived" | "all" = "active";
    contentState?: "current" | "outdated" | "all" = "all";
}

model CreateOwnerSentenceSnapshotRequest {
    ...Record<never>;
    operation: "archive" | "restore";
    query: CreateOwnerSentenceSnapshotRequestQuery;
}

model CreateOwnerSentenceSnapshotResponse {
    ...Record<never>;
    @format("date-time") expiresAt: string;
    @minValue(0) @maxValue(9007199254740991) matchingCount: integer;

    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    snapshotToken: string;
}

model MutateOwnerSentencesRequestSelection1ItemsEntry {
    ...Record<never>;
    exerciseId: Identifier;
    @minValue(0) @maxValue(9007199254740991) expectedVersion: integer;
}

model MutateOwnerSentencesRequestSelection1 {
    ...Record<never>;
    type: "selected";
    @minItems(1)
    @maxItems(100)
    items: MutateOwnerSentencesRequestSelection1ItemsEntry[];
}

model MutateOwnerSentencesRequestSelection2 {
    ...Record<never>;
    type: "all-matching";

    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    snapshotToken: string;
}

@oneOf
union MutateOwnerSentencesRequestSelection {
    MutateOwnerSentencesRequestSelection1,
    MutateOwnerSentencesRequestSelection2,
}

model MutateOwnerSentencesRequest {
    ...Record<never>;
    operationId: Identifier;
    operation: "archive" | "restore";
    selection: MutateOwnerSentencesRequestSelection;
}

model MutateOwnerSentencesResponse {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) affectedCount: integer;
    operationId: Identifier;
}

model CreateOwnerSentencePreparationRequestInitialRoundScope1 {
    ...Record<never>;
    type: "all";
}

model CreateOwnerSentencePreparationRequestInitialRoundScope2 {
    ...Record<never>;
    type: "manual";
    @minItems(1) @maxItems(100) entryIds: SentenceExerciseDictionaryId[];
}

@oneOf
union CreateOwnerSentencePreparationRequestInitialRoundScope {
    CreateOwnerSentencePreparationRequestInitialRoundScope1,
    CreateOwnerSentencePreparationRequestInitialRoundScope2,
}

model CreateOwnerSentencePreparationRequest {
    ...Record<never>;
    operationId: Identifier;
    direction: "source-to-target" | "target-to-source";
    mode: "saved-first" | "new-only" | "review-only";
    initialRoundScope: CreateOwnerSentencePreparationRequestInitialRoundScope;
    explanationLanguage?: SentenceLibraryEntrySourceLanguage;
    confirmedQuoteId?: Identifier;
}

model CreateOwnerSentencePreparationResponsePreparationBilling {
    ...Record<never>;
    chargedCredits: string | null;
    heldCredits: string;
    measurement: "measured" | "estimated" | "unknown" | null;
    state: "held" | "charged" | "released" | "free";
}

model CreateOwnerSentencePreparationResponsePreparationInitialBatch {
    ...Record<never>;
    @maxItems(100) entryIds: SentenceExerciseDictionaryId[];
    @maxItems(100) exerciseIds: SentenceExerciseDictionaryId[];
    id: Identifier;
    @maxItems(100) preparedEntryIds: SentenceExerciseDictionaryId[];
    state: "pending" | "ready" | "partial";
}

union CreateOwnerSentencePreparationResponsePreparationPauseReason {
    "user",
    "credits",
    "budget",
    "capacity",
    "model",
    "provider",
    "stale",
    "access",
}

union CreateOwnerSentencePreparationResponsePreparationState {
    "queued",
    "running",
    "stopping",
    "paused",
    "completed",
    "failed",
}

model CreateOwnerSentencePreparationResponsePreparation {
    ...Record<never>;
    activeJobId: SentenceExerciseDictionaryId | null;
    @minValue(0) @maxValue(9007199254740991) batchCount: integer;
    billing?: CreateOwnerSentencePreparationResponsePreparationBilling;
    @format("date-time") createdAt: string;
    dictionaryId: Identifier;
    direction: "source-to-target" | "target-to-source";
    @minValue(0) @maxValue(9007199254740991) eligibleCount: integer;
    @minValue(0) @maxValue(9007199254740991) generatedExerciseCount: integer;
    id: Identifier;
    initialBatch:
        | CreateOwnerSentencePreparationResponsePreparationInitialBatch
        | null;
    mode: "saved-first" | "new-only" | "review-only";
    pauseReason:
        | CreateOwnerSentencePreparationResponsePreparationPauseReason
        | null;
    @minValue(0) @maxValue(9007199254740991) preparedCount: integer;
    @minValue(0) @maxValue(10000) remainingOutputTokens?: integer;
    requiresNewBudget?: boolean;
    @minValue(0) @maxValue(9007199254740991) reusedExerciseCount: integer;
    state: CreateOwnerSentencePreparationResponsePreparationState;
    @format("date-time") updatedAt: string;
}

model CreateOwnerSentencePreparationResponse {
    ...Record<never>;
    preparation: CreateOwnerSentencePreparationResponsePreparation;
}

model CommandOwnerSentencePreparationRequest {
    ...Record<never>;
    operationId: Identifier;
    action: "stop" | "resume" | "continue";
    confirmedQuoteId?: Identifier;
}

@minValue(0)
@maxValue(1000000)
scalar ListOwnerSentencePreparationBatchesOffset extends integer;

model ListOwnerSentencePreparationBatchesResponse {
    ...Record<never>;
    @maxItems(25)
    items: CreateOwnerSentencePreparationResponsePreparationInitialBatch[];
    nextOffset: ListOwnerSentencePreparationBatchesOffset | null;
}

model PrepareOwnerSentencePracticeRequest {
    ...Record<never>;
    direction: "source-to-target" | "target-to-source";
    mode: "saved-first" | "new-only" | "review-only";
    scope: CreateOwnerSentencePreparationRequestInitialRoundScope;
    explanationLanguage?: SentenceLibraryEntrySourceLanguage;
    preparedBatchId?: Identifier;
    confirmedQuoteId?: Identifier;
    @minItems(1)
    @maxItems(100)
    replayExerciseIds?: SentenceExerciseDictionaryId[];
}

model PrepareOwnerSentencePracticeResponse {
    ...Record<never>;
    direction: "source-to-target" | "target-to-source";
    @minValue(0) @maxValue(9007199254740991) eligibleCount: integer;
    explanationLanguage: SentenceLibraryEntrySourceLanguage;
    mode: "saved-first" | "new-only" | "review-only";
    @minValue(0) @maxValue(9007199254740991) remainingCount: integer;
    @minValue(0) @maxValue(9007199254740991) savedReviewCount: integer;
    @minValue(0) @maxValue(9007199254740991) savedUncheckedCount: integer;
    @minValue(0) @maxValue(9007199254740991) skippedCount: integer;
    sourceLanguage: SentenceLibraryEntrySourceLanguage;
    targetLanguage: SentenceLibraryEntrySourceLanguage;
    @minValue(0) @maxValue(9007199254740991) usedCount: integer;
}

model GetOwnerNextSentenceExerciseRequest {
    ...Record<never>;
    direction: "source-to-target" | "target-to-source";
    mode: "saved-first" | "new-only" | "review-only";
    scope: CreateOwnerSentencePreparationRequestInitialRoundScope;
    explanationLanguage?: SentenceLibraryEntrySourceLanguage;
    preparedBatchId?: Identifier;
    confirmedQuoteId?: Identifier;
    operationId: Identifier;
    sessionId: Identifier;
    @minItems(0)
    @maxItems(100)
    visitedExerciseIds: SentenceExerciseDictionaryId[];
    replayExerciseId?: Identifier;
}

model GetOwnerNextSentenceExerciseResponse1 {
    ...Record<never>;
    exercise: SentenceExercise;
    kind: "exercise";
}

union GetOwnerNextSentenceExerciseResponse2JobFailureCode {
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

model GetOwnerNextSentenceExerciseResponse2JobResult2AttemptFeedbackIssuesEntrySpan {
    ...Record<never>;
    @minValue(0) @maxValue(8000) end: integer;
    quote: string;
    @minValue(0) @maxValue(8000) start: integer;
}

model GetOwnerNextSentenceExerciseResponse2JobResult2AttemptFeedbackIssuesEntry {
    ...Record<never>;
    correction: string | null;
    explanation: string;
    @maxLength(40) @pattern("^issue-[0-9]+$") id: string;
    kind: "meaning" | "grammar" | "target";
    severity: "minor" | "substantive";
    span:
        | GetOwnerNextSentenceExerciseResponse2JobResult2AttemptFeedbackIssuesEntrySpan
        | null;
}

model GetOwnerNextSentenceExerciseResponse2JobResult2AttemptFeedbackTargetsEntry {
    ...Record<never>;
    entryId: Identifier;
    explanation: string;
    status: "used" | "missing";
}

model GetOwnerNextSentenceExerciseResponse2JobResult2AttemptFeedback {
    ...Record<never>;
    explanation: string;
    grammar: "correct" | "minor-errors" | "substantive-errors";
    improvedTranslation: string;
    @maxItems(50)
    issues: GetOwnerNextSentenceExerciseResponse2JobResult2AttemptFeedbackIssuesEntry[];
    meaning: "correct" | "partial" | "incorrect";
    @minValue(0) @maxValue(100) percentage: integer;
    rating: "perfect" | "good" | "not-bad" | "practise-again-later";
    @minItems(1)
    @maxItems(3)
    targets: GetOwnerNextSentenceExerciseResponse2JobResult2AttemptFeedbackTargetsEntry[];
}

@maxLength(40)
@pattern("^hint-[0-9]+$")
scalar GetOwnerNextSentenceExerciseResponse2JobResult2AttemptRevealedHintIdsEntry
    extends string;

model GetOwnerNextSentenceExerciseResponse2JobResult2Attempt {
    ...Record<never>;
    answer: string;
    assisted: boolean;
    contentState: "current" | "outdated";
    @format("date-time") createdAt: string;
    exercise: SentenceExercise;
    explanationLanguage: SentenceLibraryEntrySourceLanguage;
    feedback: GetOwnerNextSentenceExerciseResponse2JobResult2AttemptFeedback;
    id: Identifier;
    referenceRevealed: boolean;
    @maxItems(43)
    revealedHintIds: GetOwnerNextSentenceExerciseResponse2JobResult2AttemptRevealedHintIdsEntry[];
    sessionId: Identifier;
}

model GetOwnerNextSentenceExerciseResponse2JobResult2 {
    ...Record<never>;
    attempt: GetOwnerNextSentenceExerciseResponse2JobResult2Attempt;
    kind: "attempt";
}

@oneOf
union GetOwnerNextSentenceExerciseResponse2JobResult {
    GetOwnerNextSentenceExerciseResponse1,
    GetOwnerNextSentenceExerciseResponse2JobResult2,
    unknown | null,
}

union GetOwnerNextSentenceExerciseResponse2JobState {
    "queued",
    "running",
    "completed",
    "failed",
    "cancelled",
}

model GetOwnerNextSentenceExerciseResponse2Job {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) attemptCount: integer;
    billing?: CreateOwnerSentencePreparationResponsePreparationBilling;
    cancellationRequested: boolean;
    @format("date-time") createdAt: string;
    failureCode: GetOwnerNextSentenceExerciseResponse2JobFailureCode | null;
    id: Identifier;
    kind: "sentence-generation" | "sentence-check";
    result: GetOwnerNextSentenceExerciseResponse2JobResult;
    state: GetOwnerNextSentenceExerciseResponse2JobState;
    @format("date-time") updatedAt: string;
}

model GetOwnerNextSentenceExerciseResponse2 {
    ...Record<never>;
    job: GetOwnerNextSentenceExerciseResponse2Job;
    kind: "job";
}

model GetOwnerNextSentenceExerciseResponse3 {
    ...Record<never>;
    kind: "empty";
    reason: "no-eligible-entries" | "review-exhausted";
}

@oneOf
union GetOwnerNextSentenceExerciseResponse {
    GetOwnerNextSentenceExerciseResponse1,
    GetOwnerNextSentenceExerciseResponse2,
    GetOwnerNextSentenceExerciseResponse3,
}

model CheckOwnerSentenceExerciseRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    operationId: Identifier;
    sessionId: Identifier;
    answer: string;
    explanationLanguage: SentenceLibraryEntrySourceLanguage;
    @maxItems(43)
    revealedHintIds: GetOwnerNextSentenceExerciseResponse2JobResult2AttemptRevealedHintIdsEntry[];
}

model ListOwnerSentenceAttemptsResponse {
    ...Record<never>;
    @maxItems(25)
    attempts: GetOwnerNextSentenceExerciseResponse2JobResult2Attempt[];
    nextCursor: SentenceLibraryCursor | null;
}

model GetOwnerSentenceProgressResponseRatings {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) good: integer;
    @minValue(0) @maxValue(9007199254740991) notBad: integer;
    @minValue(0) @maxValue(9007199254740991) perfect: integer;
    @minValue(0) @maxValue(9007199254740991) practiseAgainLater: integer;
}

model GetOwnerSentenceProgressResponse {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) assistedCheckCount: integer;
    @minValue(0) @maxValue(9007199254740991) completedCheckCount: integer;
    direction: "source-to-target" | "target-to-source";
    @minValue(0) @maxValue(9007199254740991) eligibleCount: integer;
    @minValue(0) @maxValue(9007199254740991) manualReviewCount: integer;
    ratings: GetOwnerSentenceProgressResponseRatings;
    @minValue(0) @maxValue(9007199254740991) remainingCount: integer;
    @minValue(0) @maxValue(9007199254740991) usedCount: integer;
}

model GetOwnerSentenceReferenceAnswerRequest {
    ...Record<never>;
    operationId: Identifier;
    sessionId: Identifier;
}

model GetOwnerSentenceReferenceAnswerResponseReview {
    ...Record<never>;
    contentState: "current" | "outdated";
    @format("date-time") createdAt: string;
    exercise: SentenceExercise;
    id: Identifier;
    referenceTranslation: string;
    sessionId: Identifier;
}

model GetOwnerSentenceReferenceAnswerResponse {
    ...Record<never>;
    review: GetOwnerSentenceReferenceAnswerResponseReview;
}

model ListOwnerSentenceReviewsResponse {
    ...Record<never>;
    nextCursor: SentenceLibraryCursor | null;
    @maxItems(25) reviews: GetOwnerSentenceReferenceAnswerResponseReview[];
}

model ListOwnerLearningEntriesResponseEntriesEntry {
    ...Record<never>;
    entryId: Identifier;
    @minLength(1) @maxLength(400) source: string;
    @minLength(1) @maxLength(400) translation: string;
}

model ListOwnerLearningEntriesResponse {
    ...Record<never>;
    @maxItems(25) entries: ListOwnerLearningEntriesResponseEntriesEntry[];
    nextCursor: SentenceLibraryCursor | null;
}

union GetOwnerFlashcardPreferencesResponseConfigurationBackEntry {
    "source",
    "translation",
    "transcription",
    "definition",
    "sourceExample",
    "targetExample",
}

model GetOwnerFlashcardPreferencesResponseConfiguration {
    ...Record<never>;
    @minItems(1)
    @maxItems(6)
    back: GetOwnerFlashcardPreferencesResponseConfigurationBackEntry[];
    @minItems(1)
    @maxItems(6)
    front: GetOwnerFlashcardPreferencesResponseConfigurationBackEntry[];
}

model GetOwnerFlashcardPreferencesResponse {
    ...Record<never>;
    configuration: GetOwnerFlashcardPreferencesResponseConfiguration;
    shuffle: boolean;
    @minValue(0) version: integer;
}

model SaveOwnerFlashcardPreferencesRequest {
    ...Record<never>;
    configuration: GetOwnerFlashcardPreferencesResponseConfiguration;
    shuffle: boolean;
    @minValue(0) expectedVersion: integer;
}

model PrepareOwnerFlashcardsRequestScope2 {
    ...Record<never>;
    type: "manual";
    @minItems(1) @maxItems(10000) entryIds: SentenceExerciseDictionaryId[];
}

@oneOf
union PrepareOwnerFlashcardsRequestScope {
    CreateOwnerSentencePreparationRequestInitialRoundScope1,
    PrepareOwnerFlashcardsRequestScope2,
}

model PrepareOwnerFlashcardsRequest {
    ...Record<never>;
    configuration: GetOwnerFlashcardPreferencesResponseConfiguration;
    scope: PrepareOwnerFlashcardsRequestScope;
}

model PrepareOwnerFlashcardsResponse {
    ...Record<never>;
    @minValue(0) eligibleCount: integer;
    @maxItems(10000) entryIds: SentenceExerciseDictionaryId[];
    @minValue(0) fallbackCount: integer;
    @minValue(0) skippedCount: integer;
}

model GetOwnerFlashcardItemsRequest {
    ...Record<never>;
    configuration: GetOwnerFlashcardPreferencesResponseConfiguration;
    @minItems(1) @maxItems(25) entryIds: SentenceExerciseDictionaryId[];
}

model GetOwnerFlashcardItemsResponseItemsEntryBackEntry {
    ...Record<never>;
    direction: "ltr" | "rtl";
    fallback: boolean;
    field: GetOwnerFlashcardPreferencesResponseConfigurationBackEntry;
    language: SentenceLibraryEntrySourceLanguage;
    @minItems(1)
    @maxItems(6)
    requestedFields: GetOwnerFlashcardPreferencesResponseConfigurationBackEntry[];
    @minLength(1) @maxLength(4000) text: string;
}

model GetOwnerFlashcardItemsResponseItemsEntry {
    ...Record<never>;
    @minItems(1)
    @maxItems(6)
    back: GetOwnerFlashcardItemsResponseItemsEntryBackEntry[];
    entryId: Identifier;
    @minItems(1)
    @maxItems(6)
    front: GetOwnerFlashcardItemsResponseItemsEntryBackEntry[];
    @minValueExclusive(0) learningVersion: integer;
}

model GetOwnerFlashcardItemsResponse {
    ...Record<never>;
    @maxItems(25) items: GetOwnerFlashcardItemsResponseItemsEntry[];
    @maxItems(25) unavailableEntryIds: SentenceExerciseDictionaryId[];
}

model GetOwnerFlashcardProgressResponse {
    ...Record<never>;
    @minValue(0) again: integer;
    @minValue(0) known: integer;
    @minValue(0) total: integer;
    @minValue(0) unstudied: integer;
}

model SubmitOwnerFlashcardAttemptRequest {
    ...Record<never>;
    operationId: Identifier;
    sessionId: Identifier;
    entryId: Identifier;
    @minValueExclusive(0) expectedLearningVersion: integer;
    @minValueExclusive(0) @maxValue(10000) round: integer;
    rating: "known" | "again";
    configuration: GetOwnerFlashcardPreferencesResponseConfiguration;
}

model SubmitOwnerFlashcardAttemptResponse {
    ...Record<never>;
    attemptId: Identifier;
    entryId: Identifier;
    @minValueExclusive(0) learningVersion: integer;
    rating: "known" | "again";
}

model UndoOwnerFlashcardAttemptRequest {
    ...Record<never>;
    operationId: Identifier;
}

model UndoOwnerFlashcardAttemptResponse {
    ...Record<never>;
    attemptId: Identifier;
    entryId: Identifier;
    @minValueExclusive(0) learningVersion: integer;
    rating: "known" | "again" | null;
}

@get
@route("/learning/capabilities")
op getLearningCapabilities():
    | JsonResponse<200, GetLearningCapabilitiesResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@get
@route("/learning/sentences/capabilities")
op getSentencePracticeCapabilities():
    | JsonResponse<200, GetSentencePracticeCapabilitiesResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/sentences/library")
op listOwnerSentences(
    @path dictionaryId: Identifier,
    @query direction?: "source-to-target" | "target-to-source",
    @query personalArchive?: "active" | "archived" | "all" = "active",
    @query globalArchive?: "active" | "archived" | "all" = "active",
    @query contentState?: "current" | "outdated" | "all" = "all",

    @query
    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    cursor?: string,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 25,
):
    | JsonResponse<200, ListOwnerSentencesResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/sentences/library/{exerciseId}")
op getOwnerSentence(
    @path dictionaryId: Identifier,
    @path exerciseId: Identifier,
):
    | JsonResponse<200, SentenceLibraryDetail>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/sentences/library/snapshots")
op createOwnerSentenceSnapshot(
    @path dictionaryId: Identifier,
    @body body: CreateOwnerSentenceSnapshotRequest,
):
    | JsonResponse<200, CreateOwnerSentenceSnapshotResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/sentences/library/mutations")
op mutateOwnerSentences(
    @path dictionaryId: Identifier,
    @body body: MutateOwnerSentencesRequest,
):
    | JsonResponse<200, MutateOwnerSentencesResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/sentences/preparations")
op createOwnerSentencePreparation(
    @path dictionaryId: Identifier,
    @body body: CreateOwnerSentencePreparationRequest,
):
    | JsonResponse<200, CreateOwnerSentencePreparationResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/sentences/preparations/{preparationId}")
op getOwnerSentencePreparation(
    @path dictionaryId: Identifier,
    @path preparationId: Identifier,
):
    | JsonResponse<200, CreateOwnerSentencePreparationResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/sentences/preparations/{preparationId}/commands")
op commandOwnerSentencePreparation(
    @path dictionaryId: Identifier,
    @path preparationId: Identifier,
    @body body: CommandOwnerSentencePreparationRequest,
):
    | JsonResponse<200, CreateOwnerSentencePreparationResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/sentences/preparations/{preparationId}/batches")
op listOwnerSentencePreparationBatches(
    @path dictionaryId: Identifier,
    @path preparationId: Identifier,
    @query offset?: ListOwnerSentencePreparationBatchesOffset | null = 0,

    @query
    @minValue(1)
    @maxValue(25)
    limit?: integer = 10,
):
    | JsonResponse<200, ListOwnerSentencePreparationBatchesResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/sentences/prepared-batches/{batchId}")
op getOwnerPreparedSentenceBatch(
    @path dictionaryId: Identifier,
    @path batchId: Identifier,
):
    | JsonResponse<
          200,
          CreateOwnerSentencePreparationResponsePreparationInitialBatch
      >
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/sentences/prepare")
op prepareOwnerSentencePractice(
    @path dictionaryId: Identifier,
    @body body: PrepareOwnerSentencePracticeRequest,
):
    | JsonResponse<200, PrepareOwnerSentencePracticeResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/sentences/next")
op getOwnerNextSentenceExercise(
    @path dictionaryId: Identifier,
    @body body: GetOwnerNextSentenceExerciseRequest,
):
    | JsonResponse<200 | 202, GetOwnerNextSentenceExerciseResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/sentences/jobs/{jobId}")
op getOwnerSentenceJob(
    @path dictionaryId: Identifier,
    @path jobId: Identifier,
):
    | JsonResponse<200, GetOwnerNextSentenceExerciseResponse2Job>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/sentences/jobs/{jobId}/cancel")
op cancelOwnerSentenceJob(
    @path dictionaryId: Identifier,
    @path jobId: Identifier,
):
    | JsonResponse<200, GetOwnerNextSentenceExerciseResponse2Job>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/sentences/exercises/{exerciseId}/checks")
op checkOwnerSentenceExercise(
    @path dictionaryId: Identifier,
    @path exerciseId: Identifier,
    @body body: CheckOwnerSentenceExerciseRequest,
):
    | JsonResponse<202, GetOwnerNextSentenceExerciseResponse2Job>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/sentences/attempts")
op listOwnerSentenceAttempts(
    @path dictionaryId: Identifier,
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
):
    | JsonResponse<200, ListOwnerSentenceAttemptsResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/sentences/progress")
op getOwnerSentenceProgress(
    @path dictionaryId: Identifier,
    @query direction: "source-to-target" | "target-to-source",
):
    | JsonResponse<200, GetOwnerSentenceProgressResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/sentences/exercises/{exerciseId}/reference-answer")
op getOwnerSentenceReferenceAnswer(
    @path dictionaryId: Identifier,
    @path exerciseId: Identifier,
    @body body: GetOwnerSentenceReferenceAnswerRequest,
):
    | JsonResponse<200, GetOwnerSentenceReferenceAnswerResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/sentences/reviews")
op listOwnerSentenceReviews(
    @path dictionaryId: Identifier,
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
):
    | JsonResponse<200, ListOwnerSentenceReviewsResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/sentences/library")
op listSharedSentences(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @query direction?: "source-to-target" | "target-to-source",
    @query personalArchive?: "active" | "archived" | "all" = "active",
    @query globalArchive?: "active" | "archived" | "all" = "active",
    @query contentState?: "current" | "outdated" | "all" = "all",

    @query
    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    cursor?: string,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 25,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, ListOwnerSentencesResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/sentences/library/{exerciseId}")
op getSharedSentence(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path exerciseId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, SentenceLibraryDetail>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/sentences/library/snapshots")
op createSharedSentenceSnapshot(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: CreateOwnerSentenceSnapshotRequest,
):
    | JsonResponse<200, CreateOwnerSentenceSnapshotResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/sentences/library/mutations")
op mutateSharedSentences(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: MutateOwnerSentencesRequest,
):
    | JsonResponse<200, MutateOwnerSentencesResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/sentences/preparations")
op createSharedSentencePreparation(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: CreateOwnerSentencePreparationRequest,
):
    | JsonResponse<200, CreateOwnerSentencePreparationResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/sentences/preparations/{preparationId}")
op getSharedSentencePreparation(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path preparationId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, CreateOwnerSentencePreparationResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/sentences/preparations/{preparationId}/commands")
op commandSharedSentencePreparation(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path preparationId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: CommandOwnerSentencePreparationRequest,
):
    | JsonResponse<200, CreateOwnerSentencePreparationResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/sentences/preparations/{preparationId}/batches")
op listSharedSentencePreparationBatches(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path preparationId: Identifier,
    @query offset?: ListOwnerSentencePreparationBatchesOffset | null = 0,

    @query
    @minValue(1)
    @maxValue(25)
    limit?: integer = 10,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, ListOwnerSentencePreparationBatchesResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/sentences/prepared-batches/{batchId}")
op getSharedPreparedSentenceBatch(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path batchId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<
          200,
          CreateOwnerSentencePreparationResponsePreparationInitialBatch
      >
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/sentences/prepare")
op prepareSharedSentencePractice(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: PrepareOwnerSentencePracticeRequest,
):
    | JsonResponse<200, PrepareOwnerSentencePracticeResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/sentences/next")
op getSharedNextSentenceExercise(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: GetOwnerNextSentenceExerciseRequest,
):
    | JsonResponse<200 | 202, GetOwnerNextSentenceExerciseResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/sentences/jobs/{jobId}")
op getSharedSentenceJob(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path jobId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, GetOwnerNextSentenceExerciseResponse2Job>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/sentences/jobs/{jobId}/cancel")
op cancelSharedSentenceJob(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path jobId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, GetOwnerNextSentenceExerciseResponse2Job>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/sentences/exercises/{exerciseId}/checks")
op checkSharedSentenceExercise(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path exerciseId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: CheckOwnerSentenceExerciseRequest,
):
    | JsonResponse<202, GetOwnerNextSentenceExerciseResponse2Job>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/sentences/attempts")
op listSharedSentenceAttempts(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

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

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, ListOwnerSentenceAttemptsResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/sentences/progress")
op getSharedSentenceProgress(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @query direction: "source-to-target" | "target-to-source",

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, GetOwnerSentenceProgressResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/sentences/exercises/{exerciseId}/reference-answer")
op getSharedSentenceReferenceAnswer(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path exerciseId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: GetOwnerSentenceReferenceAnswerRequest,
):
    | JsonResponse<200, GetOwnerSentenceReferenceAnswerResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/sentences/reviews")
op listSharedSentenceReviews(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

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

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, ListOwnerSentenceReviewsResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
          SentencePracticeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/entries")
op listOwnerLearningEntries(
    @path dictionaryId: Identifier,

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
):
    | JsonResponse<200, ListOwnerLearningEntriesResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/flashcards/preferences")
op getOwnerFlashcardPreferences(@path dictionaryId: Identifier):
    | JsonResponse<200, GetOwnerFlashcardPreferencesResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@put
@route("/learning/dictionaries/{dictionaryId}/flashcards/preferences")
op saveOwnerFlashcardPreferences(
    @path dictionaryId: Identifier,
    @body body: SaveOwnerFlashcardPreferencesRequest,
):
    | JsonResponse<200, GetOwnerFlashcardPreferencesResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/flashcards/prepare")
op prepareOwnerFlashcards(
    @path dictionaryId: Identifier,
    @body body: PrepareOwnerFlashcardsRequest,
):
    | JsonResponse<200, PrepareOwnerFlashcardsResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/flashcards/items")
op getOwnerFlashcardItems(
    @path dictionaryId: Identifier,
    @body body: GetOwnerFlashcardItemsRequest,
):
    | JsonResponse<200, GetOwnerFlashcardItemsResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/dictionaries/{dictionaryId}/flashcards/progress")
op getOwnerFlashcardProgress(@path dictionaryId: Identifier):
    | JsonResponse<200, GetOwnerFlashcardProgressResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/flashcards/attempts")
op submitOwnerFlashcardAttempt(
    @path dictionaryId: Identifier,
    @body body: SubmitOwnerFlashcardAttemptRequest,
):
    | JsonResponse<200, SubmitOwnerFlashcardAttemptResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/dictionaries/{dictionaryId}/flashcards/attempts/{attemptId}/undo")
op undoOwnerFlashcardAttempt(
    @path dictionaryId: Identifier,
    @path attemptId: Identifier,
    @body body: UndoOwnerFlashcardAttemptRequest,
):
    | JsonResponse<200, UndoOwnerFlashcardAttemptResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth | NoAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/entries")
op listSharedLearningEntries(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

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

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, ListOwnerLearningEntriesResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/flashcards/preferences")
op getSharedFlashcardPreferences(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, GetOwnerFlashcardPreferencesResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@put
@route("/learning/shared-dictionaries/{shareId}/flashcards/preferences")
op saveSharedFlashcardPreferences(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: SaveOwnerFlashcardPreferencesRequest,
):
    | JsonResponse<200, GetOwnerFlashcardPreferencesResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth | NoAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/flashcards/prepare")
op prepareSharedFlashcards(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: PrepareOwnerFlashcardsRequest,
):
    | JsonResponse<200, PrepareOwnerFlashcardsResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth | NoAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/flashcards/items")
op getSharedFlashcardItems(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: GetOwnerFlashcardItemsRequest,
):
    | JsonResponse<200, GetOwnerFlashcardItemsResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/learning/shared-dictionaries/{shareId}/flashcards/progress")
op getSharedFlashcardProgress(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
):
    | JsonResponse<200, GetOwnerFlashcardProgressResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/flashcards/attempts")
op submitSharedFlashcardAttempt(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: SubmitOwnerFlashcardAttemptRequest,
):
    | JsonResponse<200, SubmitOwnerFlashcardAttemptResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/learning/shared-dictionaries/{shareId}/flashcards/attempts/{attemptId}/undo")
op undoSharedFlashcardAttempt(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path attemptId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: UndoOwnerFlashcardAttemptRequest,
):
    | JsonResponse<200, UndoOwnerFlashcardAttemptResponse>
    | JsonResponse<
          400 | 401 | 404 | 409 | 413 | 429 | 500 | 503,
          LearningErrorResponse
      >;
