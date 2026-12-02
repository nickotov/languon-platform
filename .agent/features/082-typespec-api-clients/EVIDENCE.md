# Verification evidence — TypeSpec API clients

State: integrated pilot on `feature/typespec-api-clients`, based on `3573b9c7`. Generated backend, admin, mobile and web OpenAPI documents (sorted filename and bytes) have aggregate SHA-256 `5801e621915b146d02d62d6434dbc1a55abb33c9d3420ac62b1c5e49e0993bdb`.

| Acceptance | Evidence      | Result                                                                                                                 |
| ---------- | ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| AC-1       | E-1, E-3      | Deterministic generated artifacts; original four wire contracts and 325 legacy operations preserved.                   |
| AC-2       | E-1, E-3, E-4 | Audience allowlists, package boundaries, served-document conformance and representative web/admin asset checks passed. |
| AC-3       | E-4, E-5      | Web/admin configured client calls and mobile configurable host verified.                                               |
| AC-4       | E-3–E-5       | Focused handler, app and mobile runtime paths passed.                                                                  |
| AC-5       | E-1, E-2      | Developer command journey and guide mapping passed; independent reviewers approved.                                    |

## Check records

- E-1. `pnpm api:generate --check`, `pnpm api:check` and `pnpm --filter @languon/api-spec test` passed. The 15 tests include the CLI generation journey, audience isolation and onboarding a fifth operation without changing the historical pilot baseline.
- E-2. `pnpm user-flow:e2e -- check typespec-api-clients` and `pnpm docs:user-flows:check` passed. The workflow is documented in the [CLI guide](../../../docs/user-flows/typespec-api-clients.md).
- E-3. The focused backend test selection passed 42 cases across five files. The composed OpenAPI comparison retained all 325 legacy operations. `pnpm test:backend-architecture` passed 16 tests. The production backend build and `pnpm --filter @languon/backend verify:built-api` exercised the compiled server and retrieved its generated OpenAPI operation.
- E-4. `pnpm packages:check` and the package, Next.js and Vite production builds passed. Focused web and admin suites passed 23 and 26 tests respectively. The production web `.next/static` scan found zero matching files for `/admin/me`; the admin distribution had one matching file. The broader audience inventory and dependency checks run in E-1.
- E-5. The mobile loopback test passed. Expo Go 57.0.9 on an iPhone 16e simulator running iOS 26.2 executed the application adapter against the configured HTTP host with an `/api` prefix and received its capability response. Metro also exported Android successfully. No Android device was attached for a live request.

## Known baseline failures

Global lint reported existing spacing errors in the learning-block and workbook-learning tests. Global formatting reported two existing Knowledge chat presentation files. The records gate reported the existing vocabulary/grammar improvement completion-evidence error. These are separate from the verified pilot. See the [review](./REVIEW.md) for its approval boundary.

## Navigation rollout

- E-6. Migrated recent-resource reads and opened-resource writes. Compared all six TypeSpec operations against the pre-rollout HTTP snapshot before regenerating it. Only the two migrated paths changed in the composed document. Generation drift and audience isolation checks passed.
- E-7. The composed OpenAPI and navigation HTTP suites passed 9 tests. The web navigation adapter suite passed 6 tests, covering the generated recent query and bodyless opened request. The API spec suite passed 15 tests. Web and backend typechecks and focused ESLint passed.

## Current user and handle rollout

- E-8. Migrated `GET /users/me` and `PATCH /users/me/handle`. Compared all eight generated operations to the previous composed OpenAPI snapshot. Every other path in the regenerated snapshot was identical. Contract, audience and generation drift checks passed.
- E-9. The focused backend suites passed 24 cases, the web auth and navigation suites passed 19 cases, and the spec package passed 15 cases. Web coverage confirmed expired-session error handling and handle update serialization through the generated SDK. The web SDK build and focused lint passed.

## Text AI preferences rollout

- E-10. Migrated the model catalog and both preference operations. Compared all 11 generated operations against the previous backend OpenAPI snapshot. Only the two target paths changed in the composed document. Generation drift, contract parity and audience isolation checks passed.
- E-11. The backend suites passed 8 cases, the web preference and conversation suites passed 18 cases, and the spec package passed 15 cases. Web coverage confirmed the generated update body, typed authentication errors and conversation caller cancellation.

## Profile account controls rollout

- E-12. Migrated the learner balance read and account deletion scheduling. Compared all 13 operations against the previous backend OpenAPI snapshot. Only the two target paths changed. TypeSpec explicitly emits null for the unlimited balance, matching the runtime schema, and omits the redundant empty properties map on the closed deletion request. Generation drift, contract parity and audience isolation checks passed.
- E-13. The focused backend suites passed 20 tests across the profile and balance routes and composed snapshot. The web suites passed 20 tests covering balance rendering, authenticated generated requests, and an empty deletion body. The API spec suite passed 15 tests. The generated web SDK build and focused lint passed.

## Account verification and recovery rollout

- E-14. Compared all 17 TypeSpec operations against the previous backend OpenAPI snapshot. Only the four verification and recovery paths changed in the composed document. The full contract contains 329 operations, with 312 still to migrate.
- E-15. The backend authentication and snapshot suites passed 14 tests. The web auth adapter suite passed 14 tests, including the generated POST bodies, browser credentials and typed verification error. The API spec suite passed 15 tests, including generation drift and audience checks.

## Shared contract definitions

- E-16. Consolidated the account-email scalar, shared auth-flow failure responses, and common AI preference update fields. Compared all 17 generated operations with the previous backend OpenAPI snapshot before refreshing it. Resolved request and response schemas, statuses, and authorization matched. The SDK guide now describes where to put shared contract definitions.

## Learner authentication and backend health rollout

- E-17. Migrated six password and session operations, seven passkey operations and two server-only health probes. Compared all 32 generated operations with the previous backend OpenAPI snapshot. Empty request bodies retain closed-object semantics and omit the redundant empty properties map. Added descriptions for password code-point limits and passkey name trimming while keeping runtime validation in the existing Zod schemas.
- E-18. Backend authentication and health suites passed 24 cases, the composed snapshot passed one, web authentication and refresh suites passed 26, and the spec package passed 15. The generated web SDK build, focused lint, and web and backend typechecks passed. The full contract contains 329 operations and 297 remain.
