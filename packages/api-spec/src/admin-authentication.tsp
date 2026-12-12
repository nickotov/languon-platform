import "./administration.tsp";
import "./password-auth.tsp";
import "./passkey-ceremonies.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.AdminAuthentication;

alias AdminAuthenticationFailures = JsonResponse<
    400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
    Administration.AdminErrorResponse
>;

@tag("Admin authentication")
@post
@route("/admin/auth/login/password")
op adminPasswordLogin(@body body: PasswordAuth.PasswordLoginRequest):
    | PasswordAuth.PasswordLoginResponse
    | AdminAuthenticationFailures;

@tag("Admin authentication")
@post
@route("/admin/auth/passkeys/authentication/options")
op getAdminPasskeyAuthenticationOptions(@body body: EmptyJsonObject):
    | PasskeyCeremonies.CeremonyOptions<PasskeyCeremonies.AuthenticationOptions>
    | AdminAuthenticationFailures;

@tag("Admin authentication")
@post
@route("/admin/auth/passkeys/authentication/verify")
op verifyAdminPasskeyAuthentication(
    @body
    body: PasskeyCeremonies.VerifyCredential<PasskeyCeremonies.AssertionResponse>,
): AccountRecovery.Authenticated | AdminAuthenticationFailures;

@tag("Admin authentication")
@post
@route("/admin/auth/refresh")
op refreshAdminSession(@body body: EmptyJsonObject):
    | AccountRecovery.Authenticated
    | AdminAuthenticationFailures;

@tag("Admin authentication")
@post
@route("/admin/auth/logout")
op signOutAdmin(@body body: EmptyJsonObject):
    | PasswordAuth.SignedOut
    | AdminAuthenticationFailures;
