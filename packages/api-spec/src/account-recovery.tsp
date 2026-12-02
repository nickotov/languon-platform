import "./authentication.tsp";
import "./user-profile.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.AccountRecovery;

model CodeFlow {
    ...Record<never>;
    flowId: Identifier;
    expiresAt: utcDateTime;
    resendAvailableAt: utcDateTime;
}

model ResendRequest {
    ...Record<never>;
    flowId: Identifier;
}

@pattern("^\\d{4}$")
scalar VerificationCode extends string;

model VerifyRequest {
    ...ResendRequest;
    code: VerificationCode;
}

model VerificationPending {
    ...Record<never>;
    status: "verification_pending";
    verification: CodeFlow;
}

model Authenticated {
    ...Record<never>;
    status: "authenticated";

    @minLength(1)
    @maxLength(4096)
    @pattern("^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$")
    accessToken: string;

    accessTokenExpiresAt: utcDateTime;
    tokenType: "Bearer";
    user: UserProfile.CurrentUser;
    session: UserProfile.CurrentSession;
}

model ForgotPasswordRequest {
    ...Record<never>;

    @maxLength(254)
    @format("email")
    @pattern("^[\\x21-\\x7e]+$")
    email: string;
}

model RecoveryPending {
    ...Record<never>;
    status: "recovery_pending";
    recovery: CodeFlow;
}

model ResetPasswordRequest {
    ...VerifyRequest;

    @maxLength(256)
    newPassword: string;
}

model PasswordReset {
    ...Record<never>;
    status: "password_reset";
}

alias Failure = JsonResponse<
    400 | 401 | 403 | 409 | 413 | 429 | 500 | 503,
    Authentication.AuthErrorResponse
>;

@tag("Authentication")
@post
@route("/auth/email-verification/resend")
op resendEmailVerification(@body body: ResendRequest):
    | JsonResponse<202, VerificationPending>
    | Failure;

@tag("Authentication")
@post
@route("/auth/email-verification/verify")
op verifyEmail(@body body: VerifyRequest): Authenticated | Failure;

@tag("Authentication")
@post
@route("/auth/password/forgot")
op forgotPassword(@body body: ForgotPasswordRequest):
    | JsonResponse<202, RecoveryPending>
    | Failure;

@tag("Authentication")
@post
@route("/auth/password/reset")
op resetPassword(@body body: ResetPasswordRequest): PasswordReset | Failure;
