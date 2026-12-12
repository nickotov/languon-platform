import "./dictionary-interchange.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Dictionaries;

model ReadDictionaryGenerationCapabilitiesResponseCardAuthoringGeneration {
    ...Record<never>;
    available: boolean;
}

model ReadDictionaryGenerationCapabilitiesResponse {
    ...Record<never>;
    cardAuthoringGeneration: ReadDictionaryGenerationCapabilitiesResponseCardAuthoringGeneration;
    documentOcr: ReadDictionaryGenerationCapabilitiesResponseCardAuthoringGeneration;
    documentTermsGeneration: ReadDictionaryGenerationCapabilitiesResponseCardAuthoringGeneration;
    importPairsGeneration: ReadDictionaryGenerationCapabilitiesResponseCardAuthoringGeneration;
    pastedTermsGeneration: ReadDictionaryGenerationCapabilitiesResponseCardAuthoringGeneration;
    singleCardGeneration: ReadDictionaryGenerationCapabilitiesResponseCardAuthoringGeneration;
}

model EnqueueDictionaryCardAuthoringUpdateRequest1DraftValues {
    ...Record<never>;
    translation: string | null;
    transcription: string | null;
    definition: string | null;
    example: string | null;
    exampleTranslation: string | null;
}

model EnqueueDictionaryCardAuthoringUpdateRequest1Draft {
    ...Record<never>;
    values: EnqueueDictionaryCardAuthoringUpdateRequest1DraftValues;
    overrides: DictionaryCardOverrides;
}

model EnqueueDictionaryCardAuthoringUpdateRequest1Scope1 {
    ...Record<never>;
    kind: "all";
}

union EnqueueDictionaryCardAuthoringUpdateRequest1Scope2Field {
    "source",
    "translation",
    "transcription",
    "definition",
    "example",
    "exampleTranslation",
}

model EnqueueDictionaryCardAuthoringUpdateRequest1Scope2 {
    ...Record<never>;
    kind: "field";
    field: EnqueueDictionaryCardAuthoringUpdateRequest1Scope2Field;
}

@oneOf
union EnqueueDictionaryCardAuthoringUpdateRequest1Scope {
    EnqueueDictionaryCardAuthoringUpdateRequest1Scope1,
    EnqueueDictionaryCardAuthoringUpdateRequest1Scope2,
}

model EnqueueDictionaryCardAuthoringUpdateRequest1 {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    format: "card-authoring:v2";
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    source: string;
    draft: EnqueueDictionaryCardAuthoringUpdateRequest1Draft;
    scope: EnqueueDictionaryCardAuthoringUpdateRequest1Scope;
    expectedCardVersion: DictionaryVersion;
}

model EnqueueDictionaryCardAuthoringUpdateRequest2Draft {
    ...Record<never>;
    values: EnqueueDictionaryCardAuthoringUpdateRequest1DraftValues;
    overrides: DictionaryCardOverrides;
    translationContext: string | null;
}

model EnqueueDictionaryCardAuthoringUpdateRequest2 {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    format: "card-authoring:v3";
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    source: string;
    draft: EnqueueDictionaryCardAuthoringUpdateRequest2Draft;
    scope: EnqueueDictionaryCardAuthoringUpdateRequest1Scope;
    expectedCardVersion: DictionaryVersion;
}

union EnqueueDictionaryCardAuthoringUpdateRequest {
    EnqueueDictionaryCardAuthoringUpdateRequest1,
    EnqueueDictionaryCardAuthoringUpdateRequest2,
}

model CardAuthoringBilling {
    ...Record<never>;
    chargedCredits: string | null;
    heldCredits: string;
    measurement: "measured" | "estimated" | "unknown" | null;
    state: "held" | "charged" | "released" | "free";
}

model ActiveCardAuthoringProgress {
    @minValue(0) @maxValue(100) percent: integer;
    stage: "queued" | "generating" | "validating";
}

model CardAuthoringJobFields {
    billing?: CardAuthoringBilling;
    cancellationRequested: boolean;
    createdAt: DictionaryTimestamp;
    dictionaryId: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    id: Identifier;
    kind: "card-authoring";
    sourceLanguage: SupportedLanguageTag;
    targetLanguage: SupportedLanguageTag;
    updatedAt: DictionaryTimestamp;
}

model ActiveCardAuthoringV1 {
    ...CardAuthoringJobFields;
    ...Record<never>;
    completedAt: unknown | null;
    expiresAt: unknown | null;
    failure: unknown | null;
    format: "card-authoring:v1";
    outcome: unknown | null;
    progress: ActiveCardAuthoringProgress;
    proposal: unknown | null;
    state: "queued" | "running";
}

model ReviewCardAuthoringProgress {
    percent: 100;
    stage: "review_ready";
}

union ReviewCardAuthoringV1ProposalSuggestionsEntryField {
    "translation",
    "transcription",
    "definition",
    "example",
    "exampleTranslation",
}

model ReviewCardAuthoringV1ProposalSuggestionsEntry {
    ...Record<never>;
    field: ReviewCardAuthoringV1ProposalSuggestionsEntryField;
    id: Identifier;
    value: string;
}

model ReviewCardAuthoringV1Proposal {
    ...Record<never>;
    source: string;
    @maxItems(30) suggestions: ReviewCardAuthoringV1ProposalSuggestionsEntry[];
}

model ReviewCardAuthoringV1 {
    ...CardAuthoringJobFields;
    ...Record<never>;
    completedAt: unknown | null;
    expiresAt: DictionaryTimestamp;
    failure: unknown | null;
    format: "card-authoring:v1";
    outcome: unknown | null;
    progress: ReviewCardAuthoringProgress;
    proposal: ReviewCardAuthoringV1Proposal;
    state: "review";
}

union CardAuthoringFailureCode {
    "provider_unavailable",
    "provider_timeout",
    "provider_rate_limited",
    "invalid_model_output",
    "retry_exhausted",
    "ai_credits_exhausted",
    "internal_error",
    "generation_conflict",
}

model CardAuthoringFailure {
    ...Record<never>;
    code: CardAuthoringFailureCode;
    @minLength(1) @maxLength(500) message: string;
    retryable: boolean;
}

model CardAuthoringOutcome {
    ...Record<never>;
    cardId: Identifier;
    cardVersion: DictionaryVersion;
    dictionaryVersion: DictionaryVersion;
    duplicateSource: boolean;
}

model TerminalCardAuthoringProgress {
    @minValue(0) @maxValue(100) percent: integer;
    stage: "terminal";
}

union TerminalCardAuthoringState {
    "accepted",
    "discarded",
    "cancelled",
    "failed",
    "expired",
}

model TerminalCardAuthoringV1 {
    ...CardAuthoringJobFields;
    ...Record<never>;
    completedAt: DictionaryTimestamp;
    expiresAt: unknown | null;
    failure: CardAuthoringFailure | null;
    format: "card-authoring:v1";
    outcome: CardAuthoringOutcome | null;
    progress: TerminalCardAuthoringProgress;
    proposal: unknown | null;
    state: TerminalCardAuthoringState;
}

model CreateCardAuthoringTarget {
    ...Record<never>;
    kind: "create";
}

model UpdateCardAuthoringTarget {
    ...Record<never>;
    cardId: Identifier;
    expectedCardVersion: DictionaryVersion;
    kind: "update";
}

@oneOf
union CardAuthoringTarget {
    CreateCardAuthoringTarget,
    UpdateCardAuthoringTarget,
}

model ActiveCardAuthoringV2 {
    ...CardAuthoringJobFields;
    ...Record<never>;
    completedAt: unknown | null;
    expiresAt: unknown | null;
    failure: unknown | null;
    format: "card-authoring:v2";
    outcome: unknown | null;
    progress: ActiveCardAuthoringProgress;
    proposal: unknown | null;
    state: "queued" | "running";
    target: CardAuthoringTarget;
}

model UnchangedCardAuthoringSource {
    ...Record<never>;
    kind: "unchanged";
}

model SuggestedCardAuthoringSource {
    ...Record<never>;
    kind: "suggested";
    suggestionId: Identifier;
}

@oneOf
union CardAuthoringSourceResult {
    UnchangedCardAuthoringSource,
    SuggestedCardAuthoringSource,
    unknown | null,
}

model ReviewCardAuthoringV2ProposalSourceSuggestionsEntry {
    ...Record<never>;
    field: "source";
    id: Identifier;
    value: string;
}

model ReviewCardAuthoringV2ProposalSuggestionsEntry {
    ...Record<never>;
    basisSource: string;
    field: ReviewCardAuthoringV1ProposalSuggestionsEntryField;
    id: Identifier;
    value: string;
}

model ReviewCardAuthoringV2Proposal {
    ...Record<never>;
    source: string;
    sourceResult: CardAuthoringSourceResult;
    @maxItems(6)
    sourceSuggestions: ReviewCardAuthoringV2ProposalSourceSuggestionsEntry[];
    @maxItems(30) suggestions: ReviewCardAuthoringV2ProposalSuggestionsEntry[];
}

model ReviewCardAuthoringV2 {
    ...CardAuthoringJobFields;
    ...Record<never>;
    completedAt: unknown | null;
    expiresAt: DictionaryTimestamp;
    failure: unknown | null;
    format: "card-authoring:v2";
    outcome: unknown | null;
    progress: ReviewCardAuthoringProgress;
    proposal: ReviewCardAuthoringV2Proposal;
    state: "review";
    target: CardAuthoringTarget;
}

model TerminalCardAuthoringV2 {
    ...CardAuthoringJobFields;
    ...Record<never>;
    completedAt: DictionaryTimestamp;
    expiresAt: unknown | null;
    failure: CardAuthoringFailure | null;
    format: "card-authoring:v2";
    outcome: CardAuthoringOutcome | null;
    progress: TerminalCardAuthoringProgress;
    proposal: unknown | null;
    state: TerminalCardAuthoringState;
    target: CardAuthoringTarget;
}

model ActiveCardAuthoringV3 {
    ...CardAuthoringJobFields;
    ...Record<never>;
    completedAt: unknown | null;
    expiresAt: unknown | null;
    failure: unknown | null;
    format: "card-authoring:v3";
    outcome: unknown | null;
    progress: ActiveCardAuthoringProgress;
    proposal: unknown | null;
    state: "queued" | "running";
    target: CardAuthoringTarget;
}

model ReviewCardAuthoringV3Proposal {
    ...Record<never>;
    source: string;
    sourceResult: CardAuthoringSourceResult;
    @maxItems(6)
    sourceSuggestions: ReviewCardAuthoringV2ProposalSourceSuggestionsEntry[];
    @maxItems(30) suggestions: ReviewCardAuthoringV2ProposalSuggestionsEntry[];
    translationContext: string | null;
}

model ReviewCardAuthoringV3 {
    ...CardAuthoringJobFields;
    ...Record<never>;
    completedAt: unknown | null;
    expiresAt: DictionaryTimestamp;
    failure: unknown | null;
    format: "card-authoring:v3";
    outcome: unknown | null;
    progress: ReviewCardAuthoringProgress;
    proposal: ReviewCardAuthoringV3Proposal;
    state: "review";
    target: CardAuthoringTarget;
}

model TerminalCardAuthoringV3 {
    ...CardAuthoringJobFields;
    ...Record<never>;
    completedAt: DictionaryTimestamp;
    expiresAt: unknown | null;
    failure: CardAuthoringFailure | null;
    format: "card-authoring:v3";
    outcome: CardAuthoringOutcome | null;
    progress: TerminalCardAuthoringProgress;
    proposal: unknown | null;
    state: TerminalCardAuthoringState;
    target: CardAuthoringTarget;
}

union CardAuthoringJob {
    ActiveCardAuthoringV1,
    ReviewCardAuthoringV1,
    TerminalCardAuthoringV1,
    ActiveCardAuthoringV2,
    ReviewCardAuthoringV2,
    TerminalCardAuthoringV2,
    ActiveCardAuthoringV3,
    ReviewCardAuthoringV3,
    TerminalCardAuthoringV3,
}

model CardAuthoringResponse {
    ...Record<never>;
    job: CardAuthoringJob;
}

model EnqueueDictionaryPastedTermsRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    text: string;
    context?: string | null = null;
}

@format("date-time")
scalar PastedTermsJobCompletedAt extends string;

union PastedTermsJobFailureCode {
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

model PastedTermsJobFailure {
    ...Record<never>;
    code: PastedTermsJobFailureCode;
    message: string;
    retryable: boolean;
}

model PastedTermsJobOutcomeCardsEntry {
    ...Record<never>;
    cardId: Identifier;
    cardVersion: DictionaryVersion;
    @minValue(0) @maxValue(99) rowIndex: integer;
}

@format("uuid")
scalar PastedTermsJobOutcomeWarningsEntryDuplicateCardId extends string;

model PastedTermsJobOutcomeWarningsEntry {
    ...Record<never>;
    code: "duplicate_source";
    duplicateCardId?:
        | PastedTermsJobOutcomeWarningsEntryDuplicateCardId
        | null = null;
    message: string;
    @minValue(0) @maxValue(99) rowIndex: integer;
}

model PastedTermsJobOutcome {
    ...Record<never>;
    @minItems(1) @maxItems(100) cards: PastedTermsJobOutcomeCardsEntry[];
    dictionaryVersion: DictionaryVersion;
    @maxItems(100) warnings?: PastedTermsJobOutcomeWarningsEntry[] = #[];
}

union PastedTermsJobProgressStage {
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

model PastedTermsJobProgress {
    ...Record<never>;
    @minValue(0) @maxValue(100) percent: integer;
    stage: PastedTermsJobProgressStage;
}

model PastedTermsJobProposalCandidatesEntryCandidate {
    ...Record<never>;
    overrides: DictionaryCardOverrides;
    values: DictionaryCardValues;
}

model PastedTermsJobProposalCandidatesEntryFieldFeedbackEntry1 {
    ...Record<never>;
    @maxItems(3) alternatives?: string[] = #[];
    field: "source" | "translation";
    reason: string;
}

model PastedTermsJobProposalCandidatesEntryFieldFeedbackEntry2 {
    ...Record<never>;
    @maxItems(3) alternatives?: string[] = #[];
    field: "transcription" | "definition" | "example" | "exampleTranslation";
    reason: string;
}

@oneOf
union PastedTermsJobProposalCandidatesEntryFieldFeedbackEntry {
    PastedTermsJobProposalCandidatesEntryFieldFeedbackEntry1,
    PastedTermsJobProposalCandidatesEntryFieldFeedbackEntry2,
}

model PastedTermsJobProposalCandidatesEntry {
    ...Record<never>;
    candidate: PastedTermsJobProposalCandidatesEntryCandidate;
    @maxItems(6)
    fieldFeedback: PastedTermsJobProposalCandidatesEntryFieldFeedbackEntry[];
    input: string;
    @minValue(0) @maxValue(99) rowIndex: integer;
}

model PastedTermsJobProposalFailuresEntry {
    ...Record<never>;
    code: "invalid_term" | "generation_failed";
    input: string;
    message: string;
    retryable: boolean;
    @minValue(0) @maxValue(99) rowIndex: integer;
}

model PastedTermsJobProposal {
    ...Record<never>;
    @maxItems(100) candidates: PastedTermsJobProposalCandidatesEntry[];
    @maxItems(100) failures: PastedTermsJobProposalFailuresEntry[];
    @maxItems(100) warnings: PastedTermsJobOutcomeWarningsEntry[];
}

union PastedTermsJobState {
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

model PastedTermsJob {
    ...Record<never>;
    billing?: CardAuthoringBilling;
    cancellationRequested: boolean;
    completedAt: PastedTermsJobCompletedAt | null;
    createdAt: DictionaryTimestamp;
    dictionaryId: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    expiresAt: PastedTermsJobCompletedAt | null;
    failure: PastedTermsJobFailure | null;
    format: "pasted-terms:v1" | "pasted-terms:v2";
    id: Identifier;
    kind: "pasted-terms";
    outcome: PastedTermsJobOutcome | null;
    progress: PastedTermsJobProgress;
    proposal: PastedTermsJobProposal | null;
    sourceLanguage: SupportedLanguageTag;
    state: PastedTermsJobState;
    targetLanguage: SupportedLanguageTag;
    updatedAt: DictionaryTimestamp;
}

model EnqueueDictionaryPastedTermsResponse {
    ...Record<never>;
    job: PastedTermsJob;
}

model EnqueueDictionaryCardAuthoringRequest1 {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    source: string;
    draft: EnqueueDictionaryCardAuthoringUpdateRequest1Draft;
    scope: EnqueueDictionaryCardAuthoringUpdateRequest1Scope1;
}

model EnqueueDictionaryCardAuthoringRequest2 {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    format: "card-authoring:v2";
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    source: string;
    draft: EnqueueDictionaryCardAuthoringUpdateRequest1Draft;
    scope: EnqueueDictionaryCardAuthoringUpdateRequest1Scope;
}

model EnqueueDictionaryCardAuthoringRequest3 {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    format: "card-authoring:v3";
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    source: string;
    draft: EnqueueDictionaryCardAuthoringUpdateRequest2Draft;
    scope: EnqueueDictionaryCardAuthoringUpdateRequest1Scope;
}

union EnqueueDictionaryCardAuthoringRequest {
    EnqueueDictionaryCardAuthoringRequest1,
    EnqueueDictionaryCardAuthoringRequest2,
    EnqueueDictionaryCardAuthoringRequest3,
}

model EnqueueDictionaryCardGenerationRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    expectedCardVersion: DictionaryVersion;
    instruction?: string | null = null;
}

model SingleCardGenerationOriginalSnapshotEffectiveSettings {
    ...Record<never>;
    definitionEnabled: boolean;
    definitionLanguage: "source" | "target";
    exampleEnabled: boolean;
    exampleLanguage: "source" | "target";
    exampleTranslationEnabled: boolean;
    exampleTranslationLanguage: "source" | "target";
    transcriptionCustomLabel: string | null;
    transcriptionEnabled: boolean;
    transcriptionNotation: "ipa" | "romanization" | "custom";
}

model SingleCardGenerationOriginalSnapshot {
    ...Record<never>;
    authorship: "human" | "ai-generated" | "mixed";
    effectiveSettings: SingleCardGenerationOriginalSnapshotEffectiveSettings;
    overrides: DictionaryCardOverrides;
    values: DictionaryCardValues;
}

model SingleCardGenerationOutcome {
    ...Record<never>;
    cardId: Identifier;
    cardVersion: DictionaryVersion;
    dictionaryVersion: DictionaryVersion;
}

model SingleCardGenerationProposal {
    ...Record<never>;
    candidate: PastedTermsJobProposalCandidatesEntryCandidate;
    @maxItems(6)
    fieldFeedback: PastedTermsJobProposalCandidatesEntryFieldFeedbackEntry[];
    @maxItems(10) warnings?: string[] = #[];
}

model SingleCardGeneration {
    ...Record<never>;
    billing?: CardAuthoringBilling;
    cancellationRequested: boolean;
    cardId: Identifier;
    completedAt: PastedTermsJobCompletedAt | null;
    createdAt: DictionaryTimestamp;
    dictionaryId: Identifier;
    expectedCardVersion: DictionaryVersion;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    expiresAt: PastedTermsJobCompletedAt | null;
    failure: PastedTermsJobFailure | null;
    format: "single-card:v1" | "single-card:v2";
    id: Identifier;
    kind: "single-card";
    originalSnapshot: SingleCardGenerationOriginalSnapshot | null;
    outcome: SingleCardGenerationOutcome | null;
    progress: PastedTermsJobProgress;
    proposal: SingleCardGenerationProposal | null;
    sourceLanguage: SupportedLanguageTag;
    state: PastedTermsJobState;
    targetLanguage: SupportedLanguageTag;
    updatedAt: DictionaryTimestamp;
}

model EnqueueDictionaryCardGenerationResponse {
    ...Record<never>;
    job: SingleCardGeneration;
}

model ReadLatestDictionaryCardGenerationResponse {
    ...Record<never>;
    job: SingleCardGeneration | null;
}

model DocumentTermsJob {
    ...Record<never>;
    billing?: CardAuthoringBilling;
    cancellationRequested: boolean;
    completedAt: PastedTermsJobCompletedAt | null;
    createdAt: DictionaryTimestamp;
    dictionaryId: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    expiresAt: PastedTermsJobCompletedAt | null;
    failure: PastedTermsJobFailure | null;
    format: "document-terms:v1" | "document-terms:v2";
    id: Identifier;
    kind: "document-terms";
    outcome: PastedTermsJobOutcome | null;
    progress: PastedTermsJobProgress;
    proposal: PastedTermsJobProposal | null;
    sourceLanguage: SupportedLanguageTag;
    state: PastedTermsJobState;
    targetLanguage: SupportedLanguageTag;
    updatedAt: DictionaryTimestamp;
}

union DictionaryGenerationJob {
    SingleCardGeneration,
    ActiveCardAuthoringV1,
    ReviewCardAuthoringV1,
    TerminalCardAuthoringV1,
    ActiveCardAuthoringV2,
    ReviewCardAuthoringV2,
    TerminalCardAuthoringV2,
    ActiveCardAuthoringV3,
    ReviewCardAuthoringV3,
    TerminalCardAuthoringV3,
    PastedTermsJob,
    DictionaryImportPairsJob,
    DocumentTermsJob,
}

model ReadDictionaryGenerationJobResponse {
    ...Record<never>;
    job: DictionaryGenerationJob;
}

@minValue(0)
@maxValue(99)
scalar RetryDictionaryPastedTermsRequestRowIndexesEntry extends integer;

model RetryDictionaryPastedTermsRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    @minItems(1)
    @maxItems(100)
    rowIndexes: RetryDictionaryPastedTermsRequestRowIndexesEntry[];
}

@minValue(0)
@maxValue(9999)
scalar RetryDictionaryImportPairsRequestRowIndexesEntry extends integer;

model RetryDictionaryImportPairsRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    @minItems(1)
    @maxItems(100)
    rowIndexes: RetryDictionaryImportPairsRequestRowIndexesEntry[];
}

model RetryDictionaryImportPairsResponse {
    ...Record<never>;
    job: DictionaryImportPairsJob;
}

model CancelDictionaryGenerationJobRequest {
    ...Record<never>;
}

model AcceptDictionaryGenerationJobRequest1 {
    ...Record<never>;
    candidate: PastedTermsJobProposalCandidatesEntryCandidate;
}

model AcceptDictionaryGenerationJobRequest2SelectedSuggestionsEntry {
    ...Record<never>;
    field: ReviewCardAuthoringV1ProposalSuggestionsEntryField;
    suggestionId: Identifier;
}

model AcceptDictionaryGenerationJobRequest2 {
    ...Record<never>;
    format: "card-authoring:v1";
    candidate: PastedTermsJobProposalCandidatesEntryCandidate;
    @maxItems(5)
    selectedSuggestions: AcceptDictionaryGenerationJobRequest2SelectedSuggestionsEntry[];
}

model AcceptDictionaryGenerationJobRequest3SelectedSuggestionsEntry {
    ...Record<never>;
    field: EnqueueDictionaryCardAuthoringUpdateRequest1Scope2Field;
    suggestionId: Identifier;
}

model AcceptDictionaryGenerationJobRequest3 {
    ...Record<never>;
    format: "card-authoring:v2";
    candidate: PastedTermsJobProposalCandidatesEntryCandidate;
    @minItems(1)
    @maxItems(6)
    selectedSuggestions: AcceptDictionaryGenerationJobRequest3SelectedSuggestionsEntry[];
}

model AcceptDictionaryGenerationJobRequest4Candidate {
    ...Record<never>;
    values: DictionaryCardValues;
    translationContext: string | null;
    overrides: DictionaryCardOverrides;
}

model AcceptDictionaryGenerationJobRequest4 {
    ...Record<never>;
    format: "card-authoring:v3";
    candidate: AcceptDictionaryGenerationJobRequest4Candidate;
    @minItems(1)
    @maxItems(6)
    selectedSuggestions: AcceptDictionaryGenerationJobRequest3SelectedSuggestionsEntry[];
}

model AcceptDictionaryGenerationJobRequest5SelectedEntry {
    ...Record<never>;
    @minValue(0) @maxValue(99) rowIndex: integer;
    candidate: PastedTermsJobProposalCandidatesEntryCandidate;
}

model AcceptDictionaryGenerationJobRequest5 {
    ...Record<never>;
    format: "pasted-terms:v1" | "pasted-terms:v2";
    @minItems(1)
    @maxItems(100)
    selected: AcceptDictionaryGenerationJobRequest5SelectedEntry[];
}

model AcceptDictionaryGenerationJobRequest6SelectedEntry {
    ...Record<never>;
    @minValue(0) @maxValue(9999) rowIndex: integer;
    candidate: PastedTermsJobProposalCandidatesEntryCandidate;
}

model AcceptDictionaryGenerationJobRequest6 {
    ...Record<never>;
    format: "import-pairs:v1" | "import-pairs:v2";
    @minItems(1)
    @maxItems(100)
    selected: AcceptDictionaryGenerationJobRequest6SelectedEntry[];
}

model AcceptDictionaryGenerationJobRequest7 {
    ...Record<never>;
    format: "document-terms:v1" | "document-terms:v2";
    @minItems(1)
    @maxItems(100)
    selected: AcceptDictionaryGenerationJobRequest5SelectedEntry[];
}

union AcceptDictionaryGenerationJobRequest {
    AcceptDictionaryGenerationJobRequest1,
    AcceptDictionaryGenerationJobRequest2,
    AcceptDictionaryGenerationJobRequest3,
    AcceptDictionaryGenerationJobRequest4,
    AcceptDictionaryGenerationJobRequest5,
    AcceptDictionaryGenerationJobRequest6,
    AcceptDictionaryGenerationJobRequest7,
}

model AcceptDictionaryGenerationJobResponse1 {
    ...Record<never>;
    job: SingleCardGeneration;
    outcome: SingleCardGenerationOutcome;
}

model AcceptDictionaryGenerationJobResponse2 {
    ...Record<never>;
    job: CardAuthoringJob;
    outcome: CardAuthoringOutcome;
}

model AcceptDictionaryGenerationJobResponse3 {
    ...Record<never>;
    job: PastedTermsJob;
    outcome: PastedTermsJobOutcome;
}

model AcceptDictionaryGenerationJobResponse4OutcomeCardsEntry {
    ...Record<never>;
    cardId: Identifier;
    cardVersion: DictionaryVersion;
    @minValue(0) @maxValue(9999) rowIndex: integer;
}

model AcceptDictionaryGenerationJobResponse4OutcomeWarningsEntry {
    ...Record<never>;
    code: "duplicate_source";
    duplicateCardId?:
        | PastedTermsJobOutcomeWarningsEntryDuplicateCardId
        | null = null;
    message: string;
    @minValue(0) @maxValue(9999) rowIndex: integer;
}

model AcceptDictionaryGenerationJobResponse4Outcome {
    ...Record<never>;
    authorship: "mixed";
    @minItems(1)
    @maxItems(100)
    cards: AcceptDictionaryGenerationJobResponse4OutcomeCardsEntry[];
    dictionaryVersion: DictionaryVersion;
    @maxItems(100)
    warnings?: AcceptDictionaryGenerationJobResponse4OutcomeWarningsEntry[] = #[
    ];
}

model AcceptDictionaryGenerationJobResponse4 {
    ...Record<never>;
    job: DictionaryImportPairsJob;
    outcome: AcceptDictionaryGenerationJobResponse4Outcome;
}

model AcceptDictionaryGenerationJobResponse5 {
    ...Record<never>;
    job: DocumentTermsJob;
    outcome: PastedTermsJobOutcome;
}

union AcceptDictionaryGenerationJobResponse {
    AcceptDictionaryGenerationJobResponse1,
    AcceptDictionaryGenerationJobResponse2,
    AcceptDictionaryGenerationJobResponse3,
    AcceptDictionaryGenerationJobResponse4,
    AcceptDictionaryGenerationJobResponse5,
}

model RegenerateDictionaryCardAuthoringRequest1Scope2 {
    ...Record<never>;
    kind: "field";
    field: ReviewCardAuthoringV1ProposalSuggestionsEntryField;
}

@oneOf
union RegenerateDictionaryCardAuthoringRequest1Scope {
    EnqueueDictionaryCardAuthoringUpdateRequest1Scope1,
    RegenerateDictionaryCardAuthoringRequest1Scope2,
}

model RegenerateDictionaryCardAuthoringRequest1 {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    source: string;
    @maxItems(30)
    discardedSuggestionIds: PastedTermsJobOutcomeWarningsEntryDuplicateCardId[];
    format: "card-authoring:v1";
    draft: EnqueueDictionaryCardAuthoringUpdateRequest1Draft;
    scope: RegenerateDictionaryCardAuthoringRequest1Scope;
}

model RegenerateDictionaryCardAuthoringRequest2 {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    source: string;
    @maxItems(36)
    discardedSuggestionIds: PastedTermsJobOutcomeWarningsEntryDuplicateCardId[];
    format: "card-authoring:v2";
    draft: EnqueueDictionaryCardAuthoringUpdateRequest1Draft;
    scope: EnqueueDictionaryCardAuthoringUpdateRequest1Scope;
}

model RegenerateDictionaryCardAuthoringRequest3 {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    source: string;
    @maxItems(36)
    discardedSuggestionIds: PastedTermsJobOutcomeWarningsEntryDuplicateCardId[];
    format: "card-authoring:v3";
    draft: EnqueueDictionaryCardAuthoringUpdateRequest2Draft;
    scope: EnqueueDictionaryCardAuthoringUpdateRequest1Scope;
}

union RegenerateDictionaryCardAuthoringRequest {
    RegenerateDictionaryCardAuthoringRequest1,
    RegenerateDictionaryCardAuthoringRequest2,
    RegenerateDictionaryCardAuthoringRequest3,
}

@tag("Dictionaries")
@useAuth(bearerAuth)
@get
@route("/dictionary-generation-capabilities")
op readDictionaryGenerationCapabilities():
    | JsonResponse<200, ReadDictionaryGenerationCapabilitiesResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/cards/{cardId}/card-authoring-generations")
op enqueueDictionaryCardAuthoringUpdate(
    @path dictionaryId: Identifier,
    @path cardId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: EnqueueDictionaryCardAuthoringUpdateRequest,
):
    | JsonResponse<202, CardAuthoringResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/batch-generations")
op enqueueDictionaryPastedTerms(
    @path dictionaryId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: EnqueueDictionaryPastedTermsRequest,
):
    | JsonResponse<202, EnqueueDictionaryPastedTermsResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/card-authoring-generations")
op enqueueDictionaryCardAuthoring(
    @path dictionaryId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: EnqueueDictionaryCardAuthoringRequest,
):
    | JsonResponse<202, CardAuthoringResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/cards/{cardId}/generations")
op enqueueDictionaryCardGeneration(
    @path dictionaryId: Identifier,
    @path cardId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: EnqueueDictionaryCardGenerationRequest,
):
    | JsonResponse<202, EnqueueDictionaryCardGenerationResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@get
@route("/dictionaries/{dictionaryId}/cards/{cardId}/generations/latest")
op readLatestDictionaryCardGeneration(
    @path dictionaryId: Identifier,
    @path cardId: Identifier,
):
    | JsonResponse<200, ReadLatestDictionaryCardGenerationResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@get
@route("/dictionary-generation-jobs/{jobId}")
op readDictionaryGenerationJob(@path jobId: Identifier):
    | JsonResponse<200, ReadDictionaryGenerationJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionary-generation-jobs/{jobId}/retry-pasted-terms")
op retryDictionaryPastedTerms(
    @path jobId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: RetryDictionaryPastedTermsRequest,
):
    | JsonResponse<202, EnqueueDictionaryPastedTermsResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionary-generation-jobs/{jobId}/retry-document-terms")
op retryDictionaryDocumentTerms(
    @path jobId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: RetryDictionaryPastedTermsRequest,
):
    | JsonResponse<202, EnqueueDictionaryPastedTermsResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionary-generation-jobs/{jobId}/retry-import-pairs")
op retryDictionaryImportPairs(
    @path jobId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: RetryDictionaryImportPairsRequest,
):
    | JsonResponse<202, RetryDictionaryImportPairsResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionary-generation-jobs/{jobId}/cancel")
op cancelDictionaryGenerationJob(
    @path jobId: Identifier,
    @body body: CancelDictionaryGenerationJobRequest,
):
    | JsonResponse<200, ReadDictionaryGenerationJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionary-generation-jobs/{jobId}/discard")
op discardDictionaryGenerationJob(
    @path jobId: Identifier,
    @body body: CancelDictionaryGenerationJobRequest,
):
    | JsonResponse<200, ReadDictionaryGenerationJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionary-generation-jobs/{jobId}/accept")
op acceptDictionaryGenerationJob(
    @path jobId: Identifier,
    @body body: AcceptDictionaryGenerationJobRequest,
):
    | JsonResponse<200, AcceptDictionaryGenerationJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionary-generation-jobs/{jobId}/regenerate")
op regenerateDictionaryGenerationJob(
    @path jobId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: EnqueueDictionaryCardGenerationRequest,
):
    | JsonResponse<202, ReadDictionaryGenerationJobResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionary-generation-jobs/{jobId}/regenerate-card-authoring")
op regenerateDictionaryCardAuthoring(
    @path jobId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: RegenerateDictionaryCardAuthoringRequest,
):
    | JsonResponse<202, CardAuthoringResponse>
    | JsonResponse<
          400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
          DictionaryErrorResponse
      >;
