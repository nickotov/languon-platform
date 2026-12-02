import "./http.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.Navigation;

enum NavigationResourceKind {
    dictionary,
    text,
    knowledge,
}

model NavigationResource {
    id: Identifier;
    kind: NavigationResourceKind;
    title: string;
    href: string;
    description?: string;
    language?: string;
    pinned: boolean;
    lastOpenedAt: utcDateTime | null;
}

model NavigationResourcesResponse {
    resources: NavigationResource[];
    @minValue(0) total?: integer;
}

model NavigationResourceResponse {
    resource: NavigationResource;
}

model NavigationPinRequest {
    ...Record<never>;
    pinned: boolean;
}

enum NavigationErrorCode {
    invalid_request,
    authentication_required,
    invalid_origin,
    resource_not_found,
    rate_limited,
    service_unavailable,
    internal_error,
}

model NavigationErrorDetail {
    code: NavigationErrorCode;
    message: string;
    correlationId: Identifier;
}

model NavigationErrorResponse {
    error: NavigationErrorDetail;
}

alias NavigationFailure = JsonResponse<
    400 | 401 | 403 | 404 | 413 | 429 | 500 | 503,
    NavigationErrorResponse
>;

@useAuth(bearerAuth)
@get
@route("/navigation/resources")
op getNavigationResources(
    @query kind?: NavigationResourceKind,
    @query currentId?: Identifier,

    @minLength(1)
    @maxLength(200)
    @query
    q?: string,

    @minValue(1)
    @maxValue(50)
    @query
    limit?: integer = 8,
): NavigationResourcesResponse | NavigationFailure;

@useAuth(bearerAuth)
@put
@route("/navigation/resources/{kind}/{id}/pin")
op setNavigationResourcePin(
    @path kind: NavigationResourceKind,
    @path id: Identifier,
    @body body: NavigationPinRequest,
): NavigationResourceResponse | NavigationFailure;

@useAuth(bearerAuth)
@get
@route("/navigation/recent")
op getRecentNavigationResources(
  @query @minValue(1) @maxValue(50) limit?: integer = 5,
): JsonResponse<200, NavigationResourcesResponse> | NavigationFailure;

@useAuth(bearerAuth)
@post
@route("/navigation/resources/{kind}/{id}/opened")
op markNavigationResourceOpened(
  @path kind: NavigationResourceKind,
  @path id: Identifier,
): JsonResponse<200, NavigationResourceResponse> | NavigationFailure;
