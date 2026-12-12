import "./dictionary-generation.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.Dictionaries;

alias DocumentUploadFailures = JsonResponse<
    400 | 401 | 402 | 404 | 409 | 429 | 500 | 503,
    DictionaryErrorResponse
>;

model CreateDocumentUploadRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    expectedDictionaryVersion: DictionaryVersion;
    expectedSettingsVersion: DictionaryVersion;
    instruction?: string | null = null;
    mediaType:
        | "application/pdf"
        | "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        | "image/jpeg"
        | "image/png"
        | "image/webp"
        | "text/markdown"
        | "text/plain";
    @minValue(1) @maxValue(20971520) sizeBytes: integer;
    @pattern("^[a-f0-9]{64}$/u") sha256: string;
}

@maxLength(1024)
scalar DocumentUploadHeaderValue extends string;

model DocumentUploadCapability {
    ...Record<never>;
    id: Identifier;
    method: "PUT";
    @format("uri") @maxLength(4096) url: string;
    expiresAt: DictionaryTimestamp;
    requiredHeaders: Record<DocumentUploadHeaderValue>;
}

model CreateDocumentUploadResponse {
    ...Record<never>;
    job: DocumentTermsJob;
    upload: DocumentUploadCapability;
}

model CompleteDocumentUploadRequest {
    ...Record<never>;
    @minLength(1) @maxLength(1024) versionId?: string;
}

model CompleteDocumentUploadResponse {
    ...Record<never>;
    job: DocumentTermsJob;
}

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionaries/{dictionaryId}/document-uploads")
op createDictionaryDocumentUpload(
    @path dictionaryId: Identifier,

    @header("idempotency-key")
    @minLength(16)
    @maxLength(128)
    @pattern("^[\\x21-\\x7e]+$")
    idempotencyKey: string,

    @body body: CreateDocumentUploadRequest,
): JsonResponse<202, CreateDocumentUploadResponse> | DocumentUploadFailures;

@tag("Dictionaries")
@useAuth(bearerAuth)
@post
@route("/dictionary-document-uploads/{uploadId}/complete")
op completeDictionaryDocumentUpload(
    @path uploadId: Identifier,
    @body body: CompleteDocumentUploadRequest,
): CompleteDocumentUploadResponse | DocumentUploadFailures;
