import "./administration.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.AdminOperations;

@minValue(0)
@maxValue(1000000000)
scalar AdminModelPriceCachedInputCreditsPerMillionTokens extends numeric;

@minValueExclusive(0)
@maxValue(1000000000)
scalar AdminModelPriceCreditsPer1000Characters extends numeric;

model AdminModelPrice {
    ...Record<never>;
    cachedInputCreditsPerMillionTokens?:
        | AdminModelPriceCachedInputCreditsPerMillionTokens
        | null;
    creditsPer1000Characters: AdminModelPriceCreditsPer1000Characters | null;
    inputCreditsPerMillionTokens:
        | AdminModelPriceCachedInputCreditsPerMillionTokens
        | null;
    meter: "speech-characters" | "text-tokens";
    minimumCredits: AdminModelPriceCachedInputCreditsPerMillionTokens | null;
    @minLength(1) @maxLength(128) modelId: string;
    outputCreditsPerMillionTokens:
        | AdminModelPriceCachedInputCreditsPerMillionTokens
        | null;
    @minLength(1) @maxLength(128) providerId: string;
    provisional: boolean;
    rateRevisionId: Identifier | null;
    updatedAt: AdminTimestamp | null;
    @minValue(0) version: integer;
}

model ListAdminModelPricesResponse {
    ...Record<never>;
    @maxItems(100) prices: AdminModelPrice[];
}

model PublishAdminModelPriceRequest {
    ...Record<never>;
    @minLength(1) @maxLength(128) providerId: string;
    @minLength(1) @maxLength(128) modelId: string;
    meter: "speech-characters" | "text-tokens";
    creditsPer1000Characters: AdminModelPriceCreditsPer1000Characters | null;
    minimumCredits: AdminModelPriceCachedInputCreditsPerMillionTokens | null;
    inputCreditsPerMillionTokens:
        | AdminModelPriceCachedInputCreditsPerMillionTokens
        | null;
    outputCreditsPerMillionTokens:
        | AdminModelPriceCachedInputCreditsPerMillionTokens
        | null;
    cachedInputCreditsPerMillionTokens?:
        | AdminModelPriceCachedInputCreditsPerMillionTokens
        | null;
    provisional: boolean;
    @minValue(0) expectedVersion: integer;
    @minLength(5) @maxLength(500) reason: string;
}

union AdminCapabilityPolicyCapability {
    "portrait-interview",
    "conversation",
    "dictionary-generation",
    "sentence-generation",
    "text-translation",
    "speech",
}

model AdminCapabilityPolicy {
    capability: AdminCapabilityPolicyCapability;
    funding: "customer" | "operator";
    revisionId: Identifier | null;
    updatedAt: AdminTimestamp | null;
    @minValue(0) version: integer;
}

model ListAdminCapabilityPoliciesResponse {
    policies: AdminCapabilityPolicy[];
}

model PublishAdminCapabilityPolicyRequest {
    capability: AdminCapabilityPolicyCapability;
    @minValue(0) expectedVersion: integer;
    funding: "customer" | "operator";
    @minLength(5) @maxLength(500) reason: string;
}

@pattern("^(?:0|[1-9]\\d{0,9})(?:\\.\\d{1,3})?$")
scalar GetAdminAccountingSettingsResponseDefaultMaxCreditsPerAction
    extends string;

@pattern("^(0|[1-9][0-9]{0,8})(\\.[0-9]{1,6})?$/u")
scalar GetAdminAccountingSettingsResponseMaxProviderCostUsdPerAccountDay
    extends string;

model GetAdminAccountingSettingsResponse {
    defaultMaxCreditsPerAction:
        | GetAdminAccountingSettingsResponseDefaultMaxCreditsPerAction
        | null;
    maxProviderCostUsdPerAccountDay?:
        | GetAdminAccountingSettingsResponseMaxProviderCostUsdPerAccountDay
        | null = null;
    maxProviderCostUsdPerAction?:
        | GetAdminAccountingSettingsResponseMaxProviderCostUsdPerAccountDay
        | null = null;
    maxProviderCostUsdPerDay?:
        | GetAdminAccountingSettingsResponseMaxProviderCostUsdPerAccountDay
        | null = null;
    @minValue(0) version: integer;
}

model PublishAdminAccountingSettingsRequest {
    @minValue(0) expectedVersion: integer;
    defaultMaxCreditsPerAction:
        | GetAdminAccountingSettingsResponseDefaultMaxCreditsPerAction
        | null;
    maxProviderCostUsdPerAction?:
        | GetAdminAccountingSettingsResponseMaxProviderCostUsdPerAccountDay
        | null = null;
    maxProviderCostUsdPerAccountDay?:
        | GetAdminAccountingSettingsResponseMaxProviderCostUsdPerAccountDay
        | null = null;
    maxProviderCostUsdPerDay?:
        | GetAdminAccountingSettingsResponseMaxProviderCostUsdPerAccountDay
        | null = null;
    @minLength(5) @maxLength(500) reason: string;
}

@pattern("^[A-Z]{3}$")
scalar RecordAdminAccountingEntryRequest1OriginalCurrency extends string;

@pattern("^\\d{1,15}(\\.\\d{1,6})?$")
scalar RecordAdminAccountingEntryRequest1OriginalAmount extends string;

model RecordAdminAccountingEntryRequest1 {
    ...Record<never>;
    idempotencyKey: Identifier;
    @format("date-time") occurredAt: string;
    @minLength(1) @maxLength(200) reference: string;
    @minLength(5) @maxLength(500) reason: string;
    source: "manual";
    kind: "payment";
    ownerId: Identifier;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") amountUsd: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") feeUsd: string;
    @pattern("^(0|[1-9]\\d{0,12})(\\.\\d{1,3})?$") credits: string;
    originalCurrency?:
        | RecordAdminAccountingEntryRequest1OriginalCurrency
        | null = null;
    originalAmount?:
        | RecordAdminAccountingEntryRequest1OriginalAmount
        | null = null;
}

model RecordAdminAccountingEntryRequest2 {
    ...Record<never>;
    idempotencyKey: Identifier;
    @format("date-time") occurredAt: string;
    @minLength(1) @maxLength(200) reference: string;
    @minLength(5) @maxLength(500) reason: string;
    source: "manual";
    kind: "refund";
    paymentId: Identifier;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") amountUsd: string;
    @pattern("^(0|[1-9]\\d{0,12})(\\.\\d{1,3})?$")
    revokeAvailableCredits: string;
}

model RecordAdminAccountingEntryRequest3 {
    ...Record<never>;
    idempotencyKey: Identifier;
    @format("date-time") occurredAt: string;
    @minLength(1) @maxLength(200) reference: string;
    @minLength(5) @maxLength(500) reason: string;
    source: "manual";
    kind: "provider_deposit";
    @minLength(1) @maxLength(200) providerId: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") amountUsd: string;
}

model RecordAdminAccountingEntryRequest4 {
    ...Record<never>;
    idempotencyKey: Identifier;
    @format("date-time") occurredAt: string;
    @minLength(1) @maxLength(200) reference: string;
    @minLength(5) @maxLength(500) reason: string;
    source: "manual";
    kind: "provider_balance";
    @minLength(1) @maxLength(200) providerId: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") amountUsd: string;
}

model RecordAdminAccountingEntryRequest5 {
    ...Record<never>;
    idempotencyKey: Identifier;
    @format("date-time") occurredAt: string;
    @minLength(1) @maxLength(200) reference: string;
    @minLength(5) @maxLength(500) reason: string;
    source: "manual";
    kind: "provider_bill";
    @minLength(1) @maxLength(200) providerId: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") amountUsd: string;
    @format("date-time") periodStart: string;
    @format("date-time") periodEnd: string;
}

@oneOf
union RecordAdminAccountingEntryRequest {
    RecordAdminAccountingEntryRequest1,
    RecordAdminAccountingEntryRequest2,
    RecordAdminAccountingEntryRequest3,
    RecordAdminAccountingEntryRequest4,
    RecordAdminAccountingEntryRequest5,
}

model RecordAdminAccountingEntryResponse {
    @format("date-time") createdAt: string;
    createdBy: Identifier | null;
    data: RecordAdminAccountingEntryRequest;
    grantId: Identifier | null;
    id: Identifier;
}

model ListAdminAccountingRecordsResponse {
    records: RecordAdminAccountingEntryResponse[];
}

model AdminCashSummary {
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") feesUsd: string;
    netReceiptsUsd: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") paymentsUsd: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") refundsUsd: string;
}

model AdminAccountingProviderBillsEntry {
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") calculatedExpenseUsd: string;
    id: Identifier;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") invoiceUsd: string;
    @format("date-time") periodEnd: string;
    @format("date-time") periodStart: string;
    unallocatedAdjustmentUsd: string;
    @minValue(0) unknownCount: integer;
}

model AdminAccountingProvider {
    balanceObservedAt: AdminTimestamp | null;
    bills: AdminAccountingProviderBillsEntry[];
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") calculatedExpenseUsd: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") depositsUsd: string;
    estimatedRemainingUsd: string;
    latestBalanceUsd: AdminProviderPriceCacheReadUsdPerMillionTokens | null;
    providerId: string;
}

model AdminUsageSummary {
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$")
    allocatedPurchaseValueUsd: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") calculatedExpenseUsd: string;
    complete: boolean;
    @minValue(0) estimatedCount: integer;
    manualUnallocatedAdjustmentUsd: string;
    @minValue(0) measuredCount: integer;
    operationalMarginUsd: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$")
    refundedConsumedValueUsd: string;
    @minValue(0) unknownCount: integer;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$")
    unusedPurchaseValueUsd: string;
}

model GetAdminAccountingReportResponse {
    cash: AdminCashSummary;
    @format("date-time") from: string;
    @format("date-time") generatedAt: string;
    providers: AdminAccountingProvider[];
    @format("date-time") to: string;
    usage: AdminUsageSummary;
}

@pattern("^(0|[1-9]\\d{0,12})(\\.\\d{1,3})?$")
scalar GetAdminRefundContextResponseAvailableCredits extends string;

model GetAdminRefundContextResponse {
    availableCredits: GetAdminRefundContextResponseAvailableCredits | null;
    consumedCredits: GetAdminRefundContextResponseAvailableCredits | null;
    grantId: Identifier | null;
    ownerId: Identifier | null;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") paidUsd: string;
    paymentId: Identifier;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$") refundedUsd: string;
    reservedCredits: GetAdminRefundContextResponseAvailableCredits | null;
    revokedCredits: GetAdminRefundContextResponseAvailableCredits | null;
}

model ListAdminProviderPricesResponse {
    prices: AdminProviderPrice[];
}

model PublishAdminProviderPriceRequest {
    ...Record<never>;
    @minLength(1) @maxLength(200) providerId: string;
    @minLength(1) @maxLength(200) modelId: string;
    meter:
        | "text-tokens"
        | "speech-characters"
        | "speech-tokens"
        | "audio-duration";
    nativeRules?: AdminProviderPriceNativeRules;
    inputUsdPerMillionTokens:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    outputUsdPerMillionTokens:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    cacheReadUsdPerMillionTokens:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    cacheWriteUsdPerMillionTokens:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    usdPer1000Characters: AdminProviderPriceCacheReadUsdPerMillionTokens | null;
    minimumUsdPerRequest?:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    @format("date-time") effectiveAt: string;
    @minLength(1) @maxLength(200) sourceReference: string;
    sourceUrl: AdminProviderPriceSourceUrl | null;
    @minLength(5) @maxLength(500) reason: string;
    @minValue(0) @maxValue(2147483646) expectedVersion: integer;
}

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai/model-prices")
op listAdminModelPrices():
    | JsonResponse<200, ListAdminModelPricesResponse>
    | JsonResponse<400 | 401 | 403 | 409, Administration.AdminErrorResponse>;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/ai/model-prices")
op publishAdminModelPrice(@body body: PublishAdminModelPriceRequest):
    | JsonResponse<200, AdminModelPrice>
    | JsonResponse<400 | 401 | 403 | 409, Administration.AdminErrorResponse>;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai/capability-policies")
op listAdminCapabilityPolicies():
    | JsonResponse<200, ListAdminCapabilityPoliciesResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 500,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/ai/capability-policies")
op publishAdminCapabilityPolicy(
    @body body: PublishAdminCapabilityPolicyRequest,
):
    | JsonResponse<200, AdminCapabilityPolicy>
    | JsonResponse<
          400 | 401 | 403 | 409 | 500,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai/accounting-settings")
op getAdminAccountingSettings():
    | JsonResponse<200, GetAdminAccountingSettingsResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 500,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@patch
@route("/admin/ai/accounting-settings")
op publishAdminAccountingSettings(
    @body body: PublishAdminAccountingSettingsRequest,
):
    | JsonResponse<200, GetAdminAccountingSettingsResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 500,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/ai/accounting/records")
op recordAdminAccountingEntry(@body body: RecordAdminAccountingEntryRequest):
    | JsonResponse<200, RecordAdminAccountingEntryResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 503,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai/accounting/records")
op listAdminAccountingRecords(
    @query @format("date-time") before?: string,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 50,
):
    | JsonResponse<200, ListAdminAccountingRecordsResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 503,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai/accounting/report")
op getAdminAccountingReport(
    @query @format("date-time") from: string,
    @query @format("date-time") to: string,
):
    | JsonResponse<200, GetAdminAccountingReportResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 503,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai/accounting/records/{paymentId}/refund-context")
op getAdminRefundContext(@path paymentId: Identifier):
    | JsonResponse<200, GetAdminRefundContextResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 503,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/ai/accounting/provider-prices")
op listAdminProviderPrices():
    | JsonResponse<200, ListAdminProviderPricesResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 413,
          Administration.AdminErrorResponse
      >;

@tag("Administration")
@useAuth(bearerAuth)
@post
@route("/admin/ai/accounting/provider-prices")
op publishAdminProviderPrice(@body body: PublishAdminProviderPriceRequest):
    | JsonResponse<200, AdminProviderPrice>
    | JsonResponse<
          400 | 401 | 403 | 409 | 413,
          Administration.AdminErrorResponse
      >;
