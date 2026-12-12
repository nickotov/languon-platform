import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Knowledge;

alias KnowledgeFailures = JsonResponse<
    400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
    KnowledgeErrorResponse
>;

alias KnowledgeMediaFailures = JsonResponse<
    400 | 401 | 403 | 404 | 413 | 429 | 503,
    KnowledgeErrorResponse
>;

union KnowledgeErrorCode {
    "invalid_request",
    "authentication_required",
    "invalid_origin",
    "knowledge_not_found",
    "version_conflict",
    "idempotency_conflict",
    "deletion_busy",
    "draft_not_saveable",
    "working_conflict",
    "rate_limited",
    "service_unavailable",
    "internal_error",
}

model KnowledgeError {
    code: KnowledgeErrorCode;
    correlationId: string;
    message: string;
}

model KnowledgeErrorResponse {
    error: KnowledgeError;
}

@minValue(0)
@maxValue(100000)
scalar ListKnowledgeWorkspacesOffset extends integer;

model KnowledgeWorkspaceSummary {
    hasUnsavedChanges: boolean;
    id: Identifier;
    status: "draft" | "saved";
    title: string;
    @format("date-time") updatedAt: string;
}

model ListKnowledgeWorkspacesResponse {
    @minValueExclusive(0) limit: integer;
    @minValue(0) offset: integer;
    @minValue(0) total: integer;
    workspaces: KnowledgeWorkspaceSummary[];
}

model CreateKnowledgeDraftRequest {
    ...Record<never>;
    operationId: Identifier;
}

model KnowledgeWorkspaceWorkspaceLimits {
    @minValueExclusive(0) editorChars: integer;
    @minValueExclusive(0) referenceChars: integer;
}

model KnowledgeWorkspaceWorkspace {
    branches: CopyKnowledgeBlocksResponseBranch[];
    limits: KnowledgeWorkspaceWorkspaceLimits;
    noteId: Identifier;
    preferredBranchId: Identifier;
    published: GetSharedWorkbookResponseWorkbookNotesEntry | null;
    shareEnabled: boolean;
    status: "draft" | "saved";
}

model KnowledgeWorkspace {
    workspace: KnowledgeWorkspaceWorkspace;
}

model GetSharedKnowledgeNoteResponse {
    note: GetSharedWorkbookResponseWorkbookNotesEntry;
}

model ListKnowledgeNotesResponse {
    @minValueExclusive(0) limit: integer;
    notes: GetSharedWorkbookResponseWorkbookNotesEntry[];
    @minValue(0) offset: integer;
    @minValue(0) total: integer;
}

model CreateKnowledgeNoteRequestContent {
    ...Record<never>;
    @minLength(1) @maxLength(200) title: string;
    @maxLength(1000) summary: string;
    body: GetSharedWorkbookResponseWorkbookNotesEntryBody;
    @maxItems(7)
    categories: GetSharedWorkbookResponseWorkbookNotesEntryCategoriesEntry[];
    studiedLanguage:
        | GetSharedWorkbookResponseWorkbookNotesEntryExplanationLanguage
        | null;
    explanationLanguage:
        | GetSharedWorkbookResponseWorkbookNotesEntryExplanationLanguage
        | null;
}

model CreateKnowledgeNoteRequest {
    ...Record<never>;
    operationId: Identifier;
    content: CreateKnowledgeNoteRequestContent;
}

model UpdateKnowledgeNoteRequest {
    ...Record<never>;
    operationId: Identifier;
    content: CreateKnowledgeNoteRequestContent;
    @minValueExclusive(0) expectedVersion: integer;
}

model DeleteKnowledgeNoteRequest {
    ...Record<never>;
    operationId: Identifier;
    @minValue(0) expectedVersion: integer;
}

model UpdateKnowledgeWorkingEditionRequest {
    ...Record<never>;
    operationId: Identifier;
    branchId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
    content: CopyKnowledgeBlocksResponseBranchContent;
}

model UpdateKnowledgeWorkingEditionResponse {
    branch: CopyKnowledgeBlocksResponseBranch;
    branches: CopyKnowledgeBlocksResponseBranch[];
    conflict: boolean;
}

model ResolveKnowledgeWorkingEditionRequestDiscardBranchesEntry {
    ...Record<never>;
    id: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
}

model ResolveKnowledgeWorkingEditionRequest {
    ...Record<never>;
    operationId: Identifier;
    keepBranchId: Identifier;
    @minValueExclusive(0) keepVersion: integer;
    @minItems(1)
    discardBranches: ResolveKnowledgeWorkingEditionRequestDiscardBranchesEntry[];
}

model SaveKnowledgeNoteRequest {
    ...Record<never>;
    operationId: Identifier;
    branchId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
    @minValue(0) expectedPublishedVersion: integer;
}

model GetKnowledgeShareResponse {
    @minLength(1) @maxLength(200) key: string;
    @minLength(1) @maxLength(200) locator: string;
}

model KnowledgeRevisionSummary {
    ...Record<never>;
    content: CreateKnowledgeNoteRequestContent;
    @format("date-time") createdAt: string;
    noteId: Identifier;
    @minValueExclusive(0) version: integer;
}

model ListKnowledgeRevisionsResponse {
    revisions: KnowledgeRevisionSummary[];
}

model RestoreKnowledgeRevisionRequest {
    ...Record<never>;
    operationId: Identifier;
    @minValueExclusive(0) expectedVersion: integer;
    @minValueExclusive(0) revisionVersion: integer;
}

@useAuth(bearerAuth)
@post
@route("/knowledge/library/vocabulary/copy")
op copyVocabularyFromLibrary(
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: PreviewVocabularyLibraryCopyRequest,
): JsonResponse<200, CopyVocabularyFromLibraryResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/library/text/copy")
op copyTextFromLibrary(
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: PreviewTextLibraryCopyRequest,
): JsonResponse<200, CopyTextFromLibraryResponse> | KnowledgeFailures;

@post
@route("/knowledge/notes/{noteId}/blocks/copy")
op copyKnowledgeBlocks(
    @path noteId: Identifier,
    @body body: CopyKnowledgeBlocksRequest,
):
    | JsonResponse<200, CopyKnowledgeBlocksResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 503,
          KnowledgeErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/knowledge/workspaces")
op listKnowledgeWorkspaces(
    @query @maxLength(200) q?: string,
    @query
    category?: GetSharedWorkbookResponseWorkbookNotesEntryCategoriesEntry,

    @query
    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    studiedLanguage?: string,

    @query offset?: ListKnowledgeWorkspacesOffset | null = 0,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 20,
): JsonResponse<200, ListKnowledgeWorkspacesResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/drafts")
op createKnowledgeDraft(@body body: CreateKnowledgeDraftRequest):
    | JsonResponse<201, KnowledgeWorkspace>
    | KnowledgeFailures;

@get
@route("/knowledge/shared/{locator}")
op getSharedKnowledgeNote(
    @path @pattern("^[A-Za-z0-9_-]{32}$") locator: string,
): JsonResponse<200, GetSharedKnowledgeNoteResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/shared/{locator}/copy")
op copySharedKnowledgeNote(
    @path @pattern("^[A-Za-z0-9_-]{32}$") locator: string,
    @body body: CopySharedKnowledgeNoteRequest,
): JsonResponse<201, GetSharedKnowledgeNoteResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@get
@route("/knowledge")
op listKnowledgeNotes(
    @query @maxLength(200) q?: string,
    @query
    category?: GetSharedWorkbookResponseWorkbookNotesEntryCategoriesEntry,

    @query
    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    studiedLanguage?: string,

    @query offset?: ListKnowledgeWorkspacesOffset | null = 0,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 20,
): JsonResponse<200, ListKnowledgeNotesResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge")
op createKnowledgeNote(@body body: CreateKnowledgeNoteRequest):
    | JsonResponse<201, GetSharedKnowledgeNoteResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}")
op getKnowledgeNote(@path noteId: Identifier):
    | JsonResponse<200, GetSharedKnowledgeNoteResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@patch
@route("/knowledge/{noteId}")
op updateKnowledgeNote(
    @path noteId: Identifier,
    @body body: UpdateKnowledgeNoteRequest,
): JsonResponse<200, GetSharedKnowledgeNoteResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@delete
@route("/knowledge/{noteId}")
op deleteKnowledgeNote(
    @path noteId: Identifier,
    @body body: DeleteKnowledgeNoteRequest,
): JsonResponse<200, DeleteWorkbookResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}/workspace")
op getKnowledgeWorkspace(@path noteId: Identifier):
    | JsonResponse<200, KnowledgeWorkspace>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@patch
@route("/knowledge/{noteId}/working")
op updateKnowledgeWorkingEdition(
    @path noteId: Identifier,
    @body body: UpdateKnowledgeWorkingEditionRequest,
): JsonResponse<200, UpdateKnowledgeWorkingEditionResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/resolve-working")
op resolveKnowledgeWorkingEdition(
    @path noteId: Identifier,
    @body body: ResolveKnowledgeWorkingEditionRequest,
): JsonResponse<200, KnowledgeWorkspace> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/save")
op saveKnowledgeNote(
    @path noteId: Identifier,
    @body body: SaveKnowledgeNoteRequest,
): JsonResponse<200, GetSharedKnowledgeNoteResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}/share")
op getKnowledgeShare(@path noteId: Identifier):
    | JsonResponse<200, GetKnowledgeShareResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/share")
op issueKnowledgeShare(@path noteId: Identifier):
    | JsonResponse<200, GetKnowledgeShareResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@delete
@route("/knowledge/{noteId}/share")
op revokeKnowledgeShare(@path noteId: Identifier):
    | JsonResponse<200, RevokeWorkbookShareResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}/revisions")
op listKnowledgeRevisions(@path noteId: Identifier):
    | JsonResponse<200, ListKnowledgeRevisionsResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/restore")
op restoreKnowledgeRevision(
    @path noteId: Identifier,
    @body body: RestoreKnowledgeRevisionRequest,
): JsonResponse<200, GetSharedKnowledgeNoteResponse> | KnowledgeFailures;
