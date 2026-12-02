import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.TextAi;

@minLength(1)
@maxLength(160)
scalar ModelId extends string;

@minValue(0)
@maxValue(9007199254740)
scalar CreditRate extends numeric;

@pattern("^(?:0|[1-9]\\d{0,9})(?:\\.\\d{1,3})?$")
scalar CreditLimit extends string;

enum ModelAvailability {
    available,
    disabled,
    unavailable,
    incompatible,
}

model CreditRates {
    ...Record<never>;
    inputCreditsPerMillionTokens: CreditRate;
    outputCreditsPerMillionTokens: CreditRate;
    cachedInputCreditsPerMillionTokens?: CreditRate | null;
}

model TextAiModel {
    ...Record<never>;
    id: ModelId;
    @minLength(1) @maxLength(200) label: string;
    enabled: boolean;
    capabilities: Capability[];
    availability: ModelAvailability;
    unavailableReason: UnavailableReason | null;
    creditRates: CreditRates;
}

@minLength(1)
@maxLength(100)
scalar Capability extends string;

@maxLength(300)
scalar UnavailableReason extends string;

model ModelCatalog {
    ...Record<never>;
    defaultModelId: ModelId | null;
    models: TextAiModel[];
}

enum PreferenceMode {
    auto,
    explicit,
}

model Preference {
    ...Record<never>;
    mode: PreferenceMode;
    modelId: ModelId | null;
    @minValue(0) version: integer;
    selectedModel: TextAiModel | null;
    maxCreditsPerAction: CreditLimit | null;
}

model PreferenceUpdateFields {
    @minValue(0)
    @maxValue(2147483646)
    expectedVersion: integer;

    maxCreditsPerAction?: CreditLimit;
}

model AutoPreferenceUpdate {
    ...PreferenceUpdateFields;
    ...Record<never>;
    mode: "auto";
}

model ExplicitPreferenceUpdate {
    ...PreferenceUpdateFields;
    ...Record<never>;
    mode: "explicit";
    modelId: ModelId;
}

@oneOf
union PreferenceUpdate {
    AutoPreferenceUpdate,
    ExplicitPreferenceUpdate,
}

enum TextAiErrorCode {
    invalid_request,
    authentication_required,
    forbidden,
    conflict,
    model_unavailable,
    service_unavailable,
    internal_error,
}

model TextAiError {
    ...Record<never>;
    code: TextAiErrorCode;
    message: string;
    correlationId: string;
}

model ErrorResponse {
    ...Record<never>;
    error: TextAiError;
}

alias Failure = JsonResponse<
    400 | 401 | 403 | 409 | 413 | 500 | 503,
    ErrorResponse
>;

@tag("Text AI")
@useAuth(bearerAuth)
@get
@route("/text-ai/models")
op getTextAiModels(): ModelCatalog | Failure;

@tag("Text AI")
@useAuth(bearerAuth)
@get
@route("/users/me/ai-model-preference")
op getTextAiPreference(): Preference | Failure;

@tag("Text AI")
@useAuth(bearerAuth)
@put
@route("/users/me/ai-model-preference")
op updateTextAiPreference(@body body: PreferenceUpdate): Preference | Failure;
