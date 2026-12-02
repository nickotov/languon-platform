# TypeSpec API contracts and audience-specific clients

Status: Complete
Owner: API platform

Developers currently maintain an HTTP description and client calls separately. This pilot moves four operations onto a single TypeSpec description with generated audience-specific OpenAPI documents and clients. The baseline contains 329 operations. Each later batch can adopt the same workflow independently.

## Acceptance criteria

- AC-1. From a clean checkout with dependencies installed, one command regenerates deterministic OpenAPI 3.1 documents and named SDK methods for web, admin and mobile. Shared operations have one TypeSpec definition. A stale generated artifact or incompatible wire change fails verification.
- AC-2. Each client package contains only the operations and models needed by its audience. Web and mobile omit admin-only operations and models. Existing backend checks enforce authorization even when a caller invokes a path directly.
- AC-3. Each app constructs a client using its own API base URL configuration. Web uses `NEXT_PUBLIC_API_URL`, admin uses `VITE_API_URL` and mobile uses `EXPO_PUBLIC_API_URL`. Deployment host changes require no SDK regeneration.
- AC-4. Web capabilities and navigation list/pin, admin current-actor and mobile capabilities use their respective generated clients. Keep the existing status-specific error handling, runtime validation, sessions, request cancellation and request serialization. Mobile can demonstrate the public read without adding a product screen.
- AC-5. A developer can run the generation and verification workflow locally and in CI. The pilot documents the existing backend contract, verified cross-runtime behavior, outstanding limitations and the remaining migration sequence.

## Scope

| Operation                                   | Audience    |
| ------------------------------------------- | ----------- |
| `GET /auth/capabilities`                    | Web, mobile |
| `GET /navigation/resources`                 | Web         |
| `PUT /navigation/resources/{kind}/{id}/pin` | Web         |
| `GET /admin/me`                             | Admin       |

Pilot scope includes the packages, apps, route contract and verification. The remaining 325 legacy operations are rollout inventory. Existing sessions, admin roles, API host policy, specialized streaming and media transports continue to be owned by their current layers. Public documentation visibility is a separate rollout decision.

## Journey

The [developer guide](../../../docs/user-flows/typespec-api-clients.md) covers the new CLI workflow. Existing learner and operator journeys are described in [sidebar navigation](../../../docs/user-flows/sidebar-navigation.md), [user authentication](../../../docs/user-flows/user-authentication.md) and [admin user management](../../../docs/user-flows/admin-user-management.md). The [survey](../../../docs/surveys/typespec-api-migration.md) and [proposed ADR](../../../docs/adr/0071-typespec-api-clients.md) document the migration boundaries.
