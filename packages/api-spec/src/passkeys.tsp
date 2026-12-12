import "./authentication.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.Passkeys;

@doc("Trimmed by the API. The trimmed name must contain 1 to 80 Unicode code points.")
@maxLength(160)
scalar PasskeyName extends string;

model Passkey {
    ...Record<never>;
    id: Identifier;
    name: PasskeyName;
    createdAt: utcDateTime;
    lastUsedAt: utcDateTime | null;
}

model PasskeyList {
    ...Record<never>;

    @maxItems(50)
    passkeys: Passkey[];
}

model RenamePasskeyRequest {
    ...Record<never>;
    name: PasskeyName;
}

model PasskeyResponse {
    ...Record<never>;
    passkey: Passkey;
}

model PasskeyRevoked {
    ...Record<never>;
    status: "passkey_revoked";
}

alias PasskeyFailure =
    | Authentication.AuthFlowFailure
    | JsonResponse<404, Authentication.AuthErrorResponse>;

@tag("Authentication")
@useAuth(bearerAuth)
@get
@route("/auth/passkeys")
op listPasskeys(): PasskeyList | PasskeyFailure;

@tag("Authentication")
@useAuth(bearerAuth)
@patch
@route("/auth/passkeys/{passkeyId}")
op renamePasskey(
    @path passkeyId: Identifier,
    @body body: RenamePasskeyRequest,
): PasskeyResponse | PasskeyFailure;

@tag("Authentication")
@useAuth(bearerAuth)
@delete
@route("/auth/passkeys/{passkeyId}")
op revokePasskey(@path passkeyId: Identifier): PasskeyRevoked | PasskeyFailure;
