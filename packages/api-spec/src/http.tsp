import "@typespec/http";

using TypeSpec.Http;

namespace Languon.Wire;

@format("uuid")
scalar Identifier extends string;

@minLength(1)
@maxLength(128)
scalar CorrelationId extends string;

model bearerAuth is BearerAuth;

model JsonResponse<Status, Payload> {
    @statusCode status: Status;
    @body body: Payload;
}
