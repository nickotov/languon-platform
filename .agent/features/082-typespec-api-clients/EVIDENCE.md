# Verification evidence — TypeSpec API clients

State: integrated pilot on `feature/typespec-api-clients`, based on `3573b9c7`. Generated backend, admin, mobile and web OpenAPI documents (sorted filename and bytes) have aggregate SHA-256 `5801e621915b146d02d62d6434dbc1a55abb33c9d3420ac62b1c5e49e0993bdb`.

| Acceptance | Evidence      | Result                                                                                                                 |
| ---------- | ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| AC-1       | E-1, E-3      | Deterministic generated artifacts; original four wire contracts and 325 legacy operations preserved.                   |
| AC-2       | E-1, E-3, E-4 | Audience allowlists, package boundaries, served-document conformance and representative web/admin asset checks passed. |
| AC-3       | E-4, E-5      | Web/admin configured client calls and mobile configurable host verified.                                               |
| AC-4       | E-3–E-5       | Focused handler, app and mobile runtime paths passed.                                                                  |
| AC-5       | E-1, E-2      | Developer command journey and guide mapping passed; independent reviewers approved.                                    |
| AC-6       | E-23, E-24    | All 331 operations match the pre-rollout contract and composed Hono registration.                                      |
| AC-7       | E-24–E-26     | App checks cover generated operations and caller-owned streaming, media, authorization, retries and validation.        |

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

## Dictionary catalog, collection, cards, sharing and interchange rollout

- E-19. Migrated 24 operations while keeping the existing Hono handlers and Zod request validators. Checked the resolved TypeSpec wire contracts against the snapshot from `121fc723` before updating the composed snapshot. Compared the dictionary export charset as part of the media type, preserving the binary schema and attachment headers. The TypeSpec 1.18 emitter dropped the fields of the object default on the import enrichment union. Generation now preserves that explicitly declared default before producing the SDK.
- E-20. The backend dictionary routes and composed snapshot passed 12 tests. The browser-auth package passed 7 tests. The web dictionary, API URL, idempotency and authentication suites passed 34 tests, including the streaming download, malformed attachment headers, scoped share credentials and an immediate typed 503 for a stalled non-JSON proxy response. The web SDK build and web and backend typechecks passed.

## Learner portrait rollout

- E-21. Migrated 12 operations. The generated definitions match the pre-rollout snapshot. The backend learner portrait and dictionary routes and composed snapshot passed 19 tests. The web dictionary, portrait API and owner-scoped transport test selection passed 42 tests. Web typecheck passed. The generated operation sends each request while the original bounded reader applies the 250,000-byte limit to both success and error bodies. Focused web cases cover session failures, versioned confirmation, invalid personal responses and owner changes while a request is pending.

## Texts rollout

- E-22. Migrated 30 operations for folders, owner texts, public shares and copies, text AI jobs, and text-to-dictionary selections. The generated wire contracts match the pre-rollout snapshot. The backend text content authorization, text AI routes, and composed snapshot passed 11 tests. The web Texts, portrait and dictionary API selection passed 50 cases. It includes share-key scope, 204 revocation, exact Unicode input, and cancellation on successful and failed response bodies. The web SDK build, web typecheck and focused lint passed.

## Full rollout

- E-23. The backend TypeSpec document, composed snapshot, and pre-rollout fixture cover the same 331 method/path pairs. The old snapshot contained 329 operations under default configuration. The contract test mounts two additional storage-gated upload operations with synthetic local configuration. The pre-rollout fixture preserves their original descriptions captured before converting the registrations. The contract check compares parameters, schemas, statuses, media, headers and security and rejects missing served operations.
- E-24. The scoped backend suite passed 898 tests across 99 files. It included composed OpenAPI, dictionary upload validation, admin, Conversations, Learning, Knowledge, speech, Texts and learner portrait tests. The final backend typecheck and compiled API smoke passed. The full admin suite passed 123 tests across 23 files. The focused web selections passed 126, 111 and 16 tests, with overlaps, including the SSE stream, lesson-generation retries, protected audio, shared operations, and document uploads.
- E-25. The rollout preserves app-specific transport for custom query and body handling, timeouts, streaming and binary responses. Web callers use generated methods or generated method/path metadata. SDK-only audience exposure, semantic HTTP parity, reproducible generation, documentation mappings and the CLI journey are checked by the registered commands. No provider, storage or database calls are required to run the CLI journey.
- E-26. The full web Vitest suite passed 1,721 tests. Its only failure is the existing light theme contrast test for the assistant background. The test and stylesheet match `main` byte for byte. The full admin test suite, affected ESLint, shared package checks, and 16 backend architecture checks passed. The CLI journey exercises the generated SSE and audio upload routes and checks combined Hono coverage and audience isolation. Its test and all 39 guide mappings passed.
- E-27. Next.js, Vite, and the backend production builds passed. The compiled backend smoke retrieved its TypeSpec-owned contract. A scan found the admin actor route in the admin assets and zero matches in the web static assets. No browser, mobile device, or live provider runs were needed for the expanded contract migration.
