import "./http.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.Administration;

model AdminActor {
    ...Record<never>;
    id: Identifier;

    @maxLength(254)
    @format("email")
    @pattern("^[\\x21-\\x7e]+$")
    primaryEmail: string;

    role: "owner";
}

model CurrentAdminResponse {
    ...Record<never>;
    actor: AdminActor;
}

enum AdminErrorCode {
    authentication_required,
    admin_access_denied,
    recent_authentication_required,
    invalid_credentials,
    verification_failed,
    rate_limited,
    capability_unavailable,
    passkey_verification_failed,
    user_not_found,
    ai_catalog_entry_not_found,
    user_state_conflict,
    ai_settings_conflict,
    ai_credit_account_conflict,
    ai_credit_adjustment_exceeds_available,
    ai_credit_target_unavailable,
    sentence_library_conflict,
    sentence_library_deletion_busy,
    sentence_library_unavailable,
    deletion_cancellation_unavailable,
    self_disable_forbidden,
    last_owner_forbidden,
    probe_limit_reached,
    probe_budget_insufficient,
    probe_limit_changed,
    probe_recovery_required,
    probe_busy,
    probe_cooldown,
    probe_prices_missing,
    probe_route_unavailable,
    invalid_request,
    service_unavailable,
    internal_error,
}

model AdminErrorDetail {
    ...Record<never>;
    code: AdminErrorCode;
    @minLength(1) @maxLength(300) message: string;
    correlationId: CorrelationId;
}

model AdminErrorResponse {
    ...Record<never>;
    error: AdminErrorDetail;
}

@tag("Administration")
@useAuth(bearerAuth)
@get
@route("/admin/me")
op getCurrentAdmin():
    | CurrentAdminResponse
    | JsonResponse<
          400 | 401 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          AdminErrorResponse
      >;
