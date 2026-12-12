import "./dictionaries.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Dictionaries;

model DictionaryDeletionPreview {
    ...Record<never>;
    @minValue(0) eligibleCount: integer;
    snapshot: DictionaryCursor;
    targetKind: "dictionary" | "card";
}

model SelectedDictionary {
    ...Record<never>;
    dictionaryId: Identifier;
    expectedVersion: DictionaryVersion;
}

model SelectedDictionaries {
    ...Record<never>;
    kind: "selected";
    @minItems(1) @maxItems(500) targets: SelectedDictionary[];
}

model AllArchived {
    ...Record<never>;
    kind: "all-archived";
    snapshot: DictionaryCursor;
}

@oneOf
union DeleteDictionariesRequestScope {
    SelectedDictionaries,
    AllArchived,
}

model DeleteDictionariesRequest {
    ...Record<never>;
    scope: DeleteDictionariesRequestScope;
}

model DictionaryDeletionReceipt {
    ...Record<never>;
    @minValueExclusive(0) deletedCount: integer;
    operationId: Identifier;
    resultingDictionaryVersion: DictionaryVersion | null;
    targetKind: "dictionary" | "card";
}

model SelectedDictionaryCard {
    ...Record<never>;
    cardId: Identifier;
    expectedVersion: DictionaryVersion;
}

model SelectedDictionaryCards {
    ...Record<never>;
    kind: "selected";
    @minItems(1) @maxItems(500) targets: SelectedDictionaryCard[];
}

@oneOf
union DeleteDictionaryCardsRequestScope {
    SelectedDictionaryCards,
    AllArchived,
}

model DeleteDictionaryCardsRequest {
    ...Record<never>;
    expectedDictionaryVersion: DictionaryVersion;
    scope: DeleteDictionaryCardsRequestScope;
}

model DictionaryLifecycleRequest {
    ...Record<never>;
    expectedDictionaryVersion: DictionaryVersion;
}

@useAuth(bearerAuth)
@get
@route("/dictionary-deletions/preview")
op previewDictionaryDeletion(): DictionaryDeletionPreview | DictionaryFailures;

@useAuth(bearerAuth)
@post
@route("/dictionary-deletions")
op deleteDictionaries(
    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: DeleteDictionariesRequest,
): DictionaryDeletionReceipt | DictionaryFailures;

@useAuth(bearerAuth)
@get
@route("/dictionaries/{dictionaryId}/card-deletions/preview")
op previewDictionaryCardDeletion(@path dictionaryId: Identifier):
    | DictionaryDeletionPreview
    | DictionaryFailures;

@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/card-deletions")
op deleteDictionaryCards(
    @path dictionaryId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: DeleteDictionaryCardsRequest,
): DictionaryDeletionReceipt | DictionaryFailures;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/archive")
op archiveDictionary(
    @path dictionaryId: Identifier,
    @body body: DictionaryLifecycleRequest,
): DictionaryResponse | DictionaryFailures;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/restore")
op restoreDictionary(
    @path dictionaryId: Identifier,
    @body body: DictionaryLifecycleRequest,
): DictionaryResponse | DictionaryFailures;
