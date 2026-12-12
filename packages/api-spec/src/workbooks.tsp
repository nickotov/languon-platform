import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Knowledge;

@minLength(64)
@maxLength(64)
scalar ListWorkbooksResponseNextCursor extends string;

model WorkbookSummaryNotesEntry {
    ...Record<never>;
    id: Identifier;
    status: "draft" | "saved";
    title: string;
}

model WorkbookSummary {
    ...Record<never>;
    @format("date-time") createdAt: string;
    id: Identifier;
    @maxItems(500) notes: WorkbookSummaryNotesEntry[];
    shared: boolean;
    @minLength(1) @maxLength(200) title: string;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model ListWorkbooksResponse {
    ...Record<never>;
    nextCursor: ListWorkbooksResponseNextCursor | null;
    @maxItems(500) workbooks: WorkbookSummary[];
}

model CreateWorkbookRequest {
    ...Record<never>;
    id: Identifier;
    @minLength(1) @maxLength(200) title: string;
}

model CreateWorkbookResponse {
    workbook: WorkbookSummary;
}

model GetSharedWorkbookResponseWorkbookNotesEntryBody {
    ...Record<never>;
    document: unknown;
    schemaVersion: 2;
}

union GetSharedWorkbookResponseWorkbookNotesEntryCategoriesEntry {
    "grammar",
    "vocabulary",
    "usage",
    "pronunciation",
    "etymology",
    "culture",
    "learning-tips",
}

@minLength(2)
@maxLength(35)
@pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
scalar GetSharedWorkbookResponseWorkbookNotesEntryExplanationLanguage
    extends string;

model GetSharedWorkbookResponseWorkbookNotesEntry {
    ...Record<never>;
    body: GetSharedWorkbookResponseWorkbookNotesEntryBody;
    @maxItems(7)
    categories: GetSharedWorkbookResponseWorkbookNotesEntryCategoriesEntry[];
    @format("date-time") createdAt: string;
    explanationLanguage:
        | GetSharedWorkbookResponseWorkbookNotesEntryExplanationLanguage
        | null;
    id: Identifier;
    studiedLanguage:
        | GetSharedWorkbookResponseWorkbookNotesEntryExplanationLanguage
        | null;
    @maxLength(1000) summary: string;
    @minLength(1) @maxLength(200) title: string;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model GetSharedWorkbookResponseWorkbook {
    ...Record<never>;
    @format("date-time") createdAt: string;
    id: Identifier;
    @maxItems(500) notes: GetSharedWorkbookResponseWorkbookNotesEntry[];
    @minLength(1) @maxLength(200) title: string;
    @format("date-time") updatedAt: string;
    @minValueExclusive(0) version: integer;
}

model GetSharedWorkbookResponse {
    workbook: GetSharedWorkbookResponseWorkbook;
}

model UpdateWorkbookRequest {
    ...Record<never>;
    @minValueExclusive(0) expectedVersion: integer;
    @minLength(1) @maxLength(200) title: string;
}

model DeleteWorkbookRequest {
    ...Record<never>;
    @minValueExclusive(0) expectedVersion: integer;
}

model DeleteWorkbookResponse {
    deleted: true;
}

@format("uuid")
scalar ReplaceWorkbookNotesRequestNoteIdsEntry extends string;

model ReplaceWorkbookNotesRequest {
    ...Record<never>;
    @minValueExclusive(0) expectedVersion: integer;
    @maxItems(500) noteIds: ReplaceWorkbookNotesRequestNoteIdsEntry[];
    acknowledgeSharedAddition?: boolean = false;
}

model IssueWorkbookShareResponse {
    ...Record<never>;
    @pattern("^[A-Za-z0-9_-]{43}$/u") key: string;
    @pattern("^[A-Za-z0-9_-]{32}$/u") locator: string;
}

model RevokeWorkbookShareResponse {
    disabled: true;
}

model CopyWorkbookRequest {
    ...Record<never>;
    id: Identifier;
    @minLength(1) @maxLength(200) title: string;
    @minValueExclusive(0) expectedVersion: integer;
}

model GetWorkbookProgressResponse {
    ...Record<never>;
    @minValue(0) @maxValue(500) completedNotes: integer;
    @minValue(0) @maxValue(500) totalNotes: integer;
    @minValue(0) @maxValue(500) updatedSinceCompletion: integer;
    workbookId: Identifier;
    @minValueExclusive(0) workbookVersion: integer;
}

@useAuth(bearerAuth)
@get
@route("/knowledge/workbooks")
op listWorkbooks(
    @query
    @minLength(64)
    @maxLength(64)
    cursor?: string,

    @query
    @minValue(1)
    @maxValue(500)
    limit?: integer = 50,
): JsonResponse<200, ListWorkbooksResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/workbooks")
op createWorkbook(@body body: CreateWorkbookRequest):
    | JsonResponse<201, CreateWorkbookResponse>
    | KnowledgeFailures;

@get
@route("/knowledge/workbooks/shared/{locator}")
op getSharedWorkbook(@path @pattern("^[A-Za-z0-9_-]{32}$/u") locator: string):
    | JsonResponse<200, GetSharedWorkbookResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@get
@route("/knowledge/workbooks/{workbookId}")
op getWorkbook(@path workbookId: Identifier):
    | JsonResponse<200, CreateWorkbookResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@patch
@route("/knowledge/workbooks/{workbookId}")
op updateWorkbook(
    @path workbookId: Identifier,
    @body body: UpdateWorkbookRequest,
): JsonResponse<200, CreateWorkbookResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@delete
@route("/knowledge/workbooks/{workbookId}")
op deleteWorkbook(
    @path workbookId: Identifier,
    @body body: DeleteWorkbookRequest,
): JsonResponse<200, DeleteWorkbookResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@put
@route("/knowledge/workbooks/{workbookId}/notes")
op replaceWorkbookNotes(
    @path workbookId: Identifier,
    @body body: ReplaceWorkbookNotesRequest,
): JsonResponse<200, CreateWorkbookResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/workbooks/{workbookId}/share")
op issueWorkbookShare(
    @path workbookId: Identifier,
    @body body: DeleteWorkbookRequest,
): JsonResponse<200, IssueWorkbookShareResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@delete
@route("/knowledge/workbooks/{workbookId}/share")
op revokeWorkbookShare(
    @path workbookId: Identifier,
    @body body: DeleteWorkbookRequest,
): JsonResponse<200, RevokeWorkbookShareResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/workbooks/shared/{locator}/copy")
op copySharedWorkbook(
    @path @pattern("^[A-Za-z0-9_-]{32}$/u") locator: string,
    @body body: CreateWorkbookRequest,
): JsonResponse<201, CreateWorkbookResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/workbooks/{workbookId}/copy")
op copyWorkbook(@path workbookId: Identifier, @body body: CopyWorkbookRequest):
    | JsonResponse<201, CreateWorkbookResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@get
@route("/knowledge/workbooks/{workbookId}/progress")
op getWorkbookProgress(
    @path workbookId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
): JsonResponse<200, GetWorkbookProgressResponse> | KnowledgeFailures;
