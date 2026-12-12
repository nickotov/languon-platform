import "./administration.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.AdminOperations;

@minLength(5)
@maxLength(2000)
scalar AdminTranscriptionCurrentBillingEvidence extends string;

@pattern("^[a-z0-9][a-z0-9:._-]{0,127}$/u")
scalar AdminTranscriptionCurrentProcessingControlsRevision extends string;

model AdminTranscriptionCurrent {
    ...Record<never>;
    billingEvidence: AdminTranscriptionCurrentBillingEvidence | null;
    billingRulesVerified: boolean;
    @format("date-time") createdAt: string;
    createdBy: Identifier | null;
    creditsPerMinute: string | null;
    dataSharingAttestedAt: AdminTimestamp | null;
    dataSharingDisabled?: boolean = false;
    dataSharingEvidence?:
        | AdminTranscriptionCurrentBillingEvidence
        | null = null;
    enabled: boolean;
    id: Identifier;
    @minValue(1) @maxValue(5242880) maximumBytes: integer;
    @minValue(1) @maxValue(1800000) maximumDurationMs: integer;
    @minValue(1) @maxValue(2147483647) maximumProviderCostMicros: integer;
    processingControlsRevision?:
        | AdminTranscriptionCurrentProcessingControlsRevision
        | null = null;
    providerPriceRevisionId: Identifier | null;
    @minLength(5) @maxLength(500) reason: string;
    @minValueExclusive(0) version: integer;
}

@pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,6})?$")
scalar AdminProviderPriceCacheReadUsdPerMillionTokens extends string;

model AdminProviderPriceNativeRulesCurrency {
    ...Record<never>;
    @pattern("^[A-Z][A-Z0-9_]{0,15}$") code: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,24})?$") unitDenominator: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,24})?$") usdNumerator: string;
}

model AdminProviderPriceNativeRulesVariantsEntryAppliesDispatchWindowsEntry {
    ...Record<never>;
    @format("date-time") from: string;
    @format("date-time") until: string;
}

@minLength(1)
@maxLength(200)
scalar AdminProviderPriceNativeRulesVariantsEntryAppliesEndpointIdsEntry
    extends string;

model AdminProviderPriceNativeRulesVariantsEntryAppliesInputTokens {
    ...Record<never>;
    @minValue(0) @maxValue(9007199254740991) maxExclusive?: integer;
    @minValue(0) @maxValue(9007199254740991) minInclusive: integer;
}

model AdminProviderPriceNativeRulesVariantsEntryApplies {
    ...Record<never>;
    @minItems(1)
    @maxItems(2048)
    dispatchWindows?: AdminProviderPriceNativeRulesVariantsEntryAppliesDispatchWindowsEntry[];
    @minItems(1)
    @maxItems(128)
    endpointIds?: AdminProviderPriceNativeRulesVariantsEntryAppliesEndpointIdsEntry[];
    inputTokens?: AdminProviderPriceNativeRulesVariantsEntryAppliesInputTokens;
    @minItems(1)
    @maxItems(16)
    serviceTiers?: AdminProviderPriceNativeRulesVariantsEntryAppliesEndpointIdsEntry[];
}

union AdminProviderPriceNativeRulesVariantsEntryComponentsEntryMeter {
    "inputTokens",
    "uncachedInputTokens",
    "outputTokens",
    "cacheReadTokens",
    "cacheWriteTokens",
    "audioInputMilliseconds",
    "audioOutputTokens",
    "characters",
    "requests",
}

model AdminProviderPriceNativeRulesVariantsEntryComponentsEntryRounding {
    ...Record<never>;
    mode: "ceil" | "half-up";
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,24})?$") quantum: string;
}

model AdminProviderPriceNativeRulesVariantsEntryComponentsEntry {
    ...Record<never>;
    chargeWhen: "positive-usage" | "request";
    meter: AdminProviderPriceNativeRulesVariantsEntryComponentsEntryMeter;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,24})?$") minimum?: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,24})?$") pricePerUnit: string;
    rounding?: AdminProviderPriceNativeRulesVariantsEntryComponentsEntryRounding;
    @minValue(1) @maxValue(9007199254740991) unitQuantity: integer;
}

model AdminProviderPriceNativeRulesVariantsEntry {
    ...Record<never>;
    applies: AdminProviderPriceNativeRulesVariantsEntryApplies;
    @minItems(1)
    @maxItems(16)
    components: AdminProviderPriceNativeRulesVariantsEntryComponentsEntry[];
    @minLength(1) @maxLength(200) id: string;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,24})?$") minimumPerRequest?: string;
    totalRounding?: AdminProviderPriceNativeRulesVariantsEntryComponentsEntryRounding;
}

model AdminProviderPriceNativeRules {
    ...Record<never>;
    currency?: AdminProviderPriceNativeRulesCurrency;
    @pattern("^(0|[1-9]\\d{0,11})(\\.\\d{1,24})?$")
    reportedCreditUsdPerCredit?: string;
    @format("date-time") validFrom: string;
    validUntil: AdminTimestamp | null;
    @minItems(1)
    @maxItems(128)
    variants: AdminProviderPriceNativeRulesVariantsEntry[];
    version: 1;
}

@maxLength(2000)
@format("uri")
scalar AdminProviderPriceSourceUrl extends string;

model AdminProviderPrice {
    ...Record<never>;
    cacheReadUsdPerMillionTokens:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    cacheWriteUsdPerMillionTokens:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    @format("date-time") createdAt: string;
    createdBy: Identifier | null;
    @format("date-time") effectiveAt: string;
    id: Identifier;
    inputUsdPerMillionTokens:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    meter:
        | "text-tokens"
        | "speech-characters"
        | "speech-tokens"
        | "audio-duration";
    minimumUsdPerRequest?:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    @minLength(1) @maxLength(200) modelId: string;
    nativeRules?: AdminProviderPriceNativeRules;
    outputUsdPerMillionTokens:
        | AdminProviderPriceCacheReadUsdPerMillionTokens
        | null;
    @minLength(1) @maxLength(200) providerId: string;
    @minLength(5) @maxLength(500) reason: string;
    @minLength(1) @maxLength(200) sourceReference: string;
    sourceUrl: AdminProviderPriceSourceUrl | null;
    usdPer1000Characters: AdminProviderPriceCacheReadUsdPerMillionTokens | null;
    @minValueExclusive(0) version: integer;
}

@pattern("^\\d+$/u")
scalar AdminTranscriptionReadinessBoundedProviderCostMicros extends string;

union AdminTranscriptionReadinessReasonsEntry {
    "disabled",
    "execution_unavailable",
    "credentials_missing",
    "provider_price_missing",
    "provider_price_invalid",
    "billing_unverified",
    "processing_controls_unapproved",
    "data_sharing_unverified",
    "data_sharing_attestation_expired",
    "processing_credentials_changed",
    "tariff_missing",
    "provider_bound_unavailable",
    "provider_budget_exceeded",
}

model AdminTranscriptionReadiness {
    ...Record<never>;
    boundedProviderCostMicros:
        | AdminTranscriptionReadinessBoundedProviderCostMicros
        | null;
    credentialsConfigured: boolean;
    ready: boolean;
    reasons: AdminTranscriptionReadinessReasonsEntry[];
}

model GetAdminTranscriptionResponse {
    ...Record<never>;
    current: AdminTranscriptionCurrent | null;
    modelId: "gpt-transcribe";
    @maxItems(500) prices: AdminProviderPrice[];
    providerId: "openai";
    readiness: AdminTranscriptionReadiness;
    @minValue(0) version: integer;
}

model PreviewAdminTranscriptionRequestConfig {
    ...Record<never>;
    enabled: boolean;
    processingControlsRevision?:
        | AdminTranscriptionCurrentProcessingControlsRevision
        | null = null;
    dataSharingDisabled?: boolean = false;
    dataSharingEvidence?:
        | AdminTranscriptionCurrentBillingEvidence
        | null = null;
    providerPriceRevisionId: Identifier | null;
    creditsPerMinute: string | null;
    @minValue(1) @maxValue(1800000) maximumDurationMs: integer;
    @minValue(1) @maxValue(5242880) maximumBytes: integer;
    @minValue(1) @maxValue(2147483647) maximumProviderCostMicros: integer;
    billingRulesVerified: boolean;
    billingEvidence: AdminTranscriptionCurrentBillingEvidence | null;
}

model PreviewAdminTranscriptionRequest {
    ...Record<never>;
    revisionId: Identifier;
    @minValue(0) @maxValue(2147483646) expectedVersion: integer;
    config: PreviewAdminTranscriptionRequestConfig;
    @minLength(5) @maxLength(500) reason: string;
}

model PreviewAdminTranscriptionResponseProof {
    ...Record<never>;
    @format("date-time") expiresAt: string;
    @pattern("^[A-Za-z0-9_-]{43}$/u") signature: string;
}

model PreviewAdminTranscriptionResponse {
    ...Record<never>;
    proof: PreviewAdminTranscriptionResponseProof;
    readiness: AdminTranscriptionReadiness;
    request: PreviewAdminTranscriptionRequest;
}

model ApplyAdminTranscriptionRequest {
    ...Record<never>;
    request: PreviewAdminTranscriptionRequest;
    proof: PreviewAdminTranscriptionResponseProof;
}

@useAuth(bearerAuth)
@get
@route("/admin/ai/transcription")
op getAdminTranscription():
    | JsonResponse<200, GetAdminTranscriptionResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 413 | 500 | 503,
          Administration.AdminErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/admin/ai/transcription/preview")
op previewAdminTranscription(@body body: PreviewAdminTranscriptionRequest):
    | JsonResponse<200, PreviewAdminTranscriptionResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 413 | 500 | 503,
          Administration.AdminErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/admin/ai/transcription/apply")
op applyAdminTranscription(@body body: ApplyAdminTranscriptionRequest):
    | JsonResponse<200, GetAdminTranscriptionResponse>
    | JsonResponse<
          400 | 401 | 403 | 409 | 413 | 500 | 503,
          Administration.AdminErrorResponse
      >;
