import "./dictionaries.tsp";
import "@typespec/openapi";
import "@typespec/openapi3";
import "./dictionary-cards.tsp";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Dictionaries;

model DictionaryImportOptions {
    ...Record<never>;
    delimiter: "comma" | "tab";
    hasHeader: boolean;
    @minValue(0) @maxValue(99) sourceColumnIndex: integer;
    @minValue(0) @maxValue(99) targetColumnIndex: integer;
}

model NewDictionaryImportTarget {
    ...Record<never>;
    description?: string | null = null;
    kind: "new";
    name: string;
    sourceLanguage: SupportedLanguageTag;
    targetLanguage: SupportedLanguageTag;
}

model ExistingDictionaryImportTarget {
    ...Record<never>;
    dictionaryId: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    kind: "existing";
}

@oneOf
union DictionaryImportTarget {
    NewDictionaryImportTarget,
    ExistingDictionaryImportTarget,
}

model PreviewDictionaryImportRequest {
    ...Record<never>;
    content: string;
    options: DictionaryImportOptions;
    target: DictionaryImportTarget;
}

model DictionaryImportCapacity {
    ...Record<never>;
    @minValue(0) @maxValue(10000) remainingRows: integer;
    wouldExceed: boolean;
}

@maxLength(500)
scalar ImportColumnHeading extends string;

model DictionaryImportColumn {
    ...Record<never>;
    heading: ImportColumnHeading | null;
    @minValue(0) @maxValue(99) index: integer;
    @maxItems(3) samples: ImportColumnHeading[];
}

union DictionaryImportFailureCode {
    "cell_too_long",
    "invalid_source",
    "invalid_translation",
    "malformed_row",
    "missing_column",
    "too_many_columns",
}

model DictionaryImportFailure {
    ...Record<never>;
    code: DictionaryImportFailureCode;
    @minLength(1) @maxLength(200) message: string;
    @minValue(0) @maxValue(9999) rowIndex: integer;
}

@maxLength(200)
scalar ImportPreviewSource extends string;

model DictionaryImportPreviewRow {
    ...Record<never>;
    @minValue(0) @maxValue(9999) rowIndex: integer;
    source: ImportPreviewSource | null;
    translation: ImportPreviewSource | null;
}

model DictionaryImportSummary {
    ...Record<never>;
    @minValue(0) @maxValue(10000) duplicateRows: integer;
    @minValue(0) @maxValue(10000) failureRows: integer;
    @minValue(0) @maxValue(10000) readyRows: integer;
    @minValue(0) @maxValue(10000) totalRows: integer;
    truncated: boolean;
}

@minValue(0)
@maxValue(9999)
scalar ImportRowIndex extends integer;

model DictionaryImportWarning {
    ...Record<never>;
    code: "duplicate_source";
    duplicateCardId: Identifier | null;
    duplicateRowIndex: ImportRowIndex | null;
    @minLength(1) @maxLength(200) message: string;
    @minValue(0) @maxValue(9999) rowIndex: integer;
}

model PreviewDictionaryImportResponse {
    ...Record<never>;
    capacity: DictionaryImportCapacity;
    @maxItems(100) columns: DictionaryImportColumn[];
    @maxItems(100) failures: DictionaryImportFailure[];
    @maxItems(100) rows: DictionaryImportPreviewRow[];
    summary: DictionaryImportSummary;
    @maxItems(100) warnings: DictionaryImportWarning[];
}

model ImportWithoutEnrichment {
    ...Record<never>;
    mode: "none";
}

@minLength(1)
@maxLength(1000)
scalar ImportEnrichmentInstruction extends string;

model ImportWithEnrichment {
    ...Record<never>;
    instruction: ImportEnrichmentInstruction | null;
    mode: "ai";
    @minItems(1) @maxItems(100) selectedRowIndexes: ImportRowIndex[];
}

@oneOf
union DictionaryImportEnrichment {
    ImportWithoutEnrichment,
    ImportWithEnrichment,
}

model ImportDictionaryRequest {
    ...Record<never>;
    content: string;
    options: DictionaryImportOptions;
    confirmedQuoteId?: Identifier;

    @extension("x-languon-default", #{ mode: "none" })
    enrichment?: DictionaryImportEnrichment;

    target: DictionaryImportTarget;
}

model ImportedDictionaryCard {
    ...Record<never>;
    cardId: Identifier;
    cardVersion: DictionaryVersion;
    @minLength(1) @maxLength(128) position: string;
    @minValue(0) @maxValue(9999) rowIndex: integer;
}

model CompletedDictionaryImport {
    ...Record<never>;
    @maxItems(10000) cards: ImportedDictionaryCard[];
    dictionary: Dictionary;
    mode: "deterministic";
    @maxItems(10000) warnings: DictionaryImportWarning[];
}

model DictionaryGenerationBilling {
    ...Record<never>;
    chargedCredits: string | null;
    heldCredits: string;
    measurement: "measured" | "estimated" | "unknown" | null;
    state: "held" | "charged" | "released" | "free";
}

union DictionaryGenerationFailureCode {
    "provider_unavailable",
    "provider_timeout",
    "provider_rate_limited",
    "invalid_model_output",
    "retry_exhausted",
    "ai_credits_exhausted",
    "internal_error",
    "malware_detected",
    "scan_failed",
    "unsupported_document",
    "invalid_document",
    "too_many_terms",
    "no_terms_found",
    "extraction_failed",
    "ocr_failed",
    "cleanup_failed",
    "generation_conflict",
}

model DictionaryGenerationFailure {
    ...Record<never>;
    code: DictionaryGenerationFailureCode;
    message: string;
    retryable: boolean;
}

model GeneratedDictionaryCard {
    ...Record<never>;
    cardId: Identifier;
    cardVersion: DictionaryVersion;
    @minValue(0) @maxValue(9999) rowIndex: integer;
}

model DictionaryGenerationWarning {
    ...Record<never>;
    code: "duplicate_source";
    duplicateCardId?: Identifier | null = null;
    message: string;
    @minValue(0) @maxValue(9999) rowIndex: integer;
}

model DictionaryGenerationOutcome {
    ...Record<never>;
    authorship: "mixed";
    @minItems(1) @maxItems(100) cards: GeneratedDictionaryCard[];
    dictionaryVersion: DictionaryVersion;
    @maxItems(100) warnings?: DictionaryGenerationWarning[] = #[];
}

union DictionaryGenerationStage {
    "awaiting_upload",
    "queued",
    "scanning",
    "extracting",
    "ocr",
    "generating",
    "validating",
    "cleaning",
    "review_ready",
    "terminal",
}

model DictionaryGenerationProgress {
    ...Record<never>;
    @minValue(0) @maxValue(100) percent: integer;
    stage: DictionaryGenerationStage;
}

model ProposedDictionaryCard {
    ...Record<never>;
    overrides: DictionaryCardOverrides;
    values: DictionaryCardValues;
}

model DictionaryFieldRejection {
    ...Record<never>;
    @maxItems(3) alternatives?: string[] = #[];
    field: "source" | "translation";
    reason: string;
}

model DictionaryFieldRejectionWithFeedback {
    ...Record<never>;
    @maxItems(3) alternatives?: string[] = #[];
    field: "transcription" | "definition" | "example" | "exampleTranslation";
    reason: string;
}

@oneOf
union DictionaryFieldFeedback {
    DictionaryFieldRejection,
    DictionaryFieldRejectionWithFeedback,
}

model DictionaryGenerationCandidate {
    ...Record<never>;
    candidate: ProposedDictionaryCard;
    @maxItems(6) fieldFeedback: DictionaryFieldFeedback[];
    @minValue(0) @maxValue(9999) rowIndex: integer;
    source: string;
    translation: string;
}

model DictionaryGenerationProposalFailure {
    ...Record<never>;
    code: "invalid_term" | "generation_failed";
    input: string;
    message: string;
    retryable: boolean;
    @minValue(0) @maxValue(9999) rowIndex: integer;
    source: string;
    translation: string;
}

model DictionaryGenerationProposal {
    ...Record<never>;
    @maxItems(100) candidates: DictionaryGenerationCandidate[];
    @maxItems(100) failures: DictionaryGenerationProposalFailure[];
    @maxItems(100) warnings: DictionaryGenerationWarning[];
}

union DictionaryGenerationJobState {
    "awaiting-upload",
    "queued",
    "running",
    "review",
    "accepted",
    "discarded",
    "cancelled",
    "failed",
    "expired",
}

model DictionaryImportPairsJob {
    ...Record<never>;
    billing?: DictionaryGenerationBilling;
    cancellationRequested: boolean;
    completedAt: DictionaryTimestamp | null;
    createdAt: DictionaryTimestamp;
    dictionaryId: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    expiresAt: DictionaryTimestamp | null;
    failure: DictionaryGenerationFailure | null;
    format: "import-pairs:v1" | "import-pairs:v2";
    id: Identifier;
    kind: "import-pairs";
    outcome: DictionaryGenerationOutcome | null;
    progress: DictionaryGenerationProgress;
    proposal: DictionaryGenerationProposal | null;
    sourceLanguage: SupportedLanguageTag;
    state: DictionaryGenerationJobState;
    targetLanguage: SupportedLanguageTag;
    updatedAt: DictionaryTimestamp;
}

model QueuedDictionaryImport {
    ...Record<never>;
    dictionary: Dictionary;
    job: DictionaryImportPairsJob;
    mode: "ai";
}

@oneOf
union ImportDictionaryResponse {
    CompletedDictionaryImport,
    QueuedDictionaryImport,
}

@useAuth(bearerAuth)
@post
@route("/dictionary-imports/preview")
op previewDictionaryImport(@body body: PreviewDictionaryImportRequest):
    | PreviewDictionaryImportResponse
    | DictionaryFailures;

@useAuth(bearerAuth)
@post
@route("/dictionary-imports")
op importDictionary(
    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: ImportDictionaryRequest,
): ImportDictionaryResponse | DictionaryFailures;

@format("binary")
scalar DictionaryExportContent extends string;

model DictionaryExportResponse {
    @statusCode status: 200;

    @header("content-type")
    contentType: "text/csv; charset=utf-8" | "text/plain; charset=utf-8";

    @header("cache-control") cacheControl: "private, no-store";

    @header("content-disposition")
    @minLength(1)
    @maxLength(260)
    @pattern("^attachment; filename=\"[A-Za-z0-9._-]+\"$/u")
    contentDisposition: string;

    @header("referrer-policy") referrerPolicy: "no-referrer";
    @header("x-content-type-options") contentTypeOptions: "nosniff";
    @body body: DictionaryExportContent;
}

@useAuth(bearerAuth)
@get
@route("/dictionaries/{dictionaryId}/export")
op exportDictionary(
    @path dictionaryId: Identifier,
    @query format: "quizlet-text" | "quizlet-csv" | "languon-csv:v1",
): DictionaryExportResponse | DictionaryFailures;
