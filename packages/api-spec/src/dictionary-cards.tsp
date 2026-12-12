import "./dictionaries.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.Dictionaries;

model DictionaryCardOverrides {
    ...Record<never>;
    definitionEnabled: "enabled" | "disabled" | null;
    definitionLanguage: "source" | "target" | null;
    exampleEnabled: "enabled" | "disabled" | null;
    exampleLanguage: "source" | "target" | null;
    exampleTranslationEnabled: "enabled" | "disabled" | null;
    transcriptionCustomLabel: string | null;
    transcriptionEnabled: "enabled" | "disabled" | null;
    transcriptionNotation: "ipa" | "romanization" | "custom" | null;
}

model DictionaryCardValues {
    ...Record<never>;
    definition: string | null;
    example: string | null;
    exampleTranslation: string | null;
    source: string;
    transcription: string | null;
    translation: string;
}

model EffectiveDictionaryCardSettings {
    ...Record<never>;
    definitionEnabled: boolean;
    definitionLanguage: "source" | "target";
    exampleEnabled: boolean;
    exampleLanguage: "source" | "target";
    exampleTranslationEnabled: boolean;
    exampleTranslationLanguage: "source" | "target";
    transcriptionCustomLabel: string | null;
    transcriptionEnabled: boolean;
    transcriptionNotation: "ipa" | "romanization" | "custom";
}

model DictionaryCard {
    ...Record<never>;
    archivedAt: DictionaryTimestamp | null;
    authorship: "human" | "ai-generated" | "mixed";
    createdAt: DictionaryTimestamp;
    dictionaryId: Identifier;
    effectiveSettings: EffectiveDictionaryCardSettings;
    id: Identifier;
    lifecycle: "active" | "archived";
    overrides: DictionaryCardOverrides;
    @minLength(1) @maxLength(128) position: string;
    settingsVersion: DictionaryVersion;
    translationContext: string | null;
    updatedAt: DictionaryTimestamp;
    values: DictionaryCardValues;
    version: DictionaryVersion;
}

model ListDictionaryCardsResponse {
    ...Record<never>;
    @maxItems(100) data: DictionaryCard[];
    dictionaryVersion: DictionaryVersion;
    nextCursor: DictionaryCursor | null;
    settingsVersion: DictionaryVersion;
}

model CreateDictionaryCardRequestValues {
    ...Record<never>;
    source: string;
    translation: string;
    transcription?: string | null = null;
    definition?: string | null = null;
    example?: string | null = null;
    exampleTranslation?: string | null = null;
}

model CreateDictionaryCardRequest {
    ...Record<never>;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    values: CreateDictionaryCardRequestValues;
    translationContext?: string | null = null;
    overrides?: DictionaryCardOverrides = #{
        transcriptionEnabled: null,
        transcriptionNotation: null,
        transcriptionCustomLabel: null,
        definitionEnabled: null,
        definitionLanguage: null,
        exampleEnabled: null,
        exampleLanguage: null,
        exampleTranslationEnabled: null,
    };
}

model DictionaryCardResponse {
    ...Record<never>;
    card: DictionaryCard;
    dictionaryVersion: DictionaryVersion;
    duplicateSource?: boolean;
}

model UpdateDictionaryCardRequestValues {
    ...Record<never>;
    source?: string;
    translation?: string;
    transcription?: string | null;
    definition?: string | null;
    example?: string | null;
    exampleTranslation?: string | null;
}

model UpdateDictionaryCardRequestOverrides {
    ...Record<never>;
    transcriptionEnabled?: "enabled" | "disabled" | null;
    transcriptionNotation?: "ipa" | "romanization" | "custom" | null;
    transcriptionCustomLabel?: string | null;
    definitionEnabled?: "enabled" | "disabled" | null;
    definitionLanguage?: "source" | "target" | null;
    exampleEnabled?: "enabled" | "disabled" | null;
    exampleLanguage?: "source" | "target" | null;
    exampleTranslationEnabled?: "enabled" | "disabled" | null;
}

model UpdateDictionaryCardRequest {
    ...Record<never>;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    expectedCardVersion: DictionaryVersion;
    translationContext?: string | null;
    values?: UpdateDictionaryCardRequestValues;
    overrides?: UpdateDictionaryCardRequestOverrides;
}

model ArchiveDictionaryCardRequest {
    ...Record<never>;
    expectedDictionaryVersion: DictionaryVersion;
    expectedCardVersion: DictionaryVersion;
}

model ReorderDictionaryCardsRequest {
    ...Record<never>;
    expectedDictionaryVersion: DictionaryVersion;

    @minItems(1)
    @maxItems(10000)
    @doc("The complete desired order for one contiguous window of active cards.")
    orderedCardIds: Identifier[];
}

model ReorderDictionaryCardsResponse {
    ...Record<never>;
    dictionaryVersion: DictionaryVersion;
}

@tag("Dictionary cards")
@useAuth(bearerAuth)
@get
@route("/dictionaries/{dictionaryId}/cards")
op listDictionaryCards(
    @path dictionaryId: Identifier,

    @query
    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    cursor?: string,

    @query
    @minValue(1)
    @maxValue(100)
    limit?: integer = 50,

    @query lifecycle?: "active" | "archived" = "active",
    @query search?: string,
): ListDictionaryCardsResponse | DictionaryFailures;

@tag("Dictionary cards")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/cards")
op createDictionaryCard(
    @path dictionaryId: Identifier,
    @body body: CreateDictionaryCardRequest,
): JsonResponse<201, DictionaryCardResponse> | DictionaryFailures;

@tag("Dictionary cards")
@useAuth(bearerAuth)
@get
@route("/dictionaries/{dictionaryId}/cards/{cardId}")
op readDictionaryCard(
    @path dictionaryId: Identifier,
    @path cardId: Identifier,
): DictionaryCardResponse | DictionaryFailures;

@tag("Dictionary cards")
@useAuth(bearerAuth)
@patch
@route("/dictionaries/{dictionaryId}/cards/{cardId}")
op updateDictionaryCard(
    @path dictionaryId: Identifier,
    @path cardId: Identifier,
    @body body: UpdateDictionaryCardRequest,
): DictionaryCardResponse | DictionaryFailures;

@tag("Dictionary cards")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/cards/{cardId}/archive")
op archiveDictionaryCard(
    @path dictionaryId: Identifier,
    @path cardId: Identifier,
    @body body: ArchiveDictionaryCardRequest,
): DictionaryCardResponse | DictionaryFailures;

@tag("Dictionary cards")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/cards/{cardId}/restore")
op restoreDictionaryCard(
    @path dictionaryId: Identifier,
    @path cardId: Identifier,
    @body body: ArchiveDictionaryCardRequest,
): DictionaryCardResponse | DictionaryFailures;

@tag("Dictionary cards")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/cards/reorder")
op reorderDictionaryCards(
    @path dictionaryId: Identifier,
    @body body: ReorderDictionaryCardsRequest,
): ReorderDictionaryCardsResponse | DictionaryFailures;
