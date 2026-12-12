import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Speech;

alias SpeechFailures = JsonResponse<
    400 | 401 | 403 | 404 | 409 | 413 | 429 | 503,
    SpeechErrorResponse
>;

model KnowledgeAudioDraftSource {
    ...Record<never>;
    kind: "knowledge-audio-draft";
    noteId: Identifier;
    branchId: Identifier;
    blockId: Identifier;
    @minLength(1) @maxLength(8000) sourceText: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    language: string;
}

model WorkingSnippetOrigin {
    ...Record<never>;
    kind: "working";
    branchId: Identifier;
    @minValueExclusive(0) expectedBranchVersion: integer;
}

model ProposedSnippetOrigin {
    ...Record<never>;
    kind: "proposal";
    conversationId: Identifier;
    proposalId: Identifier;
}

model SharedSnippetAccess {
    ...Record<never>;
    kind: "note" | "workbook";
    @pattern("^[A-Za-z0-9_-]{16,128}$") locator: string;
    @minLength(1) @maxLength(512) key: string;
}

model SavedSnippetOrigin {
    ...Record<never>;
    kind: "saved";
    @minValueExclusive(0) expectedNoteVersion: integer;
    access?: SharedSnippetAccess;
}

@oneOf
union KnowledgeSnippetOrigin {
    WorkingSnippetOrigin,
    ProposedSnippetOrigin,
    SavedSnippetOrigin,
}

model VocabularySelector {
    ...Record<never>;
    kind: "vocabulary";
    entryId: Identifier;
    field: "term" | "example";
}

model GrammarExampleSelector {
    ...Record<never>;
    kind: "grammar-example";
    @minValue(0) @maxValue(49) index: integer;
}

model BilingualSelector {
    ...Record<never>;
    kind: "bilingual";
    segmentId?: Identifier;
}

@oneOf
union KnowledgeSnippetSelector {
    VocabularySelector,
    GrammarExampleSelector,
    BilingualSelector,
}

model KnowledgeSnippetSource {
    ...Record<never>;
    kind: "knowledge-snippet";
    noteId: Identifier;
    blockId: Identifier;
    origin: KnowledgeSnippetOrigin;
    selector: KnowledgeSnippetSelector;
}

model KnowledgeBlockSource {
    ...Record<never>;
    kind: "knowledge-block";
    noteId: Identifier;
    branchId: Identifier;
    blockId: Identifier;
    @minValueExclusive(0) expectedBranchVersion: integer;
}

model OwnerDictionarySpeechAccess {
    ...Record<never>;
    kind: "owner";
    dictionaryId: Identifier;
}

model SharedDictionarySpeechAccess {
    ...Record<never>;
    kind: "shared";
    @pattern("^[A-Za-z0-9_-]{16,128}$") shareId: string;
    @minLength(1) @maxLength(512) shareKey: string;
}

@oneOf
union DictionarySpeechAccess {
    OwnerDictionarySpeechAccess,
    SharedDictionarySpeechAccess,
}

model FlashcardSpeechSource {
    ...Record<never>;
    kind: "flashcard-field";
    access: DictionarySpeechAccess;
    cardId: Identifier;
    field: "source" | "translation" | "sourceExample" | "targetExample";
    @minValueExclusive(0) expectedLearningVersion?: integer;
}

model DictionaryFieldSpeechSource {
    ...Record<never>;
    kind: "dictionary-field";
    access: DictionarySpeechAccess;
    cardId: Identifier;
    field: "source" | "translation" | "example" | "exampleTranslation";
    @minValueExclusive(0) expectedVersion?: integer;
    @minValueExclusive(0) expectedDictionaryVersion?: integer;
    @minValueExclusive(0) expectedSettingsVersion?: integer;
}

model SentencePracticeSpeechSource {
    ...Record<never>;
    kind: "sentence-practice";
    access: DictionarySpeechAccess;
    exerciseId: Identifier;
    sessionId: Identifier;
    field: "prompt" | "reference";
}

model SentenceLibrarySpeechSource {
    ...Record<never>;
    kind: "sentence-library";
    access: DictionarySpeechAccess;
    exerciseId: Identifier;
    field: "prompt" | "reference";
}

model CheckedAnswerSpeechSource {
    ...Record<never>;
    kind: "checked-answer";
    access: DictionarySpeechAccess;
    attemptId: Identifier;
}

@oneOf
union SpeechSource {
    KnowledgeAudioDraftSource,
    KnowledgeSnippetSource,
    KnowledgeBlockSource,
    FlashcardSpeechSource,
    DictionaryFieldSpeechSource,
    SentencePracticeSpeechSource,
    SentenceLibrarySpeechSource,
    CheckedAnswerSpeechSource,
}

model GetSpeechAvailabilityRequest {
    ...Record<never>;
    @minItems(1) @maxItems(50) sources: SpeechSource[];
}

model SpeechAvailability {
    ...Record<never>;
    generationAvailable: boolean;
    playable: boolean;
    source: SpeechSource;
}

model GetSpeechAvailabilityResponse {
    ...Record<never>;
    @maxItems(50) availability: SpeechAvailability[];
}

model SpeechError {
    code: string;
    correlationId: string;
    message: string;
}

model SpeechErrorResponse {
    error: SpeechError;
}

model PrepareSpeechPlaybackRequest {
    ...Record<never>;
    source: SpeechSource;
    operationId: Identifier;
}

model SpeechQuote {
    ...Record<never>;
    @pattern("^(0|[1-9]\\d*)(\\.\\d{1,3})?$") availableCredits: string;
    @minValue(0) characterCount: integer;
    @pattern("^(0|[1-9]\\d*)(\\.\\d{1,3})?$") credits: string;
    @format("date-time") expiresAt: string;
    id: Identifier;
    provisional: boolean;
    unlimited?: boolean = false;
    @minValue(0) wordCount: integer;
}

@minValue(0)
scalar SpeechNonNegativeInteger extends integer;

union SpeechPlaybackState {
    "unavailable",
    "confirmation_required",
    "queued",
    "processing",
    "ready",
    "failed",
    "submission_unknown",
}

model SpeechPlaybackResponse {
    ...Record<never>;
    billingState:
        | "free"
        | "reserved"
        | "charged_success"
        | "released_no_charge"
        | null;
    error: string | null;
    fixture: boolean;
    playbackId: Identifier | null;
    quote: SpeechQuote | null;
    requestId: Identifier | null;
    retryAfterMs: SpeechNonNegativeInteger | null;
    state: SpeechPlaybackState;
}

model ConfirmSpeechPlaybackRequest {
    ...Record<never>;
    quoteId: Identifier;
    operationId: Identifier;
}

@minValue(0)
scalar SpeechDuration extends numeric;

model AdminSpeechRecording {
    ...Record<never>;
    @minValue(0) bindingCount: integer;
    byteLength: SpeechNonNegativeInteger | null;
    @format("date-time") createdAt: string;
    durationMs: SpeechDuration | null;
    id: Identifier;
    language: string;
    @format("date-time") lastAccessedAt: string;
    `model`: string;
    provider: string;
    state: string;
    text: string;
    @minValueExclusive(0) version: integer;
}

model ListAdminSpeechRecordingsResponse {
    ...Record<never>;
    @maxItems(100) recordings: AdminSpeechRecording[];
    @minValue(0) total: integer;
}

model AdminSpeechDeletionTarget {
    ...Record<never>;
    id: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
    @minValue(0) expectedBindingCount: integer;
}

model DeleteAdminSpeechRecordingsRequest {
    ...Record<never>;
    operationId: Identifier;
    @minLength(5) @maxLength(500) reason: string;
    @minItems(1) @maxItems(100) recordings: AdminSpeechDeletionTarget[];
}

model DeleteAdminSpeechRecordingsResponse {
    ...Record<never>;
    @maxItems(100) deletedIds: Identifier[];
}

@tag("Speech")
@useAuth(bearerAuth)
@post
@route("/speech/availability")
op getSpeechAvailability(@body body: GetSpeechAvailabilityRequest):
    | JsonResponse<200, GetSpeechAvailabilityResponse>
    | SpeechFailures;

@tag("Speech")
@useAuth(bearerAuth)
@post
@route("/speech/prepare")
op prepareSpeechPlayback(@body body: PrepareSpeechPlaybackRequest):
    | JsonResponse<200 | 202, SpeechPlaybackResponse>
    | SpeechFailures;

@tag("Speech")
@useAuth(bearerAuth)
@post
@route("/speech/confirm")
op confirmSpeechPlayback(@body body: ConfirmSpeechPlaybackRequest):
    | JsonResponse<200 | 202, SpeechPlaybackResponse>
    | SpeechFailures;

@tag("Speech")
@useAuth(bearerAuth)
@get
@route("/speech/requests/{id}")
op getSpeechRequest(@path id: Identifier):
    | JsonResponse<200, SpeechPlaybackResponse>
    | SpeechFailures;

@tag("Admin speech")
@useAuth(bearerAuth)
@get
@route("/admin/speech/recordings")
op listAdminSpeechRecordings(
    @query @maxLength(200) search?: string,
    @query @maxLength(32) language?: string,
    @query @maxLength(128) `model`?: string,
    @query @maxLength(128) provider?: string,
    @query linked?: "true" | "false",
    @query @maxLength(32) state?: string,
    @query @format("date-time") createdFrom?: string,
    @query @format("date-time") createdTo?: string,
    @query @minValue(1) page?: integer = 1,

    @query
    @minValue(1)
    @maxValue(100)
    pageSize?: integer = 25,
): JsonResponse<200, ListAdminSpeechRecordingsResponse> | SpeechFailures;

@tag("Admin speech")
@useAuth(bearerAuth)
@post
@route("/admin/speech/recordings/delete")
op deleteAdminSpeechRecordings(@body body: DeleteAdminSpeechRecordingsRequest):
    | JsonResponse<200, DeleteAdminSpeechRecordingsResponse>
    | SpeechFailures;

@format("binary")
scalar SpeechAudioContent extends string;

model SpeechAudioResponse {
    @statusCode status: 200;
    @header("content-type") contentType: "audio/mpeg" | "audio/wav";
    @body body: SpeechAudioContent;
}

@tag("Speech")
@useAuth(bearerAuth)
@get
@route("/speech/playbacks/{id}/content")
op getSpeechPlaybackContent(@path id: Identifier):
    | SpeechAudioResponse
    | SpeechFailures;

@tag("Admin speech")
@useAuth(bearerAuth)
@get
@route("/admin/speech/recordings/{id}/content")
op getAdminSpeechRecordingContent(@path id: Identifier):
    | SpeechAudioResponse
    | SpeechFailures;
