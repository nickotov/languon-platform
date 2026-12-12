import "./administration.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.AdminOperations;

@minLength(1)
@maxLength(300)
scalar AdminAiProviderHealthMessage extends string;

model AdminAiProviderHealth {
    ...Record<never>;
    checkedAt: AdminTimestamp | null;
    message: AdminAiProviderHealthMessage | null;
    status: "available" | "unavailable" | "unverified";
}

model AdminAiProviderModelsEntryCreditPricing {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740) inputCreditsPerMillionTokens: numeric;
    @minValue(0) @maxValue(9007199254740) maxCreditsPerAttempt: numeric;
    @minValue(0)
    @maxValue(9007199254740)
    outputCreditsPerMillionTokens: numeric;
    revision: 1;
}

@maxLength(160)
scalar AdminAiProviderModelsEntryProcessingControlsRevision extends string;

model AdminAiProviderModelsEntry {
    ...Record<never>;
    available: boolean;
    creditPricing: AdminAiProviderModelsEntryCreditPricing;
    @minLength(1) @maxLength(160) id: string;
    @minLength(1) @maxLength(160) label: string;
    processingApprovalRequired?: boolean;
    processingControlsRevision?:
        | AdminAiProviderModelsEntryProcessingControlsRevision
        | null;
    retired?: boolean;
    @minItems(1) supportedFormats: AdminAuditEventTargetId[];
    unavailableReason: AdminAiProviderHealthMessage | null;
}

model AdminAiProvider {
    ...Record<never>;
    credentialStatus: "configured" | "missing";
    health: AdminAiProviderHealth;
    id: "deepseek" | "kie" | "evolink" | "openrouter";
    @minLength(1) @maxLength(80) label: string;
    @minItems(1) models: AdminAiProviderModelsEntry[];
}

model AdminAiSettings {
    ...Record<never>;
    activeProvider: "deepseek" | "kie" | "evolink" | "openrouter" | null;
    defaultModel: AdminAuditEventTargetId | null;
    enabledModels: AdminAuditEventTargetId[];
    updatedAt: AdminTimestamp | null;
    @minValue(0) version: integer;
}

model GetAdminAiSettingsResponse {
    ...Record<never>;
    providers: AdminAiProvider[];
    settings: AdminAiSettings;
}

model UpdateAdminAiSettingsRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    activeProvider: "deepseek" | "kie" | "evolink" | "openrouter";
    @minLength(1) @maxLength(160) defaultModel: string;
    @minItems(1) @maxItems(32) enabledModels: AdminAuditEventTargetId[];
    @minLength(5) @maxLength(500) reason: string;
}

model AdminTextAiProbeLimits {
    cooldownSeconds: integer;
    dailyMaximumCostUsd: string;
    evidenceHours: integer;
    maximumCostUsd: string;
}

union AdminTextAiProbeFailure {
    "model_retired",
    "authorization_failed",
    "provider_credits_exhausted",
    "rate_limited",
    "timeout",
    "invalid_output",
    "provider_unavailable",
    "execution_unknown",
    "budget_insufficient",
}

model AdminTextAiProbe {
    completedAt: AdminTimestamp | null;
    elapsedMs: AdminAuditEventAfterVersion | null;
    evidenceExpiresAt: AdminTimestamp | null;
    failure: AdminTextAiProbeFailure | null;
    firstOutputMs: AdminAuditEventAfterVersion | null;
    flowId: string | null;
    id: Identifier;
    inputTokens: AdminAuditEventAfterVersion | null;
    kind: "quick" | "flow";
    maximumCostUsd: string;
    measurement: "measured" | "estimated" | "unknown";
    outputTokens: AdminAuditEventAfterVersion | null;
    providerCostUsd: string | null;
    recoveredAt?: AdminTimestamp | null;
    routeId: string;
    @format("date-time") startedAt: string;
    state: "running" | "passed" | "failed";
}

model ListAdminTextAiProbesResponse {
    limits: AdminTextAiProbeLimits;
    probes: AdminTextAiProbe[];
}

model RunAdminTextAiProbeRequest {
    ...Record<never>;
    @minLength(1) @maxLength(240) routeId: string;
    @pattern("^(0|[1-9][0-9]{0,5})(\\.[0-9]{1,6})?$")
    approvedMaximumCostUsd: string;
    kind: "quick" | "flow";
    @minLength(1) @maxLength(80) flowId?: string;
}

model RecoverAdminTextAiProbeRequest {
    ...Record<never>;
    @minLength(10) @maxLength(500) reason: string;
    confirmedUpstreamStopped: true;
}

model AdminAiCatalogSummaryReferencesEntry {
    ...Record<never>;

    @minLength(1)
    @maxLength(160)
    @pattern("^[A-Za-z0-9][A-Za-z0-9_.:-]*$/u")
    id: string;

    kind: "agent" | "tool" | "prompt";
}

model AdminAiCatalogSummary {
    ...Record<never>;
    @maxLength(8000) description: string;

    @minLength(1)
    @maxLength(160)
    @pattern("^[A-Za-z0-9][A-Za-z0-9_.:-]*$/u")
    id: string;

    kind: "agent" | "tool" | "prompt";
    @minLength(1) @maxLength(100) module: string;
    @minLength(1) @maxLength(200) name: string;
    @maxItems(100) references: AdminAiCatalogSummaryReferencesEntry[];
    scope: "application" | "development" | "template";
}

model ListAdminAiCatalogResponse {
    ...Record<never>;
    @maxItems(1000) entries: AdminAiCatalogSummary[];
}

@maxLength(8000)
scalar AdminAiCatalogEntry1LimitationsEntry extends string;

model AdminAiCatalogEntry1StaticInstructionsEntry {
    ...Record<never>;
    @minLength(1) label: string;
    @maxLength(200000) text: string;
}

model AdminAiCatalogEntry1 {
    ...Record<never>;
    @maxLength(8000) description: string;

    @minLength(1)
    @maxLength(160)
    @pattern("^[A-Za-z0-9][A-Za-z0-9_.:-]*$/u")
    id: string;

    kind: "agent";
    @maxItems(30) limitations: AdminAiCatalogEntry1LimitationsEntry[];
    @minLength(1) @maxLength(100) module: string;
    @minLength(1) @maxLength(200) name: string;
    @maxItems(100) references: AdminAiCatalogSummaryReferencesEntry[];
    scope: "application" | "development" | "template";
    @maxItems(100)
    staticInstructions: AdminAiCatalogEntry1StaticInstructionsEntry[];
}

model AdminAiCatalogEntry2InputSchema {
    ...Record<unknown | null>;
}

model AdminAiCatalogEntry2 {
    ...Record<never>;
    @maxLength(8000) description: string;

    @minLength(1)
    @maxLength(160)
    @pattern("^[A-Za-z0-9][A-Za-z0-9_.:-]*$/u")
    id: string;

    inputSchema: AdminAiCatalogEntry2InputSchema | null;
    kind: "tool";
    @maxItems(30) limitations: AdminAiCatalogEntry1LimitationsEntry[];
    @minLength(1) @maxLength(100) module: string;
    @minLength(1) @maxLength(200) name: string;
    outputSchema: AdminAiCatalogEntry2InputSchema | null;
    @maxItems(100) references: AdminAiCatalogSummaryReferencesEntry[];
    requestContextSchema: AdminAiCatalogEntry2InputSchema | null;
    scope: "application" | "development" | "template";
}

model AdminAiCatalogEntry3 {
    ...Record<never>;
    @maxLength(200000) content: string;
    @maxLength(8000) description: string;

    @minLength(1)
    @maxLength(160)
    @pattern("^[A-Za-z0-9][A-Za-z0-9_.:-]*$/u")
    id: string;

    kind: "prompt";
    @maxItems(30) limitations: AdminAiCatalogEntry1LimitationsEntry[];
    @minLength(1) @maxLength(100) module: string;
    @minLength(1) @maxLength(200) name: string;
    @maxItems(100) references: AdminAiCatalogSummaryReferencesEntry[];
    scope: "application" | "development" | "template";
    @minLength(1) @maxLength(500) sourcePath: string;
}

@oneOf
union AdminAiCatalogEntry {
    AdminAiCatalogEntry1,
    AdminAiCatalogEntry2,
    AdminAiCatalogEntry3,
}

model GetAdminAiCatalogEntryResponse {
    ...Record<never>;
    entry: AdminAiCatalogEntry;
}

union AdminAiRouteRuntimeHealthReason {
    "model_retired",
    "model_unavailable",
    "authorization_failed",
    "invalid_output",
    "rate_limited",
    "provider_credits_exhausted",
    "provider_unavailable",
    "schema_incompatible",
    "request_rejected",
}

model AdminAiRouteRuntimeHealth {
    @format("date-time") observedAt: string;
    reason: AdminAiRouteRuntimeHealthReason;
}

union AdminAiRouteSupportedFlowsEntry {
    "single-card",
    "card-authoring",
    "pasted-terms",
    "import-pairs",
    "document-terms",
    "sentence-generation",
    "sentence-check",
    "text-detection",
    "text-translation",
    "text-selection-card",
    "conversation",
    "portrait-interview",
}

model AdminAiRoute {
    configured: boolean;
    label: string;
    modelId: string;
    processingEligible: boolean;
    providerId: string;
    retired: boolean;

    @minLength(3)
    @maxLength(240)
    @pattern("^[a-z][a-z0-9-]*\\/[^\\s]+$")
    routeId: string;

    runtimeHealth?: AdminAiRouteRuntimeHealth | null;
    supportedFlows: AdminAiRouteSupportedFlowsEntry[];
}

@minLength(3)
@maxLength(240)
@pattern("^[a-z][a-z0-9-]*\\/[^\\s]+$")
scalar AdminAiRoutingConfigDefaultFallbackRouteIdsEntry extends string;

model AdminAiRoutingConfigDefault {
    ...Record<never>;
    @maxItems(4)
    fallbackRouteIds: AdminAiRoutingConfigDefaultFallbackRouteIdsEntry[];

    @minLength(3)
    @maxLength(240)
    @pattern("^[a-z][a-z0-9-]*\\/[^\\s]+$")
    primaryRouteId: string;
}

@minValue(0)
@maxValue(9007199254740)
scalar AdminAiRoutingConfigFlowTariffsCardAuthoringCachedInputCreditsPerMillionTokens
    extends numeric;

model AdminAiRoutingConfigFlowTariffsCardAuthoring {
    ...Record<never>;
    cachedInputCreditsPerMillionTokens?:
        | AdminAiRoutingConfigFlowTariffsCardAuthoringCachedInputCreditsPerMillionTokens
        | null;
    @minValue(0) @maxValue(9007199254740) inputCreditsPerMillionTokens: numeric;
    @minValue(0)
    @maxValue(9007199254740)
    outputCreditsPerMillionTokens: numeric;
}

model AdminAiRoutingConfigFlowTariffs {
    `card-authoring`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    conversation?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `document-terms`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `import-pairs`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `pasted-terms`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `portrait-interview`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `sentence-check`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `sentence-generation`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `single-card`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `text-detection`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `text-selection-card`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
    `text-translation`?: AdminAiRoutingConfigFlowTariffsCardAuthoring;
}

model AdminAiRoutingConfigOverrides {
    `card-authoring`?: AdminAiRoutingConfigDefault;
    conversation?: AdminAiRoutingConfigDefault;
    `document-terms`?: AdminAiRoutingConfigDefault;
    `import-pairs`?: AdminAiRoutingConfigDefault;
    `pasted-terms`?: AdminAiRoutingConfigDefault;
    `portrait-interview`?: AdminAiRoutingConfigDefault;
    `sentence-check`?: AdminAiRoutingConfigDefault;
    `sentence-generation`?: AdminAiRoutingConfigDefault;
    `single-card`?: AdminAiRoutingConfigDefault;
    `text-detection`?: AdminAiRoutingConfigDefault;
    `text-selection-card`?: AdminAiRoutingConfigDefault;
    `text-translation`?: AdminAiRoutingConfigDefault;
}

model AdminAiRoutingConfig {
    ...Record<never>;
    default: AdminAiRoutingConfigDefault;
    @maxItems(32)
    enabledRouteIds: AdminAiRoutingConfigDefaultFallbackRouteIdsEntry[];
    flowTariffs: AdminAiRoutingConfigFlowTariffs;
    overrides: AdminAiRoutingConfigOverrides;
}

model AdminAiRoutingRevision {
    configuration: AdminAiRoutingConfig;
    @format("date-time") createdAt: string;
    id: Identifier;
    @minValueExclusive(0) version: integer;
}

model GetAdminAiRoutingResponse {
    catalog: AdminAiRoute[];
    revision: AdminAiRoutingRevision | null;
}

model PublishAdminAiRoutingRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    configuration: AdminAiRoutingConfig;
    @minLength(3) @maxLength(500) reason: string;
}

model DisableAdminAiRouteRequest {
    ...Record<never>;
    @minValueExclusive(0) expectedVersion: integer;

    @minLength(3)
    @maxLength(240)
    @pattern("^[a-z][a-z0-9-]*\\/[^\\s]+$")
    routeId: string;

    @minLength(3) @maxLength(500) reason: string;
}

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai-settings")
op getAdminAiSettings():
    | JsonResponse<200, GetAdminAiSettingsResponse>
    | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@patch
@route("/admin/ai-settings")
op updateAdminAiSettings(@body body: UpdateAdminAiSettingsRequest):
    | JsonResponse<200, GetAdminAiSettingsResponse>
    | AdminHttpFailures;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai-settings/probes")
op listAdminTextAiProbes():
    | JsonResponse<200, ListAdminTextAiProbesResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 429 | 503,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/ai-settings/probes")
op runAdminTextAiProbe(@body body: RunAdminTextAiProbeRequest):
    | JsonResponse<200, AdminTextAiProbe>
    | JsonResponse<
          400 | 401 | 403 | 409 | 429 | 503,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/ai-settings/probes/{probeId}/recover")
op recoverAdminTextAiProbe(
    @path probeId: Identifier,
    @body body: RecoverAdminTextAiProbeRequest,
):
    | JsonResponse<200, AdminTextAiProbe>
    | JsonResponse<
          400 | 401 | 403 | 409 | 429 | 503,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai-catalog")
op listAdminAiCatalog():
    | JsonResponse<200, ListAdminAiCatalogResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 500 | 503,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai-catalog/{kind}/{id}")
op getAdminAiCatalogEntry(
    @path kind: "agent" | "tool" | "prompt",

    @path
    @minLength(1)
    @maxLength(160)
    @pattern("^[A-Za-z0-9][A-Za-z0-9_.:-]*$/u")
    id: string,
):
    | JsonResponse<200, GetAdminAiCatalogEntryResponse>
    | JsonResponse<
          400 | 401 | 403 | 404 | 500 | 503,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai/routing")
op getAdminAiRouting():
    | JsonResponse<200, GetAdminAiRoutingResponse>
    | JsonResponse<400 | 401 | 403 | 409, Administration.AdminErrorResponse>;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/ai/routing")
op publishAdminAiRouting(@body body: PublishAdminAiRoutingRequest):
    | JsonResponse<200, GetAdminAiRoutingResponse>
    | JsonResponse<400 | 401 | 403 | 409, Administration.AdminErrorResponse>;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/ai/routing/disable")
op disableAdminAiRoute(@body body: DisableAdminAiRouteRequest):
    | JsonResponse<200, GetAdminAiRoutingResponse>
    | JsonResponse<400 | 401 | 403 | 409, Administration.AdminErrorResponse>;
