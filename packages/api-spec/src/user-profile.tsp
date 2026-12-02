import "./authentication.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.UserProfile;

@pattern("^[a-z0-9_]{3,30}$")
scalar Handle extends string;

model CurrentUser {
    ...Record<never>;
    id: Identifier;
    handle: Handle | null;
    primaryEmail: AccountEmail;
    status: "active";
    emailVerified: true;
    createdAt: utcDateTime;
}

model CurrentSession {
    ...Record<never>;
    id: Identifier;
    createdAt: utcDateTime;
    authenticatedAt: utcDateTime;
    expiresAt: utcDateTime;
    recentAuthenticationExpiresAt: utcDateTime | null;
}

model CurrentUserResponse {
    ...Record<never>;
    user: CurrentUser;
    session: CurrentSession;
}

model UserHandle {
    ...Record<never>;
    handle: Handle;
}

@tag("Users")
@useAuth(bearerAuth)
@get
@route("/users/me")
op getCurrentUser(): CurrentUserResponse | Authentication.AuthFlowFailure;

@tag("Users")
@useAuth(bearerAuth)
@patch
@route("/users/me/handle")
op updateUserHandle(@body body: UserHandle):
    | UserHandle
    | JsonResponse<
          400 | 401 | 403 | 409 | 413 | 500,
          Authentication.AuthErrorResponse
      >;

model AccountDeletionRequest {
    ...Record<never>;
}

model ScheduledAccountDeletion {
    ...Record<never>;
    purgeAt: utcDateTime;
    scheduledAt: utcDateTime;
    status: "deletion_scheduled";
}

@tag("Users")
@useAuth(bearerAuth)
@post
@route("/users/me/deletion")
op scheduleAccountDeletion(@body body: AccountDeletionRequest):
    | JsonResponse<202, ScheduledAccountDeletion>
    | JsonResponse<
          400 | 401 | 403 | 409 | 503,
          Authentication.AuthErrorResponse
      >;
