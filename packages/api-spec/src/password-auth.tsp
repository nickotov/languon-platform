import "./account-recovery.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;
using Languon.Authentication;
using Languon.AccountRecovery;

namespace Languon.PasswordAuth;

@minLength(1)
@maxLength(256)
scalar CurrentPassword extends string;

model SignUpRequest {
    ...Record<never>;
    email: AccountEmail;
    password: NewPassword;
}

model PasswordLoginRequest {
    ...Record<never>;
    email: AccountEmail;
    password: CurrentPassword;
}

model VerificationRequired {
    ...Record<never>;
    status: "email_verification_required";
    verification: CodeFlow;
}

@oneOf
union PasswordLoginResponse {
    Authenticated,
    VerificationRequired,
}

model SignedOut {
    ...Record<never>;
    status: "signed_out";
}

model AllSessionsRevoked {
    ...Record<never>;
    status: "all_sessions_revoked";
}

model ChangePasswordRequest {
    ...Record<never>;
    currentPassword: CurrentPassword;
    newPassword: NewPassword;
}

@tag("Authentication")
@post
@route("/auth/sign-up")
op signUp(@body body: SignUpRequest):
    | JsonResponse<202, VerificationPending>
    | AuthFlowFailure;

@tag("Authentication")
@post
@route("/auth/login/password")
op passwordLogin(@body body: PasswordLoginRequest):
    | PasswordLoginResponse
    | AuthFlowFailure;

@tag("Authentication")
@post
@route("/auth/refresh")
op refreshSession(@body body: EmptyJsonObject): Authenticated | AuthFlowFailure;

@tag("Authentication")
@post
@route("/auth/logout")
op signOut(@body body: EmptyJsonObject): SignedOut | AuthFlowFailure;

@tag("Authentication")
@useAuth(bearerAuth)
@post
@route("/auth/logout-all")
op signOutAll(@body body: EmptyJsonObject):
    | AllSessionsRevoked
    | AuthFlowFailure;

@tag("Authentication")
@useAuth(bearerAuth)
@post
@route("/auth/password/change")
op changePassword(@body body: ChangePasswordRequest):
    | Authenticated
    | AuthFlowFailure;
