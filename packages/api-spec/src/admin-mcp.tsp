import "./administration.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.AdminOperations;

@pattern("^[a-z][a-z0-9.-]{1,99}$")
scalar AdminMcpTokenAllowedActionsEntry extends string;

model AdminMcpTokenLimitsCreditGrants {
    ...Record<never>;
    @pattern("^(?:0|[1-9]\\d{0,11})(?:\\.\\d{1,6})?$") perDay: string;
    @pattern("^(?:0|[1-9]\\d{0,11})(?:\\.\\d{1,6})?$") perOperation: string;
}

model AdminMcpTokenLimitsModelChecks {
    ...Record<never>;
    @minValue(1) @maxValue(10) concurrency?: integer = 1;
    @pattern("^(?:0|[1-9]\\d{0,11})(?:\\.\\d{1,6})?$")
    perCheckUsd?: string = "0.05";
    @pattern("^(?:0|[1-9]\\d{0,11})(?:\\.\\d{1,6})?$")
    perDayUsd?: string = "0.5";
}

model AdminMcpTokenLimitsSpendingLimits {
    ...Record<never>;
    @pattern("^(?:0|[1-9]\\d{0,11})(?:\\.\\d{1,6})?$")
    maximumCreditsPerAction: string;
    @pattern("^(?:0|[1-9]\\d{0,11})(?:\\.\\d{1,6})?$")
    maximumProviderUsdGloballyDay: string;
    @pattern("^(?:0|[1-9]\\d{0,11})(?:\\.\\d{1,6})?$")
    maximumProviderUsdPerAccountDay: string;
    @pattern("^(?:0|[1-9]\\d{0,11})(?:\\.\\d{1,6})?$")
    maximumProviderUsdPerAction: string;
}

model AdminMcpTokenLimits {
    ...Record<never>;
    creditGrants?: AdminMcpTokenLimitsCreditGrants;
    creditRevocations?: AdminMcpTokenLimitsCreditGrants;
    modelChecks?: AdminMcpTokenLimitsModelChecks;
    spendingLimits?: AdminMcpTokenLimitsSpendingLimits;
}

union AdminMcpTokenPermissionsEntry {
    "users.read",
    "financial-reports.read",
    "providers.read",
    "model-checks.run",
    "routing.write",
    "customer-tariffs.write",
    "provider-prices.write",
    "spending-limits.write",
    "credits.grant",
    "credits.revoke",
}

model AdminMcpToken {
    ...Record<never>;
    @maxItems(64) allowedActions: AdminMcpTokenAllowedActionsEntry[];
    @format("date-time") createdAt: string;
    @format("date-time") expiresAt: string;
    id: Identifier;
    lastUsedAt: AdminTimestamp | null;
    limits: AdminMcpTokenLimits;
    name: string;
    ownerUserId: Identifier;
    permissions: AdminMcpTokenPermissionsEntry[];
    revokedAt: AdminTimestamp | null;
}

model ListAdminMcpTokensResponse {
    ...Record<never>;
    tokens: AdminMcpToken[];
}

model McpTokenError {
    code: string;
    correlationId: Identifier;
    message: string;
}

model McpTokenErrorResponse {
    error: McpTokenError;
}

model IssueAdminMcpTokenRequest {
    ...Record<never>;
    @minLength(1) @maxLength(80) name: string;
    @minValue(1) @maxValue(90) expiresInDays?: integer = 30;
    @maxItems(10) permissions?: AdminMcpTokenPermissionsEntry[] = #[
        "users.read",
        "financial-reports.read",
        "providers.read"
    ];
    limits?: AdminMcpTokenLimits = #{};
    @minLength(5) @maxLength(500) reason: string;
}

model IssueAdminMcpTokenResponse {
    ...Record<never>;
    secret: string;
    token: AdminMcpToken;
}

model RevokeAdminMcpTokenRequest {
    ...Record<never>;
    @minLength(5) @maxLength(500) reason: string;
}

model RevokeAdminMcpTokenResponse {
    success: true;
}

model AdminMcpAuditEvent {
    ...Record<never>;
    action: string;
    actorUserId: Identifier;
    correlationId: Identifier;
    id: Identifier;
    metadata: AdminAiCatalogEntry2InputSchema;
    @format("date-time") occurredAt: string;
    outcome: "success" | "rejected";
    reason: string;
    target: string;
    tokenId: Identifier | null;
}

model ListAdminMcpAuditEventsResponse {
    ...Record<never>;
    events: AdminMcpAuditEvent[];
    @minValue(1) page: integer;
    @minValue(1) pageSize: integer;
    @minValue(0) total: integer;
}

@tag("Admin MCP")
@useAuth(bearerAuth)
@get
@route("/admin/mcp/tokens")
op listAdminMcpTokens():
    | JsonResponse<200, ListAdminMcpTokensResponse>
    | JsonResponse<400 | 401 | 403 | 404 | 413 | 500, McpTokenErrorResponse>;

@tag("Admin MCP")
@useAuth(bearerAuth)
@post
@route("/admin/mcp/tokens")
op issueAdminMcpToken(@body body: IssueAdminMcpTokenRequest):
    | JsonResponse<201, IssueAdminMcpTokenResponse>
    | JsonResponse<400 | 401 | 403 | 404 | 413 | 500, McpTokenErrorResponse>;

@tag("Admin MCP")
@useAuth(bearerAuth)
@post
@route("/admin/mcp/tokens/{tokenId}/revoke")
op revokeAdminMcpToken(
    @path tokenId: Identifier,
    @body body: RevokeAdminMcpTokenRequest,
):
    | JsonResponse<200, RevokeAdminMcpTokenResponse>
    | JsonResponse<400 | 401 | 403 | 404 | 413 | 500, McpTokenErrorResponse>;

@tag("Admin MCP")
@useAuth(bearerAuth)
@get
@route("/admin/mcp/audit")
op listAdminMcpAuditEvents(
    @query
    @minValue(1)
    @maxValue(10000)
    page?: integer = 1,

    @query
    @minValue(1)
    @maxValue(100)
    pageSize?: integer = 25,
):
    | JsonResponse<200, ListAdminMcpAuditEventsResponse>
    | JsonResponse<400 | 401 | 403 | 404 | 413 | 500, McpTokenErrorResponse>;
