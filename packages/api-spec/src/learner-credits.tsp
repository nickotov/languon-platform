import "./authentication.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.LearnerCredits;

model LimitedBalance {
    ...Record<never>;
    mode: "limited";
    availableCredits: string;
}

model UnlimitedBalance {
    ...Record<never>;
    mode: "unlimited";
    availableCredits: null;
}

@oneOf
union Balance {
    LimitedBalance,
    UnlimitedBalance,
}

@tag("AI credits")
@useAuth(bearerAuth)
@get
@route("/users/me/ai-credits")
op getLearnerCreditBalance():
    | Balance
    | JsonResponse<
          400 | 401 | 403 | 500 | 503,
          Authentication.AuthErrorResponse
      >;
