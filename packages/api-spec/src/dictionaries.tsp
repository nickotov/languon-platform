import "./http.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.Dictionaries;

@minLength(1)
@maxLength(100)
scalar LanguageDisplayName extends string;

model LanguageDisplayNames {
    ...Record<never>;
    en: LanguageDisplayName;
    ru: LanguageDisplayName;
    fr: LanguageDisplayName;
    es: LanguageDisplayName;
}

union SupportedLanguageTag {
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

model LanguageCatalogEntry {
    ...Record<never>;
    tag: SupportedLanguageTag;
    direction: "ltr" | "rtl";
    displayNames: LanguageDisplayNames;
}

model LanguageCatalog {
    ...Record<never>;
    catalogVersion: 1;
    languages: LanguageCatalogEntry[];
}

enum DictionaryErrorCode {
    authentication_required,
    recent_authentication_required,
    dictionary_not_found,
    card_not_found,
    generation_job_not_found,
    generation_not_available,
    ai_credits_exhausted,
    action_confirmation_required,
    generation_not_reviewable,
    generation_proposal_expired,
    generation_candidate_conflict,
    shared_dictionary_not_found,
    invalid_request,
    version_conflict,
    idempotency_conflict,
    deletion_busy,
    language_pair_locked,
    card_capacity_exceeded,
    owner_capacity_exceeded,
    rate_limited,
    service_unavailable,
    internal_error,
}

model ActionAllowanceQuote {
    ...Record<never>;
    id: Identifier;
    maximumCredits: string;
    @minValue(1) @maxValue(10000) approximateOutputTokens: integer;
    @format("date-time") expiresAt: string;
}

model DictionaryErrorDetail {
    ...Record<never>;
    code: DictionaryErrorCode;
    @minLength(1) @maxLength(300) message: string;
    correlationId: CorrelationId;
    @minValueExclusive(0) @maxValue(86400) retryAfterSeconds?: integer;
    details?: {
        ...Record<never>;
        quote: ActionAllowanceQuote;
    };
}

model DictionaryErrorResponse {
    ...Record<never>;
    error: DictionaryErrorDetail;
}

alias DictionaryFailures = JsonResponse<
    400 | 401 | 402 | 404 | 409 | 413 | 429 | 500 | 503,
    DictionaryErrorResponse
>;

@tag("Dictionaries")
@get
@route("/languages")
op listLanguages(): LanguageCatalog | DictionaryFailures;

alias DictionaryLifecycle = "active" | "archived";
alias DictionaryLanguageRole = "source" | "target";

@minLength(1)
@maxLength(512)
@pattern("^[A-Za-z0-9_-]+$")
scalar DictionaryCursor extends string;

@minValueExclusive(0)
scalar DictionaryVersion extends integer;

@format("date-time")
scalar DictionaryTimestamp extends string;

model DictionarySummary {
    ...Record<never>;
    id: Identifier;
    name: string;
    description: string | null;
    sourceLanguage: SupportedLanguageTag;
    targetLanguage: SupportedLanguageTag;
    visibility: "private" | "unlisted";
    lifecycle: DictionaryLifecycle;
    @minValue(0) @maxValue(10000) activeCardCount: integer;
    languagePairLocked: boolean;
    version: DictionaryVersion;
    settingsVersion: DictionaryVersion;
    createdAt: DictionaryTimestamp;
    updatedAt: DictionaryTimestamp;
    archivedAt: DictionaryTimestamp | null;
}

model DictionarySettingsFields {
    transcriptionEnabled: boolean;
    transcriptionNotation: "ipa" | "romanization" | "custom";
    transcriptionCustomLabel: string | null;
    definitionEnabled: boolean;
    definitionLanguage: DictionaryLanguageRole;
    exampleEnabled: boolean;
    exampleLanguage: DictionaryLanguageRole;
    exampleTranslationEnabled: boolean;
}

model DictionarySettingsValues {
    ...Record<never>;
    ...DictionarySettingsFields;
}

model DictionarySettingsPatch {
    ...Record<never>;
    ...OptionalProperties<DictionarySettingsFields>;
}

model DictionarySettings {
    ...Record<never>;
    version: DictionaryVersion;
    values: DictionarySettingsValues;
    updatedAt: DictionaryTimestamp;
}

model Dictionary {
    ...DictionarySummary;
    translationContext: string | null;
    settings: DictionarySettings;
    sourceDictionaryId: Identifier | null;
}

model DictionaryResponse {
    ...Record<never>;
    dictionary: Dictionary;
}

model DictionaryCollection {
    ...Record<never>;
    @maxItems(100) data: DictionarySummary[];
    nextCursor: DictionaryCursor | null;
}

model CreateDictionaryRequest {
    ...Record<never>;
    name: string;
    description?: string | null = null;
    sourceLanguage: SupportedLanguageTag;
    targetLanguage: SupportedLanguageTag;
    settings?: DictionarySettingsValues;
}

model UpdateDictionaryRequest {
    ...Record<never>;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion?: DictionaryVersion;
    name?: string;
    description?: string | null;
    translationContext?: string | null;
    sourceLanguage?: SupportedLanguageTag;
    targetLanguage?: SupportedLanguageTag;
    visibility?: "private";
    settings?: DictionarySettingsPatch;
}

@tag("Dictionaries")
@useAuth(bearerAuth)
@get
@route("/dictionaries")
op listDictionaries(
    @query cursor?: DictionaryCursor,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 25,

    @query lifecycle?: DictionaryLifecycle = "active",
    @query search?: string,
): DictionaryCollection | DictionaryFailures;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionaries")
op createDictionary(
    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: CreateDictionaryRequest,
): JsonResponse<201, DictionaryResponse> | DictionaryFailures;

@tag("Dictionaries")
@useAuth(bearerAuth)
@get
@route("/dictionaries/{dictionaryId}")
op readDictionary(@path dictionaryId: Identifier):
    | DictionaryResponse
    | DictionaryFailures;

@tag("Dictionaries")
@useAuth(bearerAuth)
@patch
@route("/dictionaries/{dictionaryId}")
op updateDictionary(
    @path dictionaryId: Identifier,
    @body body: UpdateDictionaryRequest,
): DictionaryResponse | DictionaryFailures;
