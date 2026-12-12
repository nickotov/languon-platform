import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Knowledge;

union EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage {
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

model EnqueueKnowledgeBlockFieldActionRequestField1 {
    ...Record<never>;
    sourceLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    @maxLength(8000) sourceText: string;
    @maxLength(8000) currentValue: string;
    kind: "vocabulary";
    entryId: Identifier;
    field: "translation" | "exampleTranslation";
}

model EnqueueKnowledgeBlockFieldActionRequestField2 {
    ...Record<never>;
    sourceLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    @maxLength(8000) sourceText: string;
    @maxLength(8000) currentValue: string;
    kind: "bilingual-text";
    segmentId: Identifier;
}

@oneOf
union EnqueueKnowledgeBlockFieldActionRequestField {
    EnqueueKnowledgeBlockFieldActionRequestField1,
    EnqueueKnowledgeBlockFieldActionRequestField2,
}

model EnqueueKnowledgeBlockFieldActionRequest {
    ...Record<never>;
    operationId: Identifier;
    branchId: Identifier;
    blockId: Identifier;
    action: "check" | "generate";
    field: EnqueueKnowledgeBlockFieldActionRequestField;
}

model EnqueueKnowledgeBlockFieldActionResponseJobBilling {
    ...Record<never>;
    chargedCredits: string | null;
    heldCredits: string;
    measurement: "measured" | "estimated" | "unknown" | null;
    state: "held" | "charged" | "released" | "free";
}

@format("date-time")
scalar EnqueueKnowledgeBlockFieldActionResponseJobCompletedAt extends string;

@minLength(1)
@maxLength(100)
scalar EnqueueKnowledgeBlockFieldActionResponseJobFailureCode extends string;

model EnqueueKnowledgeBlockFieldActionResponseJobResult1 {
    ...Record<never>;
    @minLength(1) @maxLength(2000) explanation: string;
    status: "correct";
}

model EnqueueKnowledgeBlockFieldActionResponseJobResult2 {
    ...Record<never>;
    @minLength(1) @maxLength(2000) explanation: string;
    @maxLength(8000) proposedValue: string;
    status: "suggested";
}

@oneOf
union EnqueueKnowledgeBlockFieldActionResponseJobResult {
    EnqueueKnowledgeBlockFieldActionResponseJobResult1,
    EnqueueKnowledgeBlockFieldActionResponseJobResult2,
    unknown | null,
}

union EnqueueKnowledgeBlockFieldActionResponseJobStatus {
    "queued",
    "running",
    "completed",
    "failed",
    "cancelled",
}

model EnqueueKnowledgeBlockFieldActionResponseJob {
    ...Record<never>;
    billing?: EnqueueKnowledgeBlockFieldActionResponseJobBilling;
    completedAt: EnqueueKnowledgeBlockFieldActionResponseJobCompletedAt | null;
    @format("date-time") createdAt: string;
    failureCode: EnqueueKnowledgeBlockFieldActionResponseJobFailureCode | null;
    id: Identifier;
    result: EnqueueKnowledgeBlockFieldActionResponseJobResult;
    status: EnqueueKnowledgeBlockFieldActionResponseJobStatus;
}

model EnqueueKnowledgeBlockFieldActionResponse {
    ...Record<never>;
    job: EnqueueKnowledgeBlockFieldActionResponseJob;
}

model EnqueueKnowledgeBlockFieldActionErrorResponseErrorDetailsQuote {
    ...Record<never>;
    @minValue(1) @maxValue(10000) approximateOutputTokens: integer;
    @format("date-time") expiresAt: string;
    id: Identifier;
    maximumCredits: string;
}

model EnqueueKnowledgeBlockFieldActionErrorResponseErrorDetails {
    quote: EnqueueKnowledgeBlockFieldActionErrorResponseErrorDetailsQuote;
}

model EnqueueKnowledgeBlockFieldActionErrorResponseError {
    code: string;
    correlationId: Identifier;
    details?: EnqueueKnowledgeBlockFieldActionErrorResponseErrorDetails;
    message: string;
}

model EnqueueKnowledgeBlockFieldActionErrorResponse {
    error: EnqueueKnowledgeBlockFieldActionErrorResponseError;
}

model ListPrivateKnowledgeTranslationsResponseTranslationsEntrySegmentsEntry {
    ...Record<never>;
    sourceSegmentId: Identifier;
    @maxLength(80000) text: string;
}

model ListPrivateKnowledgeTranslationsResponseTranslationsEntry {
    ...Record<never>;
    blockId: Identifier;
    noteId: Identifier;
    @minItems(1)
    @maxItems(500)
    segments: ListPrivateKnowledgeTranslationsResponseTranslationsEntrySegmentsEntry[];
    @pattern("^[a-f0-9]{64}$") sourceFingerprint: string;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    @format("date-time") updatedAt: string;
}

model ListPrivateKnowledgeTranslationsResponse {
    ...Record<never>;
    @maxItems(16)
    translations: ListPrivateKnowledgeTranslationsResponseTranslationsEntry[];
}

model ListPrivateKnowledgeTranslationsErrorResponseError {
    code: string;
    correlationId: Identifier;
    message: string;
}

model ListPrivateKnowledgeTranslationsErrorResponse {
    error: ListPrivateKnowledgeTranslationsErrorResponseError;
}

model EnqueuePrivateKnowledgeTranslationRequest {
    ...Record<never>;
    operationId: Identifier;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    confirmedQuoteId?: Identifier;
}

model EnqueuePrivateKnowledgeTranslationResponseJobResult1 {
    ...Record<never>;
    confidence: "high" | "low" | "unknown";
    language:
        | EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage
        | null;
}

model EnqueuePrivateKnowledgeTranslationResponseJobResult2AlignmentSourceEntry {
    ...Record<never>;
    @minValueExclusive(0) endOffset: integer;
    pairId: Identifier;
    @minValue(0) paragraphIndex: integer;
    @minValue(0) startOffset: integer;
    text: string;
}

model EnqueuePrivateKnowledgeTranslationResponseJobResult2AlignmentTranslationEntry {
    ...Record<never>;
    pairId: Identifier;
    text: string;
}

model EnqueuePrivateKnowledgeTranslationResponseJobResult2Alignment {
    ...Record<never>;
    @maxItems(20000) editedPairIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
    @minItems(1)
    @maxItems(20000)
    source: EnqueuePrivateKnowledgeTranslationResponseJobResult2AlignmentSourceEntry[];
    @minItems(1)
    @maxItems(20000)
    translation: EnqueuePrivateKnowledgeTranslationResponseJobResult2AlignmentTranslationEntry[];
}

@minValueExclusive(0)
scalar EnqueuePrivateKnowledgeTranslationResponseJobResult2ExpectedTextVersion
    extends integer;

model EnqueuePrivateKnowledgeTranslationResponseJobResult2 {
    ...Record<never>;
    alignment: EnqueuePrivateKnowledgeTranslationResponseJobResult2Alignment;
    expectedTextVersion:
        | EnqueuePrivateKnowledgeTranslationResponseJobResult2ExpectedTextVersion
        | null;
    id: Identifier;
    sourceLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    sourceText: string;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    textId: ReplaceWorkbookNotesRequestNoteIdsEntry | null;
}

union EnqueuePrivateKnowledgeTranslationResponseJobResult {
    EnqueuePrivateKnowledgeTranslationResponseJobResult1,
    EnqueuePrivateKnowledgeTranslationResponseJobResult2,
    unknown | null,
}

model EnqueuePrivateKnowledgeTranslationResponseJob {
    ...Record<never>;
    billing?: EnqueueKnowledgeBlockFieldActionResponseJobBilling;
    completedAt: EnqueueKnowledgeBlockFieldActionResponseJobCompletedAt | null;
    @format("date-time") createdAt: string;
    failureCode: EnqueueKnowledgeBlockFieldActionResponseJobFailureCode | null;
    id: Identifier;
    kind: "text-detection" | "text-translation";
    result: EnqueuePrivateKnowledgeTranslationResponseJobResult;
    state: EnqueueKnowledgeBlockFieldActionResponseJobStatus;
}

model EnqueuePrivateKnowledgeTranslationResponse {
    ...Record<never>;
    job: EnqueuePrivateKnowledgeTranslationResponseJob;
}

model SaveKnowledgeMediaFromSpeechRequest {
    ...Record<never>;
    playbackId: Identifier;
}

model KnowledgeMediaAsset {
    ...Record<never>;
    @minValueExclusive(0) @maxValue(5242880) byteLength: integer;
    @minValueExclusive(0) @maxValue(1800000) durationMs: numeric;
    id: Identifier;
    mimeType: "audio/wav" | "audio/mpeg";
}

model SaveKnowledgeMediaFromSpeechResponse {
    asset: KnowledgeMediaAsset;
    @maxLength(35) language: string;
    @maxLength(80000) sourceText: string;
}

model PreviewVocabularyLibraryCopyRequestWorkingSource {
    ...Record<never>;
    branchId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
}

model PreviewVocabularyLibraryCopyRequestDestination1 {
    ...Record<never>;
    description?: string | null = null;
    kind: "new";
    name: string;
    sourceLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
}

model PreviewVocabularyLibraryCopyRequestDestination2 {
    ...Record<never>;
    dictionaryId: Identifier;
    @minValueExclusive(0) expectedDictionaryVersion: integer;
    @minValueExclusive(0) expectedSettingsVersion: integer;
    kind: "existing";
}

@oneOf
union PreviewVocabularyLibraryCopyRequestDestination {
    PreviewVocabularyLibraryCopyRequestDestination1,
    PreviewVocabularyLibraryCopyRequestDestination2,
}

model PreviewVocabularyLibraryCopyRequest {
    ...Record<never>;
    operationId: Identifier;
    noteId: Identifier;
    @minValueExclusive(0) noteVersion?: integer;
    workingSource?: PreviewVocabularyLibraryCopyRequestWorkingSource;
    blockId: Identifier;
    @minItems(1)
    @maxItems(200)
    entryIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
    destination: PreviewVocabularyLibraryCopyRequestDestination;
}

model PreviewVocabularyLibraryCopyResponseEntriesEntry {
    ...Record<never>;
    @maxLength(2000) definition?: string;
    @maxLength(2000) example?: string;
    @maxLength(2000) exampleTranslation?: string;
    id: Identifier;
    @maxLength(500) pronunciation?: string;
    @maxLength(500) term: string;
    @maxLength(2000) translation: string;
}

model PreviewVocabularyLibraryCopyResponse {
    ...Record<never>;
    @minItems(1)
    @maxItems(200)
    entries: PreviewVocabularyLibraryCopyResponseEntriesEntry[];
    @minValue(0) remainingRows: integer;
}

model CopyVocabularyFromLibraryResponseCardsEntry {
    ...Record<never>;
    cardId: Identifier;
    @minValueExclusive(0) cardVersion: integer;
    @minLength(1) @maxLength(128) position: string;
    @minValue(0) @maxValue(9999) rowIndex: integer;
}

model CopyVocabularyFromLibraryResponseDictionarySettingsValues {
    ...Record<never>;
    definitionEnabled: boolean;
    definitionLanguage: "source" | "target";
    exampleEnabled: boolean;
    exampleLanguage: "source" | "target";
    exampleTranslationEnabled: boolean;
    transcriptionCustomLabel: string | null;
    transcriptionEnabled: boolean;
    transcriptionNotation: "ipa" | "romanization" | "custom";
}

model CopyVocabularyFromLibraryResponseDictionarySettings {
    ...Record<never>;
    @format("date-time") updatedAt: string;
    values: CopyVocabularyFromLibraryResponseDictionarySettingsValues;
    @minValueExclusive(0) version: integer;
}

model CopyVocabularyFromLibraryResponseDictionary {
    ...Record<never>;
    @minValue(0) @maxValue(10000) activeCardCount: integer;
    archivedAt: EnqueueKnowledgeBlockFieldActionResponseJobCompletedAt | null;
    @format("date-time") createdAt: string;
    description: string | null;
    id: Identifier;
    languagePairLocked: boolean;
    lifecycle: "active" | "archived";
    name: string;
    settings: CopyVocabularyFromLibraryResponseDictionarySettings;
    @minValueExclusive(0) settingsVersion: integer;
    sourceDictionaryId: ReplaceWorkbookNotesRequestNoteIdsEntry | null;
    sourceLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    translationContext: string | null;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
    visibility: "private" | "unlisted";
}

@minValue(0)
@maxValue(9999)
scalar CopyVocabularyFromLibraryResponseWarningsEntryDuplicateRowIndex
    extends integer;

model CopyVocabularyFromLibraryResponseWarningsEntry {
    ...Record<never>;
    code: "duplicate_source";
    duplicateCardId: ReplaceWorkbookNotesRequestNoteIdsEntry | null;
    duplicateRowIndex:
        | CopyVocabularyFromLibraryResponseWarningsEntryDuplicateRowIndex
        | null;
    @minLength(1) @maxLength(200) message: string;
    @minValue(0) @maxValue(9999) rowIndex: integer;
}

model CopyVocabularyFromLibraryResponse {
    ...Record<never>;
    @maxItems(10000) cards: CopyVocabularyFromLibraryResponseCardsEntry[];
    dictionary: CopyVocabularyFromLibraryResponseDictionary;
    mode: "deterministic";
    @maxItems(10000) warnings: CopyVocabularyFromLibraryResponseWarningsEntry[];
}

model PreviewTextLibraryCopyRequestPrivateTranslation {
    ...Record<never>;
    @pattern("^[a-f0-9]{64}$") sourceFingerprint: string;
    @format("date-time") updatedAt: string;
}

model PreviewTextLibraryCopyRequestDestination1 {
    ...Record<never>;
    kind: "new";
    title: string;
}

model PreviewTextLibraryCopyRequestDestination2 {
    ...Record<never>;
    kind: "existing";
    textId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
}

@oneOf
union PreviewTextLibraryCopyRequestDestination {
    PreviewTextLibraryCopyRequestDestination1,
    PreviewTextLibraryCopyRequestDestination2,
}

model PreviewTextLibraryCopyRequest {
    ...Record<never>;
    operationId: Identifier;
    noteId: Identifier;
    @minValueExclusive(0) noteVersion?: integer;
    workingSource?: PreviewVocabularyLibraryCopyRequestWorkingSource;
    blockId: Identifier;
    translationLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    privateTranslation?: PreviewTextLibraryCopyRequestPrivateTranslation;
    destination: PreviewTextLibraryCopyRequestDestination;
}

model PreviewTextLibraryCopyResponseText {
    ...Record<never>;
    alignment:
        | EnqueuePrivateKnowledgeTranslationResponseJobResult2Alignment
        | null;
    sourceLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    sourceText: string;
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    title: string;
}

model PreviewTextLibraryCopyResponse {
    ...Record<never>;
    isNew: boolean;
    text: PreviewTextLibraryCopyResponseText;
}

model CopyTextFromLibraryResponseText {
    ...Record<never>;
    alignment:
        | EnqueuePrivateKnowledgeTranslationResponseJobResult2Alignment
        | null;
    @format("date-time") createdAt: string;
    folderId: ReplaceWorkbookNotesRequestNoteIdsEntry | null;
    id: Identifier;
    isShared?: boolean;
    lifecycle: "active" | "archived";
    sourceLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    sourceText: string;
    status: "draft" | "translated" | "edited";
    targetLanguage: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
    title: string;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model CopyTextFromLibraryResponse {
    ...Record<never>;
    text: CopyTextFromLibraryResponseText;
}

model CopyKnowledgeBlocksRequestSource1 {
    ...Record<never>;
    kind: "owned-working";
    noteId: Identifier;
    branchId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
}

model CopyKnowledgeBlocksRequestSource2Access {
    ...Record<never>;
    kind: "note" | "workbook";
    @pattern("^[A-Za-z0-9_-]{32}$/u") locator: string;
    @pattern("^[A-Za-z0-9_-]{43}$/u") key: string;
}

model CopyKnowledgeBlocksRequestSource2 {
    ...Record<never>;
    kind: "saved";
    noteId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
    access?: CopyKnowledgeBlocksRequestSource2Access;
}

@oneOf
union CopyKnowledgeBlocksRequestSource {
    CopyKnowledgeBlocksRequestSource1,
    CopyKnowledgeBlocksRequestSource2,
}

model CopyKnowledgeBlocksRequest {
    ...Record<never>;
    operationId: Identifier;
    branchId: Identifier;
    @minValueExclusive(0) expectedBranchVersion: integer;
    preview?: boolean = false;
    source: CopyKnowledgeBlocksRequestSource;
    @minItems(1)
    @maxItems(50)
    blockIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
}

@minValue(1)
@maxValue(50)
scalar CopyKnowledgeBlocksResponseBlockCount extends integer;

model CopyKnowledgeBlocksResponseBranchContent {
    ...Record<never>;
    body: GetSharedWorkbookResponseWorkbookNotesEntryBody;
    @maxItems(7)
    categories: GetSharedWorkbookResponseWorkbookNotesEntryCategoriesEntry[];
    explanationLanguage:
        | GetSharedWorkbookResponseWorkbookNotesEntryExplanationLanguage
        | null;
    studiedLanguage:
        | GetSharedWorkbookResponseWorkbookNotesEntryExplanationLanguage
        | null;
    @maxLength(1000) summary: string;
    @maxLength(200) title: string;
}

model CopyKnowledgeBlocksResponseBranch {
    @minValue(0) basePublishedVersion: integer;
    content: CopyKnowledgeBlocksResponseBranchContent;
    id: Identifier;
    noteId: Identifier;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

@minValue(0)
@maxValue(49)
scalar CopyKnowledgeBlocksResponseDependencyCount extends integer;

@minValue(0)
@maxValue(50)
scalar CopyKnowledgeBlocksResponseMediaCount extends integer;

model CopyKnowledgeBlocksResponse {
    ...Record<never>;
    blockCount: CopyKnowledgeBlocksResponseBlockCount | null;
    branch: CopyKnowledgeBlocksResponseBranch | null;
    dependencyCount: CopyKnowledgeBlocksResponseDependencyCount | null;
    mediaCount: CopyKnowledgeBlocksResponseMediaCount | null;
    replayed: boolean;
    @minValue(1) @maxValue(50) selectedCount: integer;
}

model EnqueueKnowledgeTranscriptionRequest {
    ...Record<never>;
    operationId: Identifier;
    noteId: Identifier;
    assetId: Identifier;
    @maxItems(16)
    languages?: GetSharedWorkbookResponseWorkbookNotesEntryExplanationLanguage[] = #[
    ];
    confirmedMaximumCredits?: string;
}

@maxLength(100)
scalar EnqueueKnowledgeTranscriptionResponseJobFailureCode extends string;

model EnqueueKnowledgeTranscriptionResponseJobResult {
    ...Record<never>;
    @maxItems(16)
    languages: GetSharedWorkbookResponseWorkbookNotesEntryExplanationLanguage[];
    @minLength(1) @maxLength(80000) text: string;
}

union EnqueueKnowledgeTranscriptionResponseJobState {
    "confirmation-required",
    "queued",
    "running",
    "completed",
    "failed",
    "cancelled",
}

model EnqueueKnowledgeTranscriptionResponseJob {
    ...Record<never>;
    assetId: Identifier;
    @format("date-time") createdAt: string;
    failureCode: EnqueueKnowledgeTranscriptionResponseJobFailureCode | null;
    id: Identifier;
    maximumCredits: string;
    noteId: Identifier;
    result: EnqueueKnowledgeTranscriptionResponseJobResult | null;
    state: EnqueueKnowledgeTranscriptionResponseJobState;
    @format("date-time") updatedAt: string;
}

model EnqueueKnowledgeTranscriptionResponse {
    ...Record<never>;
    job: EnqueueKnowledgeTranscriptionResponseJob;
}

model CopySharedKnowledgeNoteRequest {
    ...Record<never>;
    operationId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
}

model SaveKnowledgeNoteCopyRequest {
    ...Record<never>;
    operationId: Identifier;
    branchId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
}

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/block-field-actions")
op enqueueKnowledgeBlockFieldAction(
    @path noteId: Identifier,
    @body body: EnqueueKnowledgeBlockFieldActionRequest,
):
    | JsonResponse<202, EnqueueKnowledgeBlockFieldActionResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          EnqueueKnowledgeBlockFieldActionErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}/block-field-actions/{jobId}")
op getKnowledgeBlockFieldJob(
    @path noteId: Identifier,
    @path jobId: Identifier,
):
    | JsonResponse<200, EnqueueKnowledgeBlockFieldActionResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          EnqueueKnowledgeBlockFieldActionErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/block-field-actions/{jobId}/cancel")
op cancelKnowledgeBlockFieldJob(
    @path noteId: Identifier,
    @path jobId: Identifier,
):
    | JsonResponse<200, EnqueueKnowledgeBlockFieldActionResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          EnqueueKnowledgeBlockFieldActionErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}/blocks/{blockId}/private-translations")
op listPrivateKnowledgeTranslations(
    @path noteId: Identifier,
    @path blockId: Identifier,
):
    | JsonResponse<200, ListPrivateKnowledgeTranslationsResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListPrivateKnowledgeTranslationsErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/blocks/{blockId}/private-translations")
op enqueuePrivateKnowledgeTranslation(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @body body: EnqueuePrivateKnowledgeTranslationRequest,
):
    | JsonResponse<200, EnqueuePrivateKnowledgeTranslationResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListPrivateKnowledgeTranslationsErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}/blocks/{blockId}/private-translations/jobs/{jobId}")
op getPrivateKnowledgeTranslationJob(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @path jobId: Identifier,
):
    | JsonResponse<200, EnqueuePrivateKnowledgeTranslationResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListPrivateKnowledgeTranslationsErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/blocks/{blockId}/private-translations/jobs/{jobId}/cancel")
op cancelPrivateKnowledgeTranslationJob(
    @path noteId: Identifier,
    @path blockId: Identifier,
    @path jobId: Identifier,
):
    | JsonResponse<200, EnqueuePrivateKnowledgeTranslationResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListPrivateKnowledgeTranslationsErrorResponse
      >;

@post
@route("/knowledge/notes/{noteId}/media/from-speech")
op saveKnowledgeMediaFromSpeech(
    @path noteId: Identifier,
    @body body: SaveKnowledgeMediaFromSpeechRequest,
):
    | JsonResponse<201, SaveKnowledgeMediaFromSpeechResponse>
    | KnowledgeMediaFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/library/vocabulary/preview")
op previewVocabularyLibraryCopy(
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: PreviewVocabularyLibraryCopyRequest,
): JsonResponse<200, PreviewVocabularyLibraryCopyResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/library/text/preview")
op previewTextLibraryCopy(
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: PreviewTextLibraryCopyRequest,
): JsonResponse<200, PreviewTextLibraryCopyResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/transcriptions")
op enqueueKnowledgeTranscription(
    @path noteId: Identifier,
    @body body: EnqueueKnowledgeTranscriptionRequest,
):
    | JsonResponse<200, EnqueueKnowledgeTranscriptionResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListPrivateKnowledgeTranslationsErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}/transcriptions/{operationId}")
op getKnowledgeTranscription(
    @path noteId: Identifier,
    @path operationId: Identifier,
):
    | JsonResponse<200, EnqueueKnowledgeTranscriptionResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListPrivateKnowledgeTranslationsErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/transcriptions/{operationId}/cancel")
op cancelKnowledgeTranscription(
    @path noteId: Identifier,
    @path operationId: Identifier,
):
    | JsonResponse<200, EnqueueKnowledgeTranscriptionResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          ListPrivateKnowledgeTranslationsErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/save-copy")
op saveKnowledgeNoteCopy(
    @path noteId: Identifier,
    @body body: SaveKnowledgeNoteCopyRequest,
): JsonResponse<201, GetSharedKnowledgeNoteResponse> | KnowledgeFailures;

model KnowledgeMediaUpload {
    asset: KnowledgeMediaAsset;
}

@format("binary")
scalar KnowledgeMediaBytes extends string;

alias KnowledgeAudioType = "audio/wav" | "audio/mpeg";

@post
@route("/knowledge/notes/{noteId}/media")
op uploadKnowledgeMedia(
    @path noteId: Identifier,
    @header contentType: KnowledgeAudioType,
    @body body: KnowledgeMediaBytes,
): JsonResponse<201, KnowledgeMediaUpload> | KnowledgeMediaFailures;

@get
@route("/knowledge/notes/{noteId}/media/{assetId}")
op getKnowledgeMedia(
    @path noteId: Identifier,
    @path assetId: Identifier,
    @query kind?: "note" | "workbook",
    @query @maxLength(200) locator?: string,
):
    | {
          @statusCode status: 200;
          @header contentType: KnowledgeAudioType;
          @body body: KnowledgeMediaBytes;
      }
    | KnowledgeMediaFailures;
