import "./http.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.Authentication;

model EmailCapabilities {
    ...Record<never>;
    signUp: boolean;
    verification: boolean;
    passwordRecovery: boolean;
}

model PasskeyCapabilities {
    ...Record<never>;
    authentication: boolean;
    registration: boolean;
}

model AuthCapabilitiesResponse {
    ...Record<never>;
    email: EmailCapabilities;
    passwordAuthentication: boolean;
    passkeys: PasskeyCapabilities;
}

enum AuthErrorCode {
    invalid_request,
    invalid_credentials,
    email_verification_required,
    verification_failed,
    password_policy_failed,
    authentication_required,
    forbidden,
    recent_authentication_required,
    not_found,
    conflict,
    owner_transfer_required,
    rate_limited,
    capability_unavailable,
    service_unavailable,
    passkey_verification_failed,
    internal_error,
}

@minLength(1)
@maxLength(256)
scalar AuthErrorMessage extends string;

@minLength(1)
@maxLength(64)
scalar IssuePathSegment extends string;

model AuthIssue {
    ...Record<never>;
    @maxItems(8) path: IssuePathSegment[];
    message: AuthErrorMessage;
}

model AuthErrorDetail {
    ...Record<never>;
    code: AuthErrorCode;
    message: AuthErrorMessage;
    correlationId: CorrelationId;
    @maxItems(20) issues?: AuthIssue[];
    @minValue(1) @maxValue(86400) retryAfterSeconds?: integer;
}

model AuthErrorResponse {
    ...Record<never>;
    error: AuthErrorDetail;
}

@doc("Must contain 15 to 128 Unicode code points.")
@maxLength(256)
scalar NewPassword extends string;

alias AuthFlowFailure = JsonResponse<
    400 | 401 | 403 | 409 | 413 | 429 | 500 | 503,
    AuthErrorResponse
>;

@tag("Authentication")
@get
@route("/auth/capabilities")
op getAuthCapabilities(): AuthCapabilitiesResponse | AuthFlowFailure;
