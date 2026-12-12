# Execution plan — TypeSpec API contracts and audience-specific clients

Updated: 2026-12-12

## Milestones

1. **HTTP contract and package boundary (AC-1, AC-2).** Compile the four pilot operations through three audience entrypoints. Compare against the composed Hono snapshot by method/path, request and response shape, status, media type and security. Check audience operation IDs, package dependencies and referenced schemas.
2. **App integration (AC-3, AC-4).** Send representative requests through the same adapters as production. Exercise a query, path serialization, a mutation body, errors, 401 handling, cancellation and app-selected hosts. Compile/bundle all consumers. Record the runtime used for mobile evidence.
3. **Developer flow and review (AC-5).** Regenerate, detect drift, run the focused contract and caller suites and review the final diff. Check the user-flow mapping and package boundary rules. Record any blocking integration or device gaps before broader rollout.

## Verification

Run the documented root generation and parity commands, affected workspace typechecks and builds, backend composed OpenAPI regression, focused web/admin/mobile adapter tests, and CLI guide mapping. Local command checks and SDK builds take seconds to a few minutes on an installed checkout. Native-device and browser verification require their local runtimes. Capture exact outcomes in [EVIDENCE.md](./EVIDENCE.md). No database migration or provider setup is needed for code generation.

## Decisions and rollout

The feature branch is `feature/typespec-api-clients`. Contract sources are shared through imports. Each independently compiled audience entrypoint exports its approved operations. The SDK has an explicit per-app client instance. Existing Zod schemas continue to enforce runtime semantics, including refinements that OpenAPI does not express.

Next batch candidate: the two remaining navigation endpoints (recent reads and opened-resource writes). Verify their current callers, auth, request/response semantics and error cases, then migrate them together with their focused tests. Re-run the same audience/contract/consumer gates after each batch. Migrate streams, media, passkeys and session mutation only with transport-specific coverage. Review the existing public OpenAPI audience and deployed consumers before changing documentation visibility or retiring legacy generation.

## Final state

M1, M2 and M3 passed for the pilot. The SDKs, handlers and app adapters were exercised with generated contracts, production builds and a real iOS simulator request. Android has build qualification only. The pilot stays on its own feature branch. The broader rollout and ADR are proposed. [Verification results](./EVIDENCE.md) and [independent review](./REVIEW.md).

## Navigation rollout

Migrate recent-resource reads and opened-resource writes in the existing feature branch. Before updating the composed snapshot, compare both emitted operations to the pre-rollout snapshot. Run generation drift and audience checks, the composed snapshot test, and focused navigation route and web adapter tests. No persistence or user-flow changes.

## Current user and handle rollout

Migrate the authenticated current-user read and handle update together. Check both emitted operations against the previous snapshot before recording the composed output. Run the existing authentication and profile handler tests, the web auth adapter suite, generation drift and audience checks, and affected typechecks. Existing session and Zod validation remain in their current layers.

## Text AI preferences rollout

Migrate the model catalog and preference read and update. Check generated HTTP contracts against the pre-rollout snapshot, including the exclusive update union and numeric ranges. Verify both web callers, the backend route suite, audience isolation and reproducibility. Keep AI execution and accounting behavior outside this transport migration.

## Profile account controls rollout

Migrate the learner balance read and account deletion scheduling. Compare generated HTTP definitions to the previous snapshot, including the unlimited balance null and the deletion response status. Verify runtime Zod validation, authorization, deletion cookie clearing, generated requests, and audience boundaries with focused backend and web suites.

## Account verification and recovery rollout

Migrate email verification resend and verify, plus password recovery start and reset. Verify emitted contracts against the previous backend snapshot, then run the composed snapshot, authentication route and web adapter tests. Preserve origin checks, validation, status codes, and refresh cookie behavior.

## Remaining API rollout

Migrate the remaining operations in module batches. Check each emitted operation against its previous composed OpenAPI with explicit review of emitter representation differences. Move all current production callers in the same batch, retain transport-specific parsing where needed, and run generation, audience, backend and caller checks. For the password and session batch, cover empty JSON payloads, origin admission, refresh cookie behavior, and session refresh coordination.

The expanded rollout started at `121fc723` with 32 of 329 default-composition operations migrated. All 331 documented operations now use TypeSpec, including the two storage-gated dictionary uploads in the complete composition. The pre-rollout HTTP fixture combines the original 329 operations with the two legacy storage-enabled registrations. The composed snapshot and generated document have identical operation sets. Browser adapters use audience SDK methods or the SDK's generated route metadata when the adapter owns transport behavior. The final review and test evidence cover both paths.

The final gate checks generation drift, audience isolation, the entire pre-rollout wire fixture, and actual Hono composition. It includes the CLI journey, affected app and backend suites, workspace typechecks and builds, and the compiled backend smoke test. Database-backed browser journeys and live provider execution are outside this transport-only rollout's verification. See the [evidence](./EVIDENCE.md) for the repository-wide web suite status.

For AI-backed routes, compare admission request schemas and result and failure envelopes before writing the snapshot. Exercise deterministic backend route coverage for authentication, idempotency, admission errors and cancellation, and the web caller tests for stable operation IDs, deadlines and errors. The transport migration reuses existing runtime validation and services, so provider execution and settlement remain covered by their existing deterministic suites.
