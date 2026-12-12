import "./dictionaries.tsp";
import "./dictionary-cards.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.Dictionaries;

model RotateDictionaryShareKeyRequest {
    ...Record<never>;
    expectedDictionaryVersion: DictionaryVersion;
}

model DictionaryShareCapability {
    ...Record<never>;

    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string;

    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey: string;
}

model RotateDictionaryShareKeyResponse {
    ...Record<never>;
    capability: DictionaryShareCapability;
    dictionary: Dictionary;
}

model SharedDictionaryCard {
    ...Record<never>;
    authorship: "human" | "ai-generated" | "mixed";
    createdAt: DictionaryTimestamp;
    effectiveSettings: EffectiveDictionaryCardSettings;
    id: Identifier;
    @minLength(1) @maxLength(128) position: string;
    updatedAt: DictionaryTimestamp;
    values: DictionaryCardValues;
    version: DictionaryVersion;
}

model SharedDictionary {
    ...Record<never>;
    @minValue(0) @maxValue(10000) activeCardCount: integer;
    archivedAt: DictionaryTimestamp | null;
    @maxItems(25) cards: SharedDictionaryCard[];
    createdAt: DictionaryTimestamp;
    description: string | null;
    id: Identifier;
    languagePairLocked: boolean;
    name: string;
    settings: DictionarySettingsValues;
    sourceLanguage: SupportedLanguageTag;
    targetLanguage: SupportedLanguageTag;
    updatedAt: DictionaryTimestamp;
    version: DictionaryVersion;
    visibility: "unlisted";
}

model ReadSharedDictionaryResponse {
    ...Record<never>;
    dictionary: SharedDictionary;
    nextCursor: DictionaryCursor | null;
}

model ForkSharedDictionaryRequest {
    ...Record<never>;
    name?: string;
}

@tag("Dictionary sharing")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/share-key/rotate")
op rotateDictionaryShareKey(
    @path dictionaryId: Identifier,
    @body body: RotateDictionaryShareKeyRequest,
): RotateDictionaryShareKeyResponse | DictionaryFailures;

@tag("Dictionary sharing")
@get
@route("/shared/dictionaries/{shareId}")
op readSharedDictionary(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @query
    @minLength(1)
    @maxLength(512)
    @pattern("^[A-Za-z0-9_-]+$")
    cursor?: string,

    @query
    @minValue(1)
    @maxValue(25)
    limit?: integer = 25,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey?: string,
): ReadSharedDictionaryResponse | DictionaryFailures;

@tag("Dictionary sharing")
@useAuth(bearerAuth)
@post
@route("/shared/dictionaries/{shareId}/fork")
op forkSharedDictionary(
    @path
    @minLength(16)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareId: string,

    @header("x-languon-share-key")
    @minLength(43)
    @maxLength(128)
    @pattern("^[A-Za-z0-9_-]+$")
    shareKey?: string,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: ForkSharedDictionaryRequest,
): JsonResponse<201, DictionaryResponse> | DictionaryFailures;
