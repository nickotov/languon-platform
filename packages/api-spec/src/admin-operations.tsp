import "./administration.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.AdminOperations;

alias AdminHttpFailures = JsonResponse<
    400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
    Administration.AdminErrorResponse
>;

union SentenceLanguage {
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

model AdminSentenceDictionary {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) availableCount: integer;
    dictionaryId: Identifier;
    @minValue(0) @maxValue(9007199254740991) generatedCount: integer;
    sourceLanguage: SentenceLanguage;
    targetLanguage: SentenceLanguage;
    title: string;
}

@minLength(1)
@maxLength(512)
@pattern("^[A-Za-z0-9_-]+$")
scalar AdminPageCursor extends string;

model ListAdminSentenceDictionariesResponse {
    ...Record<never>;
    @maxItems(100) items: AdminSentenceDictionary[];
    nextCursor: AdminPageCursor | null;
}

union ArchivedFilter {
    boolean,
    "true" | "false",
}

@format("date-time")
scalar AdminTimestamp extends string;

model AdminSentenceSummary {
    ...Record<never>;
    contentState: "current" | "outdated";
    @format("date-time") createdAt: string;
    creatorArchived: boolean;
    creatorId: Identifier;
    dictionaryId: Identifier;
    direction: "source-to-target" | "target-to-source";
    exerciseId: Identifier;
    globalArchivedAt: AdminTimestamp | null;
    personalArchivedAt: AdminTimestamp | null;
    sharing: "private" | "shared";
    sourceLanguage: SentenceLanguage;
    sourceText: string;
    targetLanguage: SentenceLanguage;
    @minValue(0) @maxValue(9007199254740991) version: integer;
}

model ListAdminSentencesResponse {
    ...Record<never>;
    @maxItems(100) items: AdminSentenceSummary[];
    nextCursor: AdminPageCursor | null;
}

union AdminNullableVersion {
    1,
    2,
}

model SentenceHint {
    ...Record<never>;
    @maxLength(40) @pattern("^hint-[0-9]+$") id: string;
    kind?: "dictionary" | "contextual";
    text: string;
}

model SentenceKnowledgeSource {
    ...Record<never>;
    blockId: Identifier;
    noteId: Identifier;
}

model SentenceTargetSegment {
    ...Record<never>;
    entryId: Identifier;
    @maxLength(40) @pattern("^hint-[0-9]+$") hintId: string;
    @maxLength(40) @pattern("^occurrence-[0-9]+$") occurrenceId: string;
}

model AdminSentenceSegment {
    ...Record<never>;
    @maxLength(40) @pattern("^hint-[0-9]+$") contextualHintId?: string;
    @minValue(0) @maxValue(8000) end: integer;
    @maxLength(40) @pattern("^segment-[0-9]+$") id: string;
    @minValue(0) @maxValue(8000) start: integer;
    target: SentenceTargetSegment | null;
    text: string;
}

model AdminSentenceExercise {
    ...Record<never>;
    @format("date-time") createdAt: string;
    dictionaryId: Identifier | null;
    direction: "source-to-target" | "target-to-source";
    generationPolicyVersion: AdminNullableVersion;
    @minItems(1) @maxItems(43) hints: SentenceHint[];
    id: Identifier;
    knowledgeSource?: SentenceKnowledgeSource;
    @minItems(1) @maxItems(256) segments: AdminSentenceSegment[];
    sourceLanguage: SentenceLanguage;
    sourceText: string;
    targetLanguage: SentenceLanguage;
}

model SentenceRequiredTarget {
    ...Record<never>;
    entryId: Identifier;
    @minValueExclusive(0) learningVersion: integer;
}

model GetAdminSentenceResponse {
    ...Record<never>;
    exercise: AdminSentenceExercise;
    item: AdminSentenceSummary;
    referenceTranslation: string;
    @minItems(1) @maxItems(3) requiredTargets: SentenceRequiredTarget[];
}

union CreateAdminSentenceSnapshotRequestOperation {
    "archive",
    "restore",
    "global-archive",
    "global-restore",
    "delete",
}

model CreateAdminSentenceSnapshotRequestQuery {
    ...Record<never>;
    direction?: "source-to-target" | "target-to-source";
    personalArchive?: "active" | "archived" | "all" = "active";
    globalArchive?: "active" | "archived" | "all" = "all";
    contentState?: "current" | "outdated" | "all" = "all";
    creatorId?: Identifier;
    creatorArchived?: ArchivedFilter;
    relation?: "available" | "generated" | "all" = "all";
}

model CreateAdminSentenceSnapshotRequest {
    ...Record<never>;
    operation: CreateAdminSentenceSnapshotRequestOperation;
    query: CreateAdminSentenceSnapshotRequestQuery;
}

model CreateAdminSentenceSnapshotResponse {
    ...Record<never>;
    @format("date-time") expiresAt: string;
    @minValue(0) @maxValue(9007199254740991) matchingCount: integer;

    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    snapshotToken: string;
}

model MutateAdminSentencesRequestSelection1ItemsEntry {
    ...Record<never>;
    exerciseId: Identifier;
    @minValue(0) @maxValue(9007199254740991) expectedVersion: integer;
}

model MutateAdminSentencesRequestSelection1 {
    ...Record<never>;
    type: "selected";
    @minItems(1)
    @maxItems(100)
    items: MutateAdminSentencesRequestSelection1ItemsEntry[];
}

model MutateAdminSentencesRequestSelection2 {
    ...Record<never>;
    type: "all-matching";

    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    snapshotToken: string;
}

@oneOf
union MutateAdminSentencesRequestSelection {
    MutateAdminSentencesRequestSelection1,
    MutateAdminSentencesRequestSelection2,
}

model MutateAdminSentencesRequest {
    ...Record<never>;
    operationId: Identifier;
    operation: CreateAdminSentenceSnapshotRequestOperation;
    selection: MutateAdminSentencesRequestSelection;
    @minLength(5) @maxLength(500) reason: string;
    confirmation?: "delete-archived-examples";
}

model MutateAdminSentencesResponse {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) affectedCount: integer;
    operationId: Identifier;
}

model AdminDashboardCounts {
    ...Record<never>;
    @minValue(0) activeUsers: integer;
    @minValue(0) disabledUsers: integer;
    @minValue(0) owners: integer;
    @minValue(0) pendingUsers: integer;
    @minValue(0) users: integer;
}

union AdminAuditEventAction {
    "membership_granted",
    "membership_revoked",
    "user_disabled",
    "user_restored",
    "user_deletion_cancelled",
    "access_denied",
    "audit_pruned",
    "ai_settings_updated",
    "ai_model_price_published",
    "speech_recordings_deleted",
    "ai_credit_policy_updated",
    "ai_credits_adjusted",
    "sentence_personally_archived",
    "sentence_personally_restored",
    "sentence_globally_archived",
    "sentence_globally_restored",
    "sentence_permanently_deleted",
}

@maxLength(254)
@pattern("^[\\x21-\\x7e]+$")
@format("email")
scalar AdminAuditEventActorEmail extends string;

union AdminAuditEventAfterStatus {
    "pending",
    "active",
    "disabled",
    "deletion_pending",
    "purged",
}

@minValue(0)
scalar AdminAuditEventAfterVersion extends integer;

@minLength(5)
@maxLength(500)
scalar AdminAuditEventReason extends string;

@minLength(1)
@maxLength(160)
scalar AdminAuditEventTargetId extends string;

model AdminAuditEvent {
    ...Record<never>;
    action: AdminAuditEventAction;
    actorEmail: AdminAuditEventActorEmail | null;
    actorUserId: Identifier;
    afterStatus: AdminAuditEventAfterStatus | null;
    afterVersion: AdminAuditEventAfterVersion | null;
    beforeStatus: AdminAuditEventAfterStatus | null;
    beforeVersion: AdminAuditEventAfterVersion | null;
    correlationId: Identifier;
    @format("date-time") expiresAt: string;
    id: Identifier;
    @format("date-time") occurredAt: string;
    outcome: "success" | "rejected";
    reason: AdminAuditEventReason | null;
    targetEmail: AdminAuditEventActorEmail | null;
    targetId?: AdminAuditEventTargetId | null;
    targetKind?:
        | "user"
        | "dictionary_ai_configuration"
        | "ai_credit_account"
        | "sentence_library"
        | null;
    targetUserId: Identifier | null;
}

model GetAdminDashboardResponse {
    ...Record<never>;
    counts: AdminDashboardCounts;
    @maxItems(20) recentAuditEvents: AdminAuditEvent[];
}

model AdminUserSummary {
    ...Record<never>;
    @format("date-time") createdAt: string;
    emailVerified: boolean;
    id: Identifier;
    isOwner: boolean;

    @maxLength(254)
    @pattern("^[\\x21-\\x7e]+$")
    @format("email")
    primaryEmail: string;

    status: AdminAuditEventAfterStatus;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model ListAdminUsersResponse {
    ...Record<never>;
    data: AdminUserSummary[];
    @minValueExclusive(0) page: integer;
    @minValueExclusive(0) @maxValue(100) pageSize: integer;
    @minValue(0) total: integer;
}

model AdminUserDetail {
    ...Record<never>;
    @minValue(0) activeSessionCount: integer;
    @format("date-time") createdAt: string;
    emailVerified: boolean;
    id: Identifier;
    isOwner: boolean;
    @minValue(0) passkeyCount: integer;

    @maxLength(254)
    @pattern("^[\\x21-\\x7e]+$")
    @format("email")
    primaryEmail: string;

    status: AdminAuditEventAfterStatus;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model GetAdminUserResponse {
    ...Record<never>;
    user: AdminUserDetail;
}

model AdminCreditAccount {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740) availableCredits: numeric;
    configuredMode: "limited" | "unlimited";
    effectiveMode: "limited" | "unlimited";
    enforcementEnabled: boolean;
    @minValue(0) @maxValue(9007199254740) lifetimeConsumedCredits: numeric;
    @minValue(0) managementVersion: integer;
    nextExpirationAt: AdminTimestamp | null;
    @minValue(0) @maxValue(9007199254740) reservedCredits: numeric;
    unlimitedUntil: AdminTimestamp | null;
    userId: Identifier;
}

union AdminCreditHistoryEntryKind {
    "grant",
    "removal",
    "reservation",
    "settlement",
    "release",
    "policy_update",
}

union AdminCreditHistoryEntryMeasurementSource {
    "provider_reported",
    "estimated",
    "unmetered",
    "speech_success",
    "speech_no_charge",
    "technical_failure",
}

model AdminCreditHistoryEntry {
    ...Record<never>;
    @minValue(-9007199254740) @maxValue(9007199254740) amountCredits: numeric;
    expiresAt: AdminTimestamp | null;
    id: Identifier;
    kind: AdminCreditHistoryEntryKind;
    measurementSource: AdminCreditHistoryEntryMeasurementSource | null;
    @format("date-time") occurredAt: string;
    reason: AdminAuditEventReason | null;
    sourceKind: "admin" | "subscription" | "purchase" | "migration" | null;
}

model GetAdminAiCreditsResponse {
    ...Record<never>;
    account: AdminCreditAccount;
    history: AdminCreditHistoryEntry[];
    @minValueExclusive(0) page: integer;
    @minValueExclusive(0) @maxValue(100) pageSize: integer;
    @minValue(0) total: integer;
}

model UpdateAdminAiCreditPolicyRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    mode: "limited" | "unlimited";
    unlimitedUntil: AdminTimestamp | null;
    @minLength(5) @maxLength(500) reason: string;
}

model AdjustAdminAiCreditsRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    @minValue(-1000000000000) @maxValue(1000000000000) amountCredits: numeric;
    expiresAt: AdminTimestamp | null;
    @minLength(5) @maxLength(500) reason: string;
}

model AdminUserStatusRequest {
    ...Record<never>;
    @minValueExclusive(0) expectedVersion: integer;
    @minLength(5) @maxLength(500) reason: string;
}

model ListAdminAuditEventsResponse {
    ...Record<never>;
    data: AdminAuditEvent[];
    @minValueExclusive(0) page: integer;
    @minValueExclusive(0) @maxValue(100) pageSize: integer;
    @minValue(0) total: integer;
}

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/users/{userId}/sentence-dictionaries")
op listAdminSentenceDictionaries(
    @path userId: Identifier,

    @query
    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    cursor?: string,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 25,
): JsonResponse<200, ListAdminSentenceDictionariesResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/users/{userId}/dictionaries/{dictionaryId}/sentences")
op listAdminSentences(
    @path userId: Identifier,
    @path dictionaryId: Identifier,
    @query direction?: "source-to-target" | "target-to-source",
    @query personalArchive?: "active" | "archived" | "all" = "active",
    @query globalArchive?: "active" | "archived" | "all" = "all",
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

    @query creatorId?: Identifier,
    @query(#{ explode: true }) creatorArchived?: ArchivedFilter,
    @query relation?: "available" | "generated" | "all" = "all",
): JsonResponse<200, ListAdminSentencesResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/users/{userId}/dictionaries/{dictionaryId}/sentences/{exerciseId}")
op getAdminSentence(
    @path userId: Identifier,
    @path dictionaryId: Identifier,
    @path exerciseId: Identifier,
): JsonResponse<200, GetAdminSentenceResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/users/{userId}/dictionaries/{dictionaryId}/sentences/snapshots")
op createAdminSentenceSnapshot(
    @path userId: Identifier,
    @path dictionaryId: Identifier,
    @body body: CreateAdminSentenceSnapshotRequest,
): JsonResponse<200, CreateAdminSentenceSnapshotResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/users/{userId}/dictionaries/{dictionaryId}/sentences/mutations")
op mutateAdminSentences(
    @path userId: Identifier,
    @path dictionaryId: Identifier,
    @body body: MutateAdminSentencesRequest,
): JsonResponse<200, MutateAdminSentencesResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/dashboard")
op getAdminDashboard():
    | JsonResponse<200, GetAdminDashboardResponse>
    | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/users")
op listAdminUsers(
    @query
    @minValue(1)
    @maxValue(10000)
    page?: integer = 1,

    @query
    @minValue(1)
    @maxValue(100)
    pageSize?: integer = 25,

    @query @maxLength(320) search?: string,
    @query status?: AdminAuditEventAfterStatus,
): JsonResponse<200, ListAdminUsersResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/users/{userId}")
op getAdminUser(@path userId: Identifier):
    | JsonResponse<200, GetAdminUserResponse>
    | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/users/{userId}/ai-credits")
op getAdminAiCredits(
    @path userId: Identifier,

    @query
    @minValue(1)
    @maxValue(10000)
    page?: integer = 1,

    @query
    @minValue(1)
    @maxValue(100)
    pageSize?: integer = 25,
): JsonResponse<200, GetAdminAiCreditsResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@patch
@route("/admin/users/{userId}/ai-credits/policy")
op updateAdminAiCreditPolicy(
    @path userId: Identifier,
    @body body: UpdateAdminAiCreditPolicyRequest,
): JsonResponse<200, GetAdminAiCreditsResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/users/{userId}/ai-credits/adjustments")
op adjustAdminAiCredits(
    @path userId: Identifier,
    @body body: AdjustAdminAiCreditsRequest,
): JsonResponse<200, GetAdminAiCreditsResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/users/{userId}/disable")
op disableAdminUser(
    @path userId: Identifier,
    @body body: AdminUserStatusRequest,
): JsonResponse<200, GetAdminUserResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/users/{userId}/restore")
op restoreAdminUser(
    @path userId: Identifier,
    @body body: AdminUserStatusRequest,
): JsonResponse<200, GetAdminUserResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/users/{userId}/deletion/cancel")
op cancelAdminUserDeletion(
    @path userId: Identifier,
    @body body: AdminUserStatusRequest,
): JsonResponse<200, GetAdminUserResponse> | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/audit-events")
op listAdminAuditEvents(
    @query
    @minValue(1)
    @maxValue(10000)
    page?: integer = 1,

    @query
    @minValue(1)
    @maxValue(100)
    pageSize?: integer = 25,

    @query action?: AdminAuditEventAction,
    @query outcome?: "success" | "rejected",
    @query actorUserId?: Identifier,
    @query targetUserId?: Identifier,
): JsonResponse<200, ListAdminAuditEventsResponse> | AdminHttpFailures;
