import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Texts;

model JWT is BearerAuth;

alias TextFailures = JsonResponse<
    400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
    TextErrorResponse
>;

@minValueExclusive(0)
scalar TextVersion extends integer;

model TextFolder {
    ...Record<never>;
    @format("date-time") createdAt: string;
    description: string | null;
    id: Identifier;
    isShared?: boolean;
    lifecycle: "active" | "archived";
    name: string;
    shareId?: Identifier | null;
    shareVersion?: TextVersion | null;
    @minValue(0) textCount?: integer;
    @minValue(0) translatedCount?: integer;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model ListTextFoldersResponse {
    ...Record<never>;
    @maxItems(100) data: TextFolder[];
    nextCursor: Identifier | null;
}

union TextErrorCode {
    "authentication_required",
    "text_not_found",
    "folder_not_found",
    "shared_text_not_found",
    "generation_job_not_found",
    "invalid_request",
    "model_capacity_exceeded",
    "invalid_alignment",
    "invalid_selection",
    "version_conflict",
    "shared_folder_confirmation_required",
    "text_busy",
    "idempotency_conflict",
    "generation_not_available",
    "generation_proposal_expired",
    "generation_not_reviewable",
    "ai_credits_exhausted",
    "action_confirmation_required",
    "rate_limited",
    "service_unavailable",
    "internal_error",
}

model TextActionQuote {
    ...Record<never>;
    @minValue(1) @maxValue(10000) approximateOutputTokens: integer;
    @format("date-time") expiresAt: string;
    id: Identifier;
    maximumCredits: string;
}

model TextErrorDetails {
    ...Record<never>;
    quote: TextActionQuote;
}

model TextError {
    ...Record<never>;
    code: TextErrorCode;
    @minLength(1) @maxLength(128) correlationId: string;
    details?: TextErrorDetails;
    @minLength(1) @maxLength(300) message: string;
    @minValueExclusive(0) @maxValue(86400) retryAfterSeconds?: integer;
}

model TextErrorResponse {
    ...Record<never>;
    error: TextError;
}

model CreateTextFolderRequest {
    ...Record<never>;
    name: string;
    description?: string | null = null;
}

model TextFolderResponse {
    ...Record<never>;
    folder: TextFolder;
}

model UpdateTextFolderRequest {
    ...Record<never>;
    @minValueExclusive(0) expectedVersion: integer;
    name?: string;
    description?: string | null;
}

model TextVersionRequest {
    ...Record<never>;
    @minValueExclusive(0) expectedVersion: integer;
}

model SourceTextSegment {
    ...Record<never>;
    @minValueExclusive(0) endOffset: integer;
    pairId: Identifier;
    @minValue(0) paragraphIndex: integer;
    @minValue(0) startOffset: integer;
    text: string;
}

model TranslatedTextSegment {
    ...Record<never>;
    pairId: Identifier;
    text: string;
}

model TextAlignment {
    ...Record<never>;
    @maxItems(20000) editedPairIds: Identifier[];
    @minItems(1) @maxItems(20000) source: SourceTextSegment[];
    @minItems(1) @maxItems(20000) translation: TranslatedTextSegment[];
}

union TextLanguage {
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

model Text {
    ...Record<never>;
    alignment: TextAlignment | null;
    @format("date-time") createdAt: string;
    folderId: Identifier | null;
    id: Identifier;
    isShared?: boolean;
    lifecycle: "active" | "archived";
    sourceLanguage: TextLanguage;
    sourceText: string;
    status: "draft" | "translated" | "edited";
    targetLanguage: TextLanguage;
    title: string;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model ListTextsResponse {
    ...Record<never>;
    @maxItems(100) data: Text[];
    nextCursor: Identifier | null;
}

model SharedFolderConfirmation {
    ...Record<never>;
    shareId: Identifier;
    @minValueExclusive(0) shareVersion: integer;
}

model CreateTextRequest {
    ...Record<never>;
    folderId: Identifier | null;
    sharedFolderConfirmation?: SharedFolderConfirmation;
    operationId?: Identifier;
    title?: string;
    sourceText: string;
    sourceLanguage: TextLanguage;
    targetLanguage: TextLanguage;
}

model TextResponse {
    ...Record<never>;
    text: Text;
}

model SaveSourceText {
    ...Record<never>;
    kind: "draft";
    @minValueExclusive(0) expectedVersion: integer;
    title?: string;
    sourceText: string;
    sourceLanguage: TextLanguage;
    targetLanguage: TextLanguage;
}

model SaveTranslationProposal {
    ...Record<never>;
    kind: "proposal";
    @minValueExclusive(0) expectedVersion: integer;
    jobId: Identifier;
    title?: string;
}

model TextAlignmentPair {
    ...Record<never>;
    pairId: Identifier;
    source: string;
    translation: string;
}

model SavePairedText {
    ...Record<never>;
    kind: "edits";
    @minValueExclusive(0) expectedVersion: integer;
    title?: string;
    @minItems(1) @maxItems(20000) pairs: TextAlignmentPair[];
}

model SaveTextMetadata {
    ...Record<never>;
    kind: "metadata";
    @minValueExclusive(0) expectedVersion: integer;
    title: string;
}

@oneOf
union SaveTextRequest {
    SaveSourceText,
    SaveTranslationProposal,
    SavePairedText,
    SaveTextMetadata,
}

model MoveTextRequest {
    ...Record<never>;
    folderId: Identifier | null;
    @minValueExclusive(0) expectedVersion: integer;
    sharedFolderConfirmation?: SharedFolderConfirmation;
}

model TextShareCapability {
    ...Record<never>;

    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    key: string;

    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string;
}

model TextShareResponse {
    ...Record<never>;
    capability: TextShareCapability;
}

model ReadSharedTextResponse {
    folder: TextFolder | null;
    nextCursor: string | null;
    texts: Text[];
}

model CopySharedTextRequest {
    ...Record<never>;
    folderId?: Identifier | null;
    sharedFolderConfirmation?: SharedFolderConfirmation;
    newFolderName?: string;
    @minValueExclusive(0) expectedVersion: integer;
    operationId: Identifier;
}

model CopySharedTextResponse {
    id: Identifier;
}

model CopySharedTextFolderRequest {
    ...Record<never>;
    operationId: Identifier;
    newFolderName?: string;
}

model TextJobBilling {
    ...Record<never>;
    chargedCredits: string | null;
    heldCredits: string;
    measurement: "measured" | "estimated" | "unknown" | null;
    state: "held" | "charged" | "released" | "free";
}

@format("date-time")
scalar TextTimestamp extends string;

@minLength(1)
@maxLength(100)
scalar TextJobFailureCode extends string;

model TextDetectionResult {
    ...Record<never>;
    confidence: "high" | "low" | "unknown";
    language: TextLanguage | null;
}

model TextTranslationResult {
    ...Record<never>;
    alignment: TextAlignment;
    expectedTextVersion: TextVersion | null;
    id: Identifier;
    sourceLanguage: TextLanguage;
    sourceText: string;
    targetLanguage: TextLanguage;
    textId: Identifier | null;
}

union TextAiJobResult {
    TextDetectionResult,
    TextTranslationResult,
    unknown | null,
}

union TextAiJobState {
    "queued",
    "running",
    "completed",
    "failed",
    "cancelled",
}

model TextAiJob {
    ...Record<never>;
    billing?: TextJobBilling;
    completedAt: TextTimestamp | null;
    @format("date-time") createdAt: string;
    failureCode: TextJobFailureCode | null;
    id: Identifier;
    kind: "text-detection" | "text-translation";
    result: TextAiJobResult;
    state: TextAiJobState;
}

model GetPendingTextAiJobResponse {
    ...Record<never>;
    job: TextAiJob | null;
}

model EnqueueTextLanguageDetectionRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    folderId: Identifier | null;
    sourceText: string;
    operationId: Identifier;
}

model TextAiJobResponse {
    ...Record<never>;
    job: TextAiJob;
}

model EnqueueTextTranslationRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    folderId: Identifier | null;
    sourceText: string;
    sourceLanguage: TextLanguage;
    targetLanguage: TextLanguage;
    operationId: Identifier;
    textId?: Identifier;
    @minValueExclusive(0) expectedTextVersion?: integer;
}

model OwnedTextSelectionSource {
    ...Record<never>;
    kind: "owned-text";
    textId: Identifier;
    @minValueExclusive(0) expectedTextVersion: integer;
}

model SharedTextSelectionSource {
    ...Record<never>;
    kind: "shared-text";

    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string;

    textId: Identifier;
    @minValueExclusive(0) expectedTextVersion: integer;
}

model TranslationProposalSelectionSource {
    ...Record<never>;
    kind: "translation-proposal";
    jobId: Identifier;
}

@oneOf
union TextSelectionSource {
    OwnedTextSelectionSource,
    SharedTextSelectionSource,
    TranslationProposalSelectionSource,
}

model TextSelection {
    ...Record<never>;
    side: "source" | "translation";
    pairId: Identifier;
    @minValue(0) startOffset: integer;
    @minValueExclusive(0) endOffset: integer;
}

model ExistingSelectionDictionary {
    ...Record<never>;
    kind: "existing";
    dictionaryId: Identifier;
    @minValueExclusive(0) expectedDictionaryVersion: integer;
    @minValueExclusive(0) expectedSettingsVersion: integer;
}

model NewSelectionDictionary {
    ...Record<never>;
    kind: "new";
    name: string;
}

@oneOf
union TextSelectionTarget {
    ExistingSelectionDictionary,
    NewSelectionDictionary,
}

model EnqueueTextSelectionRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    operationId: Identifier;
    source: TextSelectionSource;
    selection: TextSelection;
    target: TextSelectionTarget;
    confirmDuplicate?: boolean = false;
}

model TextSelectionJob {
    ...Record<never>;
    billing?: TextJobBilling;
    cardId: Identifier | null;
    @format("date-time") createdAt: string;
    dictionaryId: Identifier | null;
    failureCode: TextJobFailureCode | null;
    id: Identifier;
    state: TextAiJobState;
    @format("date-time") updatedAt: string;
}

model TextSelectionJobResponse {
    ...Record<never>;
    job: TextSelectionJob;
}

model TextSelectionError {
    code: string;
    message: string;
}

model TextSelectionErrorResponse {
    error: TextSelectionError;
}

@useAuth(bearerAuth)
@get
@route("/text-folders")
op listTextFolders(
    @query cursor?: Identifier,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 25,

    @query lifecycle?: "active" | "archived" = "active",
): ListTextFoldersResponse | TextFailures;

@useAuth(bearerAuth)
@post
@route("/text-folders")
op createTextFolder(@body body: CreateTextFolderRequest):
    | JsonResponse<201, TextFolderResponse>
    | TextFailures;

@useAuth(bearerAuth)
@patch
@route("/text-folders/{folderId}")
op updateTextFolder(
    @path folderId: Identifier,
    @body body: UpdateTextFolderRequest,
): TextFolderResponse | TextFailures;

@useAuth(bearerAuth)
@post
@route("/text-folders/{folderId}/archive")
op archiveTextFolder(
    @path folderId: Identifier,
    @body body: TextVersionRequest,
): TextFolderResponse | TextFailures;

@useAuth(bearerAuth)
@post
@route("/text-folders/{folderId}/restore")
op restoreTextFolder(
    @path folderId: Identifier,
    @body body: TextVersionRequest,
): TextFolderResponse | TextFailures;

@useAuth(bearerAuth)
@get
@route("/text-folders/{folderId}/texts")
op listTextFolderTexts(
    @path folderId: Identifier,
    @query cursor?: Identifier,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 25,

    @query lifecycle?: "active" | "archived" = "active",
): ListTextsResponse | TextFailures;

@useAuth(bearerAuth)
@get
@route("/texts")
op listIndependentTexts(
    @query cursor?: Identifier,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 25,

    @query lifecycle?: "active" | "archived" = "active",
): ListTextsResponse | TextFailures;

@useAuth(bearerAuth)
@post
@route("/texts")
op createText(@body body: CreateTextRequest):
    | JsonResponse<201, TextResponse>
    | TextFailures;

@useAuth(bearerAuth)
@get
@route("/texts/{textId}")
op getText(@path textId: Identifier): TextResponse | TextFailures;

@useAuth(bearerAuth)
@put
@route("/texts/{textId}")
op saveText(@path textId: Identifier, @body body: SaveTextRequest):
    | TextResponse
    | TextFailures;

@useAuth(bearerAuth)
@patch
@route("/texts/{textId}/folder")
op moveText(@path textId: Identifier, @body body: MoveTextRequest):
    | TextResponse
    | TextFailures;

@useAuth(bearerAuth)
@post
@route("/texts/{textId}/archive")
op archiveText(@path textId: Identifier, @body body: TextVersionRequest):
    | TextResponse
    | TextFailures;

@useAuth(bearerAuth)
@post
@route("/texts/{textId}/restore")
op restoreText(@path textId: Identifier, @body body: TextVersionRequest):
    | TextResponse
    | TextFailures;

@useAuth(bearerAuth)
@post
@route("/texts/{id}/share")
op issueTextShare(@path id: Identifier, @body body: TextVersionRequest):
    | TextShareResponse
    | TextFailures;

@useAuth(bearerAuth)
@delete
@route("/texts/{id}/share")
op revokeTextShare(@path id: Identifier, @body body: TextVersionRequest):
    | {
          @statusCode status: 204;
      }
    | TextFailures;

@get
@route("/shared-texts/{shareId}")
op readSharedText(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @query cursor?: Identifier,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 25,

    @query lifecycle?: "active" | "archived" = "active",

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
): ReadSharedTextResponse | TextFailures;

@useAuth(bearerAuth)
@post
@route("/shared-texts/{shareId}/copy")
op copySharedText(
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

    @body body: CopySharedTextRequest,
): JsonResponse<201, CopySharedTextResponse> | TextFailures;

@useAuth(bearerAuth)
@post
@route("/text-folders/{id}/share")
op issueTextFolderShare(@path id: Identifier, @body body: TextVersionRequest):
    | TextShareResponse
    | TextFailures;

@useAuth(bearerAuth)
@delete
@route("/text-folders/{id}/share")
op revokeTextFolderShare(@path id: Identifier, @body body: TextVersionRequest):
    | {
          @statusCode status: 204;
      }
    | TextFailures;

@get
@route("/shared-text-folders/{shareId}")
op readSharedTextFolder(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @query cursor?: Identifier,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 25,

    @query lifecycle?: "active" | "archived" = "active",

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,
): ReadSharedTextResponse | TextFailures;

@useAuth(bearerAuth)
@post
@route("/shared-text-folders/{shareId}/copy")
op copySharedTextFolder(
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

    @body body: CopySharedTextFolderRequest,
): JsonResponse<201, CopySharedTextResponse> | TextFailures;

@useAuth(bearerAuth)
@post
@route("/shared-text-folders/{shareId}/texts/{textId}/copy")
op copySharedFolderText(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @path textId: Identifier,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string,

    @body body: CopySharedTextRequest,
): JsonResponse<201, CopySharedTextResponse> | TextFailures;

@useAuth(bearerAuth)
@get
@route("/texts/{textId}/pending-job")
op getPendingTextAiJob(@path textId: Identifier):
    | GetPendingTextAiJobResponse
    | TextFailures;

@tag("Texts")
@useAuth(bearerAuth)
@post
@route("/texts/ai/detection")
op enqueueTextLanguageDetection(
    @body body: EnqueueTextLanguageDetectionRequest,
):
    | JsonResponse<202, TextAiJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          TextErrorResponse
      >;

@tag("Texts")
@useAuth(bearerAuth)
@post
@route("/texts/ai/translation")
op enqueueTextTranslation(@body body: EnqueueTextTranslationRequest):
    | JsonResponse<202, TextAiJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          TextErrorResponse
      >;

@tag("Texts")
@useAuth(bearerAuth)
@get
@route("/texts/ai/jobs/{jobId}")
op getTextAiJob(@path jobId: Identifier):
    | JsonResponse<200, TextAiJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          TextErrorResponse
      >;

@tag("Texts")
@useAuth(bearerAuth)
@post
@route("/texts/ai/jobs/{jobId}/cancel")
op cancelTextAiJob(@path jobId: Identifier):
    | JsonResponse<200, TextAiJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          TextErrorResponse
      >;

@tag("Dictionaries")
@useAuth(JWT)
@post
@route("/dictionaries/text-selections")
op enqueueTextSelection(
    @header("x-languon-share-key") @maxLength(512) shareKey?: string,
    @body body: EnqueueTextSelectionRequest,
):
    | JsonResponse<202, TextSelectionJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 503,
          TextSelectionErrorResponse
      >;

@tag("Dictionaries")
@useAuth(JWT)
@get
@route("/dictionaries/text-selections/{jobId}")
op getTextSelectionJob(@path jobId: Identifier):
    | JsonResponse<200, TextSelectionJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 503,
          TextSelectionErrorResponse
      >;

@tag("Dictionaries")
@useAuth(JWT)
@post
@route("/dictionaries/text-selections/{jobId}/cancel")
op cancelTextSelectionJob(@path jobId: Identifier):
    | JsonResponse<200, TextSelectionJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 503,
          TextSelectionErrorResponse
      >;
