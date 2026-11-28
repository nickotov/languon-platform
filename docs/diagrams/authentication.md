---
type: diagram
title: Authentication and session refresh
summary: Password/passkey login creates a durable session and browser refresh rotates an opaque credential.
source_paths:
    - apps/backend/src/modules/authentication/composition.ts
    - apps/backend/src/modules/authentication/application/session-issuer.ts
    - apps/backend/src/modules/authentication/application/authentication-service.ts
    - apps/backend/src/infrastructure/text-ai/admin-routing-composition.ts
    - apps/backend/src/modules/administration/infrastructure/persistence/drizzle/administration-user-mutations.ts
    - apps/backend/src/interface/http/auth-http-policy.ts
    - apps/web/src/fsd/entities/session/model/session-store.ts
    - packages/browser-auth/src/refresh-coordinator.ts
    - docs/adr/0001-user-authentication-and-session-strategy.md
    - apps/backend/src/modules/authentication/infrastructure/rate-limit/redis-rate-limiter.ts
    - apps/backend/src/modules/authentication/application/use-cases/rotate-refresh-session.ts
    - apps/backend/src/modules/authentication/application/use-cases/verification-challenges.ts
source_fingerprint: sha256:3a75d5c1abb7f7eecca12ff2fed12b5207fb36995c8b62a31755e0c2575a865e
reviewed: 2026-11-28
---

# Authentication and session refresh

Password/passkey login creates a durable session and browser refresh rotates an opaque credential.

```mermaid
sequenceDiagram
    actor User
    participant Browser as Web browser + memory session store
    participant Coordinate as Browser refresh coordinator
    participant API as Hono auth policy/controller
    participant Auth as Authentication service
    participant PG as PostgreSQL
    participant Redis as Redis
    User->>Browser: Password login or WebAuthn assertion
    Browser->>API: Credentials / passkey response
    API->>Auth: Validated login request
    Auth->>Redis: Rate limit / one-time WebAuthn challenge
    Auth->>PG: Verify active user and credentials and create refresh session
    Auth-->>API: Short-lived JWT + opaque refresh credential
    API-->>Browser: JSON access token + HTTP-only refresh cookie
    Note over Browser: Access JWT lives only in memory
    Browser->>Coordinate: Reload or expiring access token
    Coordinate->>API: Coordinated cookie-authenticated refresh
    API->>API: Exact Origin + cookie/CORS policy
    API->>Auth: Refresh opaque credential
    Auth->>PG: Lock and atomically rotate stored credential hash
    alt Valid rotation
        API-->>Browser: New JWT + rotated cookie
    else Reuse / revoked / expired
        Auth->>PG: Revoke family when replay detected
        API-->>Browser: Authentication failure
    end
    Browser->>API: Product request with Bearer JWT
    API->>Auth: Verify JWT and live session at product boundary
    Auth->>PG: Current session/user authority
    API-->>Browser: Authorized result or rejection
```

Signup creates a pending identity; email ownership must be verified before normal
password login or passkey enrollment. Composition selects a development or disabled
email adapter, not a configured production mail service. JWT signing, Argon2id,
WebAuthn, persistence and Redis remain infrastructure adapters.

The shared coordinator prevents ordinary concurrent browser refresh races; server
rotation is still atomic and replay-revoking. Admin uses its dedicated cookie and
owner membership checks, with a separate UI auth provider; see ADR-0010 through the
[module view](module-boundaries.md). This sequence shows the common web protocol,
not the future native secure-storage transport.

Web and admin use the shared refresh coordinator with separate application namespaces. The backend rate-limits the refresh digest before rotating the stored session. The rotation use case records failure and asks the store to revoke the family on replay.

## Sources

- [apps/backend/src/modules/authentication/composition.ts](../../apps/backend/src/modules/authentication/composition.ts)
- [apps/backend/src/modules/authentication/application/session-issuer.ts](../../apps/backend/src/modules/authentication/application/session-issuer.ts)
- [apps/backend/src/modules/authentication/application/authentication-service.ts](../../apps/backend/src/modules/authentication/application/authentication-service.ts)
- [apps/backend/src/interface/http/auth-http-policy.ts](../../apps/backend/src/interface/http/auth-http-policy.ts)
- [apps/web/src/fsd/entities/session/model/session-store.ts](../../apps/web/src/fsd/entities/session/model/session-store.ts)
- [packages/browser-auth/src/refresh-coordinator.ts](../../packages/browser-auth/src/refresh-coordinator.ts)
- [docs/adr/0001-user-authentication-and-session-strategy.md](../../docs/adr/0001-user-authentication-and-session-strategy.md)
- [apps/backend/src/modules/authentication/infrastructure/rate-limit/redis-rate-limiter.ts](../../apps/backend/src/modules/authentication/infrastructure/rate-limit/redis-rate-limiter.ts)
- [apps/backend/src/modules/authentication/application/use-cases/rotate-refresh-session.ts](../../apps/backend/src/modules/authentication/application/use-cases/rotate-refresh-session.ts)
- [apps/backend/src/modules/authentication/application/use-cases/verification-challenges.ts](../../apps/backend/src/modules/authentication/application/use-cases/verification-challenges.ts)
  For browser-issued administrative mutations, the write transaction verifies the active, verified owner, membership and exact originating session after acquiring their database locks. Sensitive writes evaluate recent authentication against the database clock. A paid diagnostic also rechecks the session immediately before provider dispatch. If the session is revoked after admission, the reserved diagnostic closes with zero measured expense. [Transaction authorization](../../apps/backend/src/modules/administration/infrastructure/persistence/drizzle/administration-user-mutations.ts) · [Diagnostic composition](../../apps/backend/src/infrastructure/text-ai/admin-routing-composition.ts)
