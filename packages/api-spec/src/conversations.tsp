import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Conversations;

alias ConversationFailures = JsonResponse<
    400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
    ConversationErrorResponse
>;

union EffectiveConversationPreferencesPortraitInheritedFieldsEntry {
    "replyLanguage",
    "tone",
    "explanationLevel",
    "detail",
    "wording",
    "approach",
}

model EffectiveConversationPreferencesPortrait {
    ...Record<never>;
    enabled: boolean;
    @maxItems(6)
    inheritedFields: EffectiveConversationPreferencesPortraitInheritedFieldsEntry[];
}

@minLength(2)
@maxLength(35)
@pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
scalar EffectiveConversationPreferencesReplyLanguage2 extends string;

union EffectiveConversationPreferencesReplyLanguage {
    "auto",
    EffectiveConversationPreferencesReplyLanguage2,
}

model EffectiveConversationPreferences {
    ...Record<never>;
    approach?: "examples-first" | "theory-first" | "balanced";
    detail?: "concise" | "detailed";
    explanationLevel?: "auto" | "beginner" | "detailed" = "auto";
    mode?: "auto" | "explain" | "correct" | "practice" = "auto";
    portrait?: EffectiveConversationPreferencesPortrait;
    replyLanguage?: EffectiveConversationPreferencesReplyLanguage = "auto";
    tone?: "neutral" | "conversational" | "academic" = "neutral";
    wording?: "simple" | "balanced" | "academic";
}

model ConversationPreferenceOrigins {
    ...Record<never>;
    approach?: "manual" | "portrait";
    detail?: "manual" | "portrait";
    explanationLevel: "manual" | "portrait";
    replyLanguage: "manual" | "portrait";
    tone: "manual" | "portrait";
    wording?: "manual" | "portrait";
}

model ConversationSource {
    ...Record<never>;
    id: Identifier;
    kind: "dictionary" | "text" | "knowledge";
    shareKind?: "text" | "folder" | "knowledge" | "workbook";

    @minLength(1)
    @maxLength(200)
    @pattern("^[A-Za-z0-9_-]+$/u")
    shareLocator?: string;

    view?: "saved";
}

@maxLength(200)
scalar ConversationTitle extends string;

model Conversation {
    ...Record<never>;
    @format("date-time") createdAt: string;
    effectivePreferences?: EffectiveConversationPreferences;
    id: Identifier;
    preferenceOrigins?: ConversationPreferenceOrigins;
    preferences: EffectiveConversationPreferences;
    source: ConversationSource;
    title: ConversationTitle | null;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model ListConversationsResponse {
    conversations: Conversation[];
}

model ConversationActionQuote {
    ...Record<never>;
    @minValue(1) @maxValue(10000) approximateOutputTokens: integer;
    @format("date-time") expiresAt: string;
    id: Identifier;
    @pattern("^(0|[1-9][0-9]*)(\\.[0-9]{1,3})?$/u") maximumCredits: string;
    scope?: "lesson-if-planned" | "listening-lesson";
}

model ConversationErrorDetails {
    quote: ConversationActionQuote;
}

model ConversationError {
    code: string;
    details?: ConversationErrorDetails;
    message: string;
    requestId: string;
}

model ConversationErrorResponse {
    error: ConversationError;
}

model CreateConversationRequest {
    ...Record<never>;
    source: ConversationSource;
    preferences?: EffectiveConversationPreferences;
}

model CreateConversationResponse {
    conversation: Conversation;
}

model ConversationDraftContentBody {
    ...Record<never>;
    document: unknown;
    schemaVersion: 2;
}

union ConversationDraftContentCategoriesEntry {
    "grammar",
    "vocabulary",
    "usage",
    "pronunciation",
    "etymology",
    "culture",
    "learning-tips",
}

model ConversationDraftContent {
    ...Record<never>;
    body: ConversationDraftContentBody;
    @maxItems(7) categories: ConversationDraftContentCategoriesEntry[];
    explanationLanguage: EffectiveConversationPreferencesReplyLanguage2 | null;
    studiedLanguage: EffectiveConversationPreferencesReplyLanguage2 | null;
    @maxLength(1000) summary: string;
    @minLength(1) @maxLength(200) title: string;
}

@minValueExclusive(0)
scalar ConversationDraftExpectedNoteVersion extends integer;

@format("uuid")
scalar ConversationDraftTargetNoteId extends string;

model ConversationDraft {
    ...Record<never>;
    content: ConversationDraftContent;
    conversationId: Identifier;
    @format("date-time") createdAt: string;
    expectedNoteVersion: ConversationDraftExpectedNoteVersion | null;
    id: Identifier;
    targetNoteId: ConversationDraftTargetNoteId | null;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model ConversationMessageAttachmentsEntry1 {
    ...Record<never>;
    @minLength(1) @maxLength(160000) content: string;
    id: Identifier;
    kind?: "text";
    @minLength(1) @maxLength(200) label: string;
}

model ConversationMessageAttachmentsEntry2 {
    ...Record<never>;
    @minLength(1) @maxLength(160000) content: string;
    id: Identifier;
    kind: "text-reference";
    @minLength(1) @maxLength(200) label: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    sourceLanguage?: string;

    @minLength(0) @maxLength(160000) translation?: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    translationLanguage?: string;
}

@maxLength(8000)
scalar ConversationMessageAttachmentsEntry3CardDefinition extends string;

model ConversationMessageAttachmentsEntry3Card {
    ...Record<never>;
    definition?: ConversationMessageAttachmentsEntry3CardDefinition | null;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    definitionLanguage?: string;

    example?: ConversationMessageAttachmentsEntry3CardDefinition | null;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    exampleLanguage?: string;

    exampleTranslation?:
        | ConversationMessageAttachmentsEntry3CardDefinition
        | null;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    exampleTranslationLanguage?: string;

    @minLength(1) @maxLength(8000) source: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    sourceLanguage: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    targetLanguage: string;

    transcription?: ConversationMessageAttachmentsEntry3CardDefinition | null;
    transcriptionCustomLabel?: ConversationTitle | null;
    transcriptionNotation?: "ipa" | "romanization" | "custom";
    @minLength(1) @maxLength(8000) translation: string;
}

model ConversationMessageAttachmentsEntry3 {
    ...Record<never>;
    card: ConversationMessageAttachmentsEntry3Card;
    @minLength(1) @maxLength(160000) content: string;
    id: Identifier;
    kind: "dictionary-card";
    @minLength(1) @maxLength(200) label: string;
}

@oneOf
union ConversationMessageAttachmentsEntry {
    ConversationMessageAttachmentsEntry1,
    ConversationMessageAttachmentsEntry2,
    ConversationMessageAttachmentsEntry3,
}

model ConversationMessageEditorTarget {
    ...Record<never>;
    @pattern("^[a-f0-9]{64}$/u") documentHash: string;
    @minValue(0) from: integer;
    @maxLength(160000) originalText: string;
    proposalMode?: "insert" | "append" | "replace";
    @minValue(0) to: integer;
}

union ConversationMessagePromptMentionsEntry1ActivityId {
    "V01",
    "V02",
    "V03",
    "V05",
    "V06",
    "V07",
    "G01",
    "G02",
    "G03",
    "G04",
    "G06",
    "G07",
    "R01",
    "R02",
    "R03",
    "R04",
    "R08",
    "R09",
    "W01",
    "L01",
    "L02",
    "L04",
}

model ConversationMessagePromptMentionsEntry1 {
    ...Record<never>;
    activityId: ConversationMessagePromptMentionsEntry1ActivityId;
    catalogVersion: 1;
    @minValueExclusive(0) @maxValue(20000) end: integer;
    kind: "exercise";
    @minValue(0) @maxValue(20000) start: integer;
}

model ConversationMessagePromptMentionsEntry2 {
    ...Record<never>;
    blockId: Identifier;
    @minValueExclusive(0) @maxValue(20000) end: integer;
    kind: "block";
    @minValue(0) @maxValue(20000) start: integer;
}

model ConversationMessagePromptMentionsEntry3 {
    ...Record<never>;
    blockId: Identifier;
    @minValueExclusive(0) @maxValue(20000) end: integer;
    kind: "proposal-block";
    proposalId: Identifier;
    @minValue(0) @maxValue(20000) start: integer;
}

@oneOf
union ConversationMessagePromptMentionsEntry {
    ConversationMessagePromptMentionsEntry1,
    ConversationMessagePromptMentionsEntry2,
    ConversationMessagePromptMentionsEntry3,
}

union ConversationMessageResponseMetadataKind {
    "conversation",
    "learning-explanation",
    "clarification",
    "generation",
    "revision",
    "limitation",
}

@minLength(1)
@maxLength(240)
scalar ConversationMessageResponseMetadataReadingChoicesEntry extends string;

model ConversationMessageResponseMetadata {
    ...Record<never>;
    chooseBlock?: true;
    documentUse: boolean;
    kind: ConversationMessageResponseMetadataKind;
    @minItems(2)
    @maxItems(8)
    readingChoices?: ConversationMessageResponseMetadataReadingChoicesEntry[];
}

@maxLength(100)
scalar ConversationMessageSourceVersion extends string;

union ConversationMessageToolCallsEntryName {
    "read_source_context",
    "propose_knowledge_note",
    "propose_learning_content",
    "propose_dictionary_snippet",
    "read_dictionary_snippet",
}

model ConversationMessageToolCallsEntry {
    ...Record<never>;
    @minLength(1) @maxLength(200) id: string;
    name: ConversationMessageToolCallsEntryName;
    state: "running" | "succeeded" | "failed";
}

model ConversationMessage {
    ...Record<never>;
    attachments: ConversationMessageAttachmentsEntry[];
    @maxItems(8) blockReferences?: ConversationDraftTargetNoteId[];
    @maxLength(160000) content: string;
    conversationId: Identifier;
    @format("date-time") createdAt: string;
    editorTarget?: ConversationMessageEditorTarget;
    id: Identifier;
    @maxItems(64) promptMentions?: ConversationMessagePromptMentionsEntry[];
    responseMetadata?: ConversationMessageResponseMetadata;
    role: "user" | "assistant";
    sourceProvenance: "saved" | "draft";
    sourceVersion: ConversationMessageSourceVersion | null;
    status: "complete" | "streaming" | "incomplete";
    @maxItems(16) toolCalls?: ConversationMessageToolCallsEntry[] = #[];
    turnId: ConversationDraftTargetNoteId | null;
}

@pattern("^(0|[1-9][0-9]*)(\\.[0-9]{1,3})?$/u")
scalar ConversationTurnBillingChargedCredits extends string;

model ConversationTurnBilling {
    ...Record<never>;
    chargedCredits: ConversationTurnBillingChargedCredits | null;
    @pattern("^(0|[1-9][0-9]*)(\\.[0-9]{1,3})?$/u") heldCredits: string;
    measurement: "measured" | "estimated" | "unknown" | null;
    state: "held" | "charged" | "released" | "free";
}

union ConversationTurnStatus {
    "queued",
    "running",
    "succeeded",
    "failed",
    "cancelled",
}

model ConversationTurnUsage {
    ...Record<never>;
    @pattern("^(0|[1-9][0-9]*)(\\.[0-9]{1,3})?$/u") chargedCredits: string;
    estimated: boolean;
    @minValue(0) inputTokens: integer;
    @minValue(0) outputTokens: integer;
}

model ConversationTurn {
    ...Record<never>;
    billing?: ConversationTurnBilling;
    conversationId: Identifier;
    @format("date-time") createdAt: string;
    failureCode: ConversationMessageSourceVersion | null;
    generationRunId?: Identifier;
    id: Identifier;
    modelId: unknown | null;
    outputLimitReached?: boolean;
    status: ConversationTurnStatus;
    @format("date-time") updatedAt: string;
    usage: ConversationTurnUsage;
}

model GetConversationResponse {
    ...Record<never>;
    conversation: Conversation;
    drafts: ConversationDraft[];
    messages: ConversationMessage[];
    turns: ConversationTurn[];
}

model UpdateConversationRequest {
    ...Record<never>;
    preferences?: EffectiveConversationPreferences;
    @minLength(1) @maxLength(200) title?: string;
}

model DeleteConversationResponse {
    deleted: true;
}

model SubmitConversationTurnRequestExerciseRequestActivitiesEntry {
    ...Record<never>;
    activityId: ConversationMessagePromptMentionsEntry1ActivityId;
    @minValue(1) @maxValue(25) count: integer;
}

model SubmitConversationTurnRequestExerciseRequest {
    ...Record<never>;
    mode: "automatic" | "selected";
    @minValue(1) @maxValue(25) count: integer;
    @minItems(1)
    @maxItems(22)
    activities?: SubmitConversationTurnRequestExerciseRequestActivitiesEntry[];

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    language: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    explanationLanguage: string;

    difficulty: "beginner" | "intermediate" | "advanced";
}

model SubmitConversationTurnRequestEditorContextWorkingBranch {
    ...Record<never>;
    id: Identifier;
    @minValueExclusive(0) version: integer;
}

model SubmitConversationTurnRequestEditorContextEditorTarget {
    ...Record<never>;
    @minValue(0) from: integer;
    @minValue(0) to: integer;
    @maxLength(160000) originalText: string;
    @pattern("^[a-f0-9]{64}$/u") documentHash: string;
}

model SubmitConversationTurnRequestEditorContextProposalTarget {
    ...Record<never>;
    @minValue(0) from: integer;
    @minValue(0) to: integer;
    @maxLength(160000) originalText: string;
    @pattern("^[a-f0-9]{64}$/u") documentHash: string;
    mode: "insert" | "append" | "replace";
}

model SubmitConversationTurnRequestEditorContext {
    ...Record<never>;
    @maxLength(160000) content: string;
    @maxLength(160000) selectedText?: string;
    workingBranch?: SubmitConversationTurnRequestEditorContextWorkingBranch;
    editorTarget: SubmitConversationTurnRequestEditorContextEditorTarget;
    proposalTarget?: SubmitConversationTurnRequestEditorContextProposalTarget;
}

model SubmitConversationTurnRequestDraftContext {
    ...Record<never>;
    @maxLength(80000) content: string;
}

model SubmitConversationTurnRequest {
    ...Record<never>;
    requestId: Identifier;
    exerciseRequest?: SubmitConversationTurnRequestExerciseRequest;
    @maxItems(64) promptMentions?: ConversationMessagePromptMentionsEntry[];
    confirmedQuoteId?: Identifier;
    @minLength(1) @maxLength(20000) content: string;
    attachments?: ConversationMessageAttachmentsEntry[] = #[];
    @maxItems(8) blockReferences?: ConversationDraftTargetNoteId[];
    editorContext?: SubmitConversationTurnRequestEditorContext;
    draftContext?: SubmitConversationTurnRequestDraftContext;
    retryOf?: Identifier;
}

model SubmitConversationTurnResponse {
    turn: ConversationTurn;
}

model GetConversationContextResponse {
    material: ConversationMessageAttachmentsEntry[];
    total: numeric;
}

model ListConversationReferencesResponseReferencesEntry {
    hasTranslation: boolean;
    id: Identifier;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    sourceLanguage: string;

    @minLength(1) @maxLength(200) title: string;
    translationLanguage: EffectiveConversationPreferencesReplyLanguage2 | null;
}

model ListConversationReferencesResponse {
    references: ListConversationReferencesResponseReferencesEntry[];
}

model GetConversationReferenceResponseReference {
    content: string;
    hasTranslation: boolean;
    id: Identifier;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    sourceLanguage: string;

    @minLength(1) @maxLength(200) title: string;
    translation: string | null;
    translationLanguage: EffectiveConversationPreferencesReplyLanguage2 | null;
}

model GetConversationReferenceResponse {
    reference: GetConversationReferenceResponseReference;
}

model GetConversationSettingsResponse {
    preferences: EffectiveConversationPreferences;
}

model UpdateConversationDraftRequest {
    ...Record<never>;
    @minValueExclusive(0) expectedVersion: integer;
    content: ConversationDraftContent;
}

model UpdateConversationDraftResponse {
    draft: ConversationDraft;
}

model PublishConversationDraftRequest {
    ...Record<never>;
    operationId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
    mode: "new" | "update";
    @minValueExclusive(0) expectedNoteVersion?: integer;
}

model PublishConversationDraftResponseNote {
    ...Record<never>;
    body: ConversationDraftContentBody;
    @maxItems(7) categories: ConversationDraftContentCategoriesEntry[];
    @format("date-time") createdAt: string;
    explanationLanguage: EffectiveConversationPreferencesReplyLanguage2 | null;
    id: Identifier;
    studiedLanguage: EffectiveConversationPreferencesReplyLanguage2 | null;
    @maxLength(1000) summary: string;
    @minLength(1) @maxLength(200) title: string;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model PublishConversationDraftResponse {
    note: PublishConversationDraftResponseNote;
}

model ConversationGenerationRunAutomation {
    ...Record<never>;
    enabled: boolean;
    @pattern("^(0|[1-9][0-9]*)(\\.[0-9]{1,3})?$/u") maximumCredits: string;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    recoveringTaskId?: string;

    @pattern("^(0|[1-9][0-9]*)(\\.[0-9]{1,3})?$/u") remainingCredits: string;
    @format("date-time") retryAt?: string;
}

union ConversationGenerationRunFailureAdmissionReason {
    "context-too-large",
    "allowance-required",
    "authority-expired",
    "speech-voice-unavailable",
    "speech-decoder-unavailable",
    "recording-too-long",
    "stage-limit",
    "balance",
    "capacity",
    "provider-capacity",
    "operator-capacity",
    "response-active",
    "configuration",
    "source-unavailable",
    "source-changed",
    "conflict",
    "unknown",
}

union ConversationGenerationRunFailureCode {
    "output-limit",
    "schema-invalid",
    "content-invalid",
    "transport",
    "rate-limited",
    "admission-blocked",
    "provider-rejected",
    "provider-outcome-unknown",
    "interrupted",
    "publication",
    "unknown",
}

union ConversationGenerationRunFailureFinishReason {
    "stop",
    "length",
    "tool-calls",
    "content-filter",
    "error",
    "other",
    "unknown",
}

union ConversationGenerationRunFailureInvariant {
    "distinct-question",
    "distinct-term",
    "requested-words",
    "required-block-count",
    "activity-allocation",
    "passage-evidence",
    "target-language-use",
    "distinct-choice",
    "checking-key",
    "source-prerequisite",
}

@minLength(1)
@maxLength(200)
scalar ConversationGenerationRunFailurePathsEntry extends string;

union ConversationGenerationRunFailurePhase {
    "dispatch",
    "decode",
    "validation",
    "receipt",
    "checkpoint",
}

model ConversationGenerationRunFailure {
    ...Record<never>;
    admissionReason?: ConversationGenerationRunFailureAdmissionReason;
    code: ConversationGenerationRunFailureCode;
    finishReason?: ConversationGenerationRunFailureFinishReason;
    invariant?: ConversationGenerationRunFailureInvariant;
    @maxItems(8) paths?: ConversationGenerationRunFailurePathsEntry[];
    phase?: ConversationGenerationRunFailurePhase;
    recoveryExhausted?: true;
    referenceId?: Identifier;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    taskId?: string;
}

union ConversationGenerationRunPauseReason {
    "budget",
    "recording-confirmation",
    "technical-failure",
    "interrupted",
    "stopped",
    "source-changed",
}

model ConversationGenerationRunRecordingApprovalQuote {
    ...Record<never>;
    @minValue(1) @maxValue(10000) approximateOutputTokens: integer;
    @format("date-time") expiresAt: string;
    id: Identifier;
    @pattern("^(0|[1-9][0-9]*)(\\.[0-9]{1,3})?$/u") maximumCredits: string;
    scope: "listening-lesson";
}

model ConversationGenerationRunRecordingApproval {
    ...Record<never>;
    quote: ConversationGenerationRunRecordingApprovalQuote;
    requestId: Identifier;
}

union ConversationGenerationRunTasksEntryKind {
    "prose",
    "vocabulary",
    "grammar",
    "bilingual-text",
    "exercises",
    "audio",
}

model ConversationGenerationRunTasksEntry {
    ...Record<never>;
    @minValue(0) @maxValue(200) completedUnitCount?: integer;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    id: string;

    kind: ConversationGenerationRunTasksEntryKind;
    @minLength(1) @maxLength(200) label: string;
    status: "pending" | "running" | "completed" | "failed";
    @minValue(1) @maxValue(200) totalUnitCount?: integer;
}

model ConversationGenerationRun {
    ...Record<never>;
    activeTurnId: ConversationDraftTargetNoteId | null;
    automation?: ConversationGenerationRunAutomation;
    canRetryRemainingTranslation?: true;
    @pattern("^(0|[1-9][0-9]*)(\\.[0-9]{1,3})?$/u") chargedCredits: string;
    @minValue(0) @maxValue(8) completedTaskCount: integer;
    conversationId: Identifier;
    @format("date-time") createdAt: string;
    failure?: ConversationGenerationRunFailure;
    id: Identifier;
    lastCommandRequestId?: Identifier;
    noteId: Identifier;
    pauseReason?: ConversationGenerationRunPauseReason;
    proposalId: ConversationDraftTargetNoteId | null;
    recordingApproval?: ConversationGenerationRunRecordingApproval;
    @minValueExclusive(0) revision: integer;
    state: "running" | "paused" | "completed" | "discarded";
    @minItems(1) @maxItems(8) tasks: ConversationGenerationRunTasksEntry[];
    @minValue(1) @maxValue(8) totalTaskCount: integer;
    uncertainTurnId?: Identifier;
    @format("date-time") updatedAt: string;
}

model ListConversationGenerationRunsResponse {
    ...Record<never>;
    @maxItems(100) runs: ConversationGenerationRun[];
}

@minLength(1)
@maxLength(80)
@pattern("^[A-Za-z0-9_-]+$/u")
scalar ConversationGenerationRunDetailPlanOutputOrderEntry extends string;

model ConversationGenerationRunDetailPlanSourcesEntryReference1 {
    ...Record<never>;
    blockId: Identifier;
    kind: "block";
}

model ConversationGenerationRunDetailPlanSourcesEntryReference2 {
    ...Record<never>;
    kind: "selection";
}

model ConversationGenerationRunDetailPlanSourcesEntryReference3 {
    ...Record<never>;
    kind: "provided-text";
    materialId: Identifier;
}

model ConversationGenerationRunDetailPlanSourcesEntryReference4 {
    ...Record<never>;
    blockId: Identifier;
    kind: "proposal";
    proposalId: Identifier;
}

@oneOf
union ConversationGenerationRunDetailPlanSourcesEntryReference {
    ConversationGenerationRunDetailPlanSourcesEntryReference1,
    ConversationGenerationRunDetailPlanSourcesEntryReference2,
    ConversationGenerationRunDetailPlanSourcesEntryReference3,
    ConversationGenerationRunDetailPlanSourcesEntryReference4,
}

model ConversationGenerationRunDetailPlanSourcesEntry {
    ...Record<never>;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    id: string;

    kind: "text" | "audio" | "vocabulary" | "grammar";
    reference: ConversationGenerationRunDetailPlanSourcesEntryReference;
}

model ConversationGenerationRunDetailPlanTasksEntry1InputsEntry1 {
    ...Record<never>;
    kind: "source";

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    sourceId: string;
}

model ConversationGenerationRunDetailPlanTasksEntry1InputsEntry2 {
    ...Record<never>;
    kind: "task";

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    taskId: string;
}

@oneOf
union ConversationGenerationRunDetailPlanTasksEntry1InputsEntry {
    ConversationGenerationRunDetailPlanTasksEntry1InputsEntry1,
    ConversationGenerationRunDetailPlanTasksEntry1InputsEntry2,
}

union ConversationGenerationRunDetailPlanTasksEntry1SpeakerCount {
    1,
    2,
}

model ConversationGenerationRunDetailPlanTasksEntry1 {
    ...Record<never>;
    @minLength(1) @maxLength(100) difficulty?: string;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    id: string;

    @maxItems(8)
    inputs: ConversationGenerationRunDetailPlanTasksEntry1InputsEntry[];
    @minLength(1) @maxLength(4000) instruction: string;
    kind: "audio";

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    language: string;

    @minValueExclusive(0) @maxValue(120) maxDurationSeconds?: integer;
    @minLength(1) @maxLength(40000) sourceText?: string;
    speakerCount: ConversationGenerationRunDetailPlanTasksEntry1SpeakerCount;
}

model ConversationGenerationRunDetailPlanTasksEntry2 {
    ...Record<never>;
    @minLength(1) @maxLength(100) difficulty?: string;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    id: string;

    @maxItems(8)
    inputs: ConversationGenerationRunDetailPlanTasksEntry1InputsEntry[];
    @minLength(1) @maxLength(4000) instruction: string;
    kind: "prose";

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    language: string;

    @minLength(1) @maxLength(40000) sourceText?: string;
    @minValue(1) @maxValue(1200) targetWords?: integer;
}

@minLength(1)
@maxLength(500)
scalar ConversationGenerationRunDetailPlanTasksEntry3WordsEntry extends string;

model ConversationGenerationRunDetailPlanTasksEntry3 {
    ...Record<never>;
    @minValue(1) @maxValue(200) count: integer;
    @minLength(1) @maxLength(100) difficulty?: string;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    id: string;

    @maxItems(8)
    inputs: ConversationGenerationRunDetailPlanTasksEntry1InputsEntry[];
    @minLength(1) @maxLength(4000) instruction: string;
    kind: "vocabulary";

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    language: string;

    @minLength(1) @maxLength(40000) sourceText?: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    translationLanguage: string;

    vocabularyEdit?: "translate";
    @minItems(1)
    @maxItems(200)
    words?: ConversationGenerationRunDetailPlanTasksEntry3WordsEntry[];
}

model ConversationGenerationRunDetailPlanTasksEntry4 {
    ...Record<never>;
    @minLength(1) @maxLength(100) difficulty?: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    explanationLanguage: string;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    id: string;

    @maxItems(8)
    inputs: ConversationGenerationRunDetailPlanTasksEntry1InputsEntry[];
    @minLength(1) @maxLength(4000) instruction: string;
    kind: "grammar";

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    language: string;

    @minLength(1) @maxLength(40000) sourceText?: string;
}

model ConversationGenerationRunDetailPlanTasksEntry5 {
    ...Record<never>;
    @minLength(1) @maxLength(100) difficulty?: string;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    id: string;

    @maxItems(8)
    inputs: ConversationGenerationRunDetailPlanTasksEntry1InputsEntry[];
    @minLength(1) @maxLength(4000) instruction: string;
    kind: "bilingual-text";

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    language: string;

    @minLength(1) @maxLength(40000) sourceText?: string;
    @minValue(1) @maxValue(1200) targetWords?: integer;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    translationLanguage: string;
}

model ConversationGenerationRunDetailPlanTasksEntry6 {
    ...Record<never>;
    @minItems(1)
    @maxItems(22)
    activities: SubmitConversationTurnRequestExerciseRequestActivitiesEntry[];
    @minLength(1) @maxLength(100) difficulty?: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    explanationLanguage: string;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    id: string;

    @maxItems(8)
    inputs: ConversationGenerationRunDetailPlanTasksEntry1InputsEntry[];
    @minLength(1) @maxLength(4000) instruction: string;
    kind: "exercises";

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    language: string;
}

@oneOf
union ConversationGenerationRunDetailPlanTasksEntry {
    ConversationGenerationRunDetailPlanTasksEntry1,
    ConversationGenerationRunDetailPlanTasksEntry2,
    ConversationGenerationRunDetailPlanTasksEntry3,
    ConversationGenerationRunDetailPlanTasksEntry4,
    ConversationGenerationRunDetailPlanTasksEntry5,
    ConversationGenerationRunDetailPlanTasksEntry6,
}

model ConversationGenerationRunDetailPlan {
    ...Record<never>;
    @minItems(1)
    @maxItems(8)
    outputOrder: ConversationGenerationRunDetailPlanOutputOrderEntry[];

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    replyLanguage: string;

    schemaVersion: 1;
    @maxItems(32) sources: ConversationGenerationRunDetailPlanSourcesEntry[];
    @minItems(1)
    @maxItems(8)
    tasks: ConversationGenerationRunDetailPlanTasksEntry[];
}

model ConversationGenerationRunDetailRevisionCandidate {
    ...Record<never>;
    @maxItems(8)
    addedTaskIds: ConversationGenerationRunDetailPlanOutputOrderEntry[];
    @minValueExclusive(0) baseRevision: integer;
    @maxItems(8)
    changedTaskIds: ConversationGenerationRunDetailPlanOutputOrderEntry[];
    id: Identifier;
    @maxItems(8)
    keptTaskIds: ConversationGenerationRunDetailPlanOutputOrderEntry[];
    plan: ConversationGenerationRunDetailPlan;
    @maxItems(8)
    removedTaskIds: ConversationGenerationRunDetailPlanOutputOrderEntry[];
}

model ConversationGenerationRunDetail {
    ...Record<never>;
    plan?: ConversationGenerationRunDetailPlan;
    revisionCandidate?: ConversationGenerationRunDetailRevisionCandidate;
    run: ConversationGenerationRun;
}

model ContinueConversationGenerationRunRequest {
    ...Record<never>;
    requestId: Identifier;
    @minValueExclusive(0) expectedRevision: integer;
    acknowledgedUncertainTurnId?: Identifier;
    confirmedQuoteId?: Identifier;
    sourceChoice?: "keep-snapshot" | "refresh";
}

model ReviseConversationGenerationRunRequest {
    ...Record<never>;
    requestId: Identifier;
    @minValueExclusive(0) expectedRevision: integer;
    @minLength(1) @maxLength(4000) instruction: string;
    acknowledgedUncertainTurnId?: Identifier;
    confirmedQuoteId?: Identifier;
}

model ApplyConversationGenerationRevisionRequest {
    ...Record<never>;
    requestId: Identifier;
    @minValueExclusive(0) expectedRevision: integer;
    candidateId: Identifier;
}

model ResolveConversationGenerationSourceRequest {
    ...Record<never>;
    requestId: Identifier;
    @minValueExclusive(0) expectedRevision: integer;
    choice: "keep-snapshot" | "refresh";

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    sourceId?: string;

    editorContext?: SubmitConversationTurnRequestEditorContext;
}

model StopConversationGenerationRunRequest {
    ...Record<never>;
    requestId: Identifier;
    @minValueExclusive(0) expectedRevision: integer;
}

model PreviewConversationGenerationRunResponsePartsEntry {
    ...Record<never>;
    body: ConversationDraftContentBody;
    complete: boolean;
    @minValue(1) @maxValue(200) completedUnitCount: integer;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    taskId: string;

    @minValue(1) @maxValue(200) totalUnitCount: integer;
}

model PreviewConversationGenerationRunResponse {
    ...Record<never>;
    @maxItems(25) dependencies?: unknown[];
    @maxItems(8) parts: PreviewConversationGenerationRunResponsePartsEntry[];
    @minValueExclusive(0) revision: integer;
    runId: Identifier;
}

model PreviewConversationGenerationRunErrorResponseError {
    code: string;
    message: string;
    requestId: string;
}

model PreviewConversationGenerationRunErrorResponse {
    error: PreviewConversationGenerationRunErrorResponseError;
}

@format("date-time")
scalar ConversationContentProposalAppliedAt extends string;

model ConversationContentProposalLessonPartsEntry {
    ...Record<never>;
    kind: ConversationGenerationRunTasksEntryKind;
    @minValueExclusive(0) nodeCount: integer;
    present: boolean;
    @minValue(0) startIndex: integer;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    taskId: string;
}

model ConversationContentProposalParentBlock {
    ...Record<never>;
    blockId: Identifier;
    proposalId: Identifier;
}

model ConversationContentProposalTarget {
    ...Record<never>;
    @pattern("^[a-f0-9]{64}$/u") blockHash: string;
    blockId: Identifier;
}

model ConversationContentProposal {
    ...Record<never>;
    appliedAt: ConversationContentProposalAppliedAt | null;
    appliedBranchVersion: ConversationDraftExpectedNoteVersion | null;
    @minValueExclusive(0) baseBranchVersion: integer;
    body: ConversationDraftContentBody;
    branchId: Identifier;
    conversationId: Identifier;
    @format("date-time") createdAt: string;
    @maxItems(50) dependencies?: unknown[];
    id: Identifier;
    isCompletedLesson?: true;
    @minItems(1)
    @maxItems(8)
    lessonParts?: ConversationContentProposalLessonPartsEntry[];
    noteId: Identifier;
    parentBlock?: ConversationContentProposalParentBlock;
    target?: ConversationContentProposalTarget;
    targetStale?: boolean;
    turnId?: Identifier;
}

model ListConversationContentProposalsResponse {
    ...Record<never>;
    nextCursor?: Identifier;
    @maxItems(100) proposals: ConversationContentProposal[];
}

model ApplyConversationContentProposalRequestLessonCopy {
    ...Record<never>;
    requestId: Identifier;

    @minLength(1)
    @maxLength(80)
    @pattern("^[A-Za-z0-9_-]+$/u")
    taskId?: string;
}

model ApplyConversationContentProposalRequest {
    ...Record<never>;
    @minValueExclusive(0) expectedBranchVersion: integer;
    mode?: "proposal" | "add-separately" | "insert-lesson";
    lessonCopy?: ApplyConversationContentProposalRequestLessonCopy;
    copyRequestId?: Identifier;
    @minValue(0) @maxValue(1000000) insertionPosition?: integer;
}

model ApplyConversationContentProposalResponseBranchContent {
    ...Record<never>;
    body: ConversationDraftContentBody;
    @maxItems(7) categories: ConversationDraftContentCategoriesEntry[];
    explanationLanguage: EffectiveConversationPreferencesReplyLanguage2 | null;
    studiedLanguage: EffectiveConversationPreferencesReplyLanguage2 | null;
    @maxLength(1000) summary: string;
    @maxLength(200) title: string;
}

model ApplyConversationContentProposalResponseBranch {
    @minValue(0) basePublishedVersion: integer;
    content: ApplyConversationContentProposalResponseBranchContent;
    id: Identifier;
    noteId: Identifier;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model ApplyConversationContentProposalResponse {
    ...Record<never>;
    @maxItems(25) appliedBlockIds?: ConversationDraftTargetNoteId[];
    branch: ApplyConversationContentProposalResponseBranch;
    proposal: ConversationContentProposal;
}

model ConversationDictionarySnippetCardsEntry {
    ...Record<never>;
    definition: string | null;
    example: string | null;
    exampleTranslation: string | null;
    source: string;
    transcription: string | null;
    translation: string;
}

model ConversationDictionarySnippetGenerationContextSettings {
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

union ConversationDictionarySnippetGenerationContextSourceLanguage {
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

model ConversationDictionarySnippetGenerationContext {
    ...Record<never>;
    @minValueExclusive(0) dictionaryVersion: integer;
    settings: ConversationDictionarySnippetGenerationContextSettings;
    @minValueExclusive(0) settingsVersion: integer;
    sourceLanguage: ConversationDictionarySnippetGenerationContextSourceLanguage;
    targetLanguage: ConversationDictionarySnippetGenerationContextSourceLanguage;
    translationContext: string | null;
}

model ConversationDictionarySnippet {
    ...Record<never>;
    @minItems(1)
    @maxItems(100)
    cards: ConversationDictionarySnippetCardsEntry[];
    conversationId: Identifier;
    @format("date-time") createdAt: string;
    dictionaryId: Identifier;
    generationContext: ConversationDictionarySnippetGenerationContext;
    id: Identifier;
    @minLength(1) @maxLength(200) title: string;
    turnId: Identifier;
}

model ListConversationDictionarySnippetsResponse {
    ...Record<never>;
    snippets: ConversationDictionarySnippet[];
}

@minValue(0)
@maxValue(99)
scalar ApplyConversationDictionarySnippetRequestSelectedIndicesEntry
    extends integer;

model ApplyConversationDictionarySnippetRequest {
    ...Record<never>;
    operationId: Identifier;
    mode: "append" | "prepend" | "replace";
    @minItems(1)
    @maxItems(100)
    selectedIndices: ApplyConversationDictionarySnippetRequestSelectedIndicesEntry[];
    @minValueExclusive(0) expectedDictionaryVersion: integer;
    @minValueExclusive(0) expectedSettingsVersion: integer;
}

model ApplyConversationDictionarySnippetResponse {
    ...Record<never>;
    @minValueExclusive(0) @maxValue(100) addedCount: integer;
    @minValue(0) archivedCount: integer;
    @minItems(1) @maxItems(100) cardIds: ConversationDraftTargetNoteId[];
    dictionaryId: Identifier;
    @minValueExclusive(0) dictionaryVersion: integer;
    @minValue(0) @maxValue(100) duplicateCount: integer;
    operationId: Identifier;
    @minValueExclusive(0) settingsVersion: integer;
}

@useAuth(bearerAuth)
@get
@route("/conversations")
op listConversations(
    @query sourceKind: "dictionary" | "text" | "knowledge",
    @query sourceId: Identifier,

    @query
    @minLength(1)
    @maxLength(200)
    @pattern("^[A-Za-z0-9_-]+$/u")
    shareLocator?: string,

    @query shareKind?: "text" | "folder",
): JsonResponse<200, ListConversationsResponse> | ConversationFailures;

@useAuth(bearerAuth)
@post
@route("/conversations")
op createConversation(@body body: CreateConversationRequest):
    | JsonResponse<200, CreateConversationResponse>
    | ConversationFailures;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}")
op getConversation(@path conversationId: Identifier):
    | JsonResponse<200, GetConversationResponse>
    | ConversationFailures;

@useAuth(bearerAuth)
@patch
@route("/conversations/{conversationId}")
op updateConversation(
    @path conversationId: Identifier,
    @body body: UpdateConversationRequest,
): JsonResponse<200, CreateConversationResponse> | ConversationFailures;

@useAuth(bearerAuth)
@delete
@route("/conversations/{conversationId}")
op deleteConversation(@path conversationId: Identifier):
    | JsonResponse<200, DeleteConversationResponse>
    | ConversationFailures;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/turns")
op submitConversationTurn(
    @path conversationId: Identifier,
    @body body: SubmitConversationTurnRequest,
): JsonResponse<200, SubmitConversationTurnResponse> | ConversationFailures;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/turns/{turnId}/stop")
op stopConversationTurn(
    @path conversationId: Identifier,
    @path turnId: Identifier,
): JsonResponse<200, SubmitConversationTurnResponse> | ConversationFailures;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}/context")
op getConversationContext(
    @path conversationId: Identifier,
    @query @maxLength(200) query?: string = "",
): JsonResponse<200, GetConversationContextResponse> | ConversationFailures;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}/references")
op listConversationReferences(
    @path conversationId: Identifier,
    @query @maxLength(200) q?: string = "",
): JsonResponse<200, ListConversationReferencesResponse> | ConversationFailures;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}/references/{textId}")
op getConversationReference(
    @path conversationId: Identifier,
    @path textId: Identifier,
): JsonResponse<200, GetConversationReferenceResponse> | ConversationFailures;

@useAuth(bearerAuth)
@get
@route("/conversation-settings")
op getConversationSettings():
    | JsonResponse<200, GetConversationSettingsResponse>
    | ConversationFailures;

@useAuth(bearerAuth)
@put
@route("/conversation-settings")
op saveConversationSettings(@body body: GetConversationSettingsResponse):
    | JsonResponse<200, GetConversationSettingsResponse>
    | ConversationFailures;

@useAuth(bearerAuth)
@patch
@route("/conversations/{conversationId}/drafts/{draftId}")
op updateConversationDraft(
    @path conversationId: Identifier,
    @path draftId: Identifier,
    @body body: UpdateConversationDraftRequest,
): JsonResponse<200, UpdateConversationDraftResponse> | ConversationFailures;

@useAuth(bearerAuth)
@delete
@route("/conversations/{conversationId}/drafts/{draftId}")
op deleteConversationDraft(
    @path conversationId: Identifier,
    @path draftId: Identifier,
): JsonResponse<200, DeleteConversationResponse> | ConversationFailures;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/drafts/{draftId}/publish")
op publishConversationDraft(
    @path conversationId: Identifier,
    @path draftId: Identifier,
    @body body: PublishConversationDraftRequest,
): JsonResponse<200, PublishConversationDraftResponse> | ConversationFailures;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}/generation-runs")
op listConversationGenerationRuns(@path conversationId: Identifier):
    | JsonResponse<200, ListConversationGenerationRunsResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          ConversationErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}/generation-runs/{runId}")
op getConversationGenerationRun(
    @path conversationId: Identifier,
    @path runId: Identifier,
):
    | JsonResponse<200, ConversationGenerationRunDetail>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          ConversationErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/generation-runs/{runId}/continue")
op continueConversationGenerationRun(
    @path conversationId: Identifier,
    @path runId: Identifier,
    @body body: ContinueConversationGenerationRunRequest,
):
    | JsonResponse<200, SubmitConversationTurnResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          ConversationErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/generation-runs/{runId}/revise")
op reviseConversationGenerationRun(
    @path conversationId: Identifier,
    @path runId: Identifier,
    @body body: ReviseConversationGenerationRunRequest,
):
    | JsonResponse<200, SubmitConversationTurnResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          ConversationErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/generation-runs/{runId}/apply-revision")
op applyConversationGenerationRevision(
    @path conversationId: Identifier,
    @path runId: Identifier,
    @body body: ApplyConversationGenerationRevisionRequest,
):
    | JsonResponse<200, ConversationGenerationRunDetail>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          ConversationErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/generation-runs/{runId}/resolve-source")
op resolveConversationGenerationSource(
    @path conversationId: Identifier,
    @path runId: Identifier,
    @body body: ResolveConversationGenerationSourceRequest,
):
    | JsonResponse<200, ConversationGenerationRunDetail>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          ConversationErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/generation-runs/{runId}/stop")
op stopConversationGenerationRun(
    @path conversationId: Identifier,
    @path runId: Identifier,
    @body body: StopConversationGenerationRunRequest,
):
    | JsonResponse<200, ConversationGenerationRunDetail>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          ConversationErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/generation-runs/{runId}/discard")
op discardConversationGenerationRun(
    @path conversationId: Identifier,
    @path runId: Identifier,
    @body body: StopConversationGenerationRunRequest,
):
    | JsonResponse<200, ConversationGenerationRunDetail>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          ConversationErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}/generation-runs/{runId}/preview")
op previewConversationGenerationRun(
    @path conversationId: Identifier,
    @path runId: Identifier,
):
    | JsonResponse<200, PreviewConversationGenerationRunResponse>
    | JsonResponse<
          401 | 403 | 404 | 409 | 500 | 503,
          PreviewConversationGenerationRunErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}/content-proposals")
op listConversationContentProposals(
    @path conversationId: Identifier,
    @query proposalId?: Identifier,
    @query before?: Identifier,
):
    | JsonResponse<200, ListConversationContentProposalsResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          PreviewConversationGenerationRunErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/content-proposals/{proposalId}/apply")
op applyConversationContentProposal(
    @path conversationId: Identifier,
    @path proposalId: Identifier,
    @body body: ApplyConversationContentProposalRequest,
):
    | JsonResponse<200, ApplyConversationContentProposalResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          PreviewConversationGenerationRunErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}/dictionary-snippets")
op listConversationDictionarySnippets(@path conversationId: Identifier):
    | JsonResponse<200, ListConversationDictionarySnippetsResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          PreviewConversationGenerationRunErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/conversations/{conversationId}/dictionary-snippets/{snippetId}/apply")
op applyConversationDictionarySnippet(
    @path conversationId: Identifier,
    @path snippetId: Identifier,
    @body body: ApplyConversationDictionarySnippetRequest,
):
    | JsonResponse<200, ApplyConversationDictionarySnippetResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 429 | 500 | 503,
          PreviewConversationGenerationRunErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/conversations/{conversationId}/events")
op getConversationEvents(
    @path conversationId: Identifier,
    @query after?: ConversationEventSequence | null = 0,
    @header("last-event-id") lastEventId?: ConversationEventSequence | null,
):
    | {
          @statusCode status: 200;
          @header contentType: "text/event-stream";
          @body body: string;
      }
    | ConversationFailures;

@minValue(0)
scalar ConversationEventSequence extends integer;
