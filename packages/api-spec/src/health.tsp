import "./http.tsp";

using TypeSpec.Http;
using Languon.Wire;

namespace Languon.Health;

enum Availability {
    ok,
    unavailable,
}

model DependencyState {
    postgres: Availability;
    redis: Availability;
}

model Liveness {
    release: string;
    service: "backend";
    status: "ok";
}

model Readiness {
    dependencies: DependencyState;
    release: string;
    service: "backend";
    status: Availability;
}

@tag("Operations")
@get
@route("/livez")
op getBackendLiveness(): Liveness;

@tag("Operations")
@get
@route("/readyz")
op getBackendReadiness(): JsonResponse<200 | 503, Readiness>;
