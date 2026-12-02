---
type: survey
title: TypeSpec and generated API clients
research_date: 2026-12-02
source_paths:
    - apps/backend/tests/contracts/openapi.test.ts
    - apps/backend/src/modules/navigation/interface/http/navigation.routes.ts
    - apps/web/src/fsd/shared/api/transport.ts
    - apps/admin/src/shared/api/admin-api.ts
    - apps/mobile/src/screens/home-screen.tsx
    - packages/contracts
    - packages/browser-auth
---

# TypeSpec and generated API clients

## Recommendation

Author the HTTP interface once in TypeSpec. Emit OpenAPI 3.1, then generate named TypeScript operations, wire types and structural validators. Generate separate private workspace SDKs for web, admin and Expo. Each application supplies its API base URL when creating its client. Migrate one operation family at a time. Make the first decision on evidence from a running vertical slice before adopting the generator across the repository. This is a migration proposal. Generator output, bundle cost and native compatibility still need measurement.

## Where the duplication is

The checked-in OpenAPI 3.1.0 snapshot contains 290 paths and 329 operations. Four operations have an explicit operation ID. The document has three security schemes and zero named component schemas. Generating from it as-is would leave most method names to generator heuristics and expose many inline shapes. The existing contract test boots the real API composition and compares the served document with the snapshot. It provides a starting inventory. It cannot prove the shapes of real responses by itself. [Snapshot verification](../../apps/backend/tests/contracts/openapi.test.ts)

Backend Hono route definitions already reuse Zod schemas for validation and documentation. Web still spells out paths, methods and schemas. Admin does the same behind its Refine integration. Their transport carries behavior worth preserving, including error decoding, refresh coordination, cancellation and scoped share headers. Expo currently renders a static home screen, so the first mobile deliverable is a verified package consumer and a device request in a test harness. [Navigation routes](../../apps/backend/src/modules/navigation/interface/http/navigation.routes.ts), [web auth calls](../../apps/web/src/fsd/shared/api/auth-api.ts), [web transport](../../apps/web/src/fsd/shared/api/transport.ts), [admin API](../../apps/admin/src/shared/api/admin-api.ts), [mobile home](../../apps/mobile/src/screens/home-screen.tsx)

## Tool choice

| Approach                                                  | What the app writes                                                        | Tradeoff                                                                                                                                                                           |
| --------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeSpec → OpenAPI → Hey API SDK and Zod                  | Calls a named operation and supplies typed inputs and a configured client. | Closest fit for removing handwritten endpoint implementations. Pin the generator and prove its Fetch and Zod output against our transports, schema dialect and supported runtimes. |
| TypeSpec → OpenAPI → openapi-typescript and openapi-fetch | Calls a typed HTTP method with a route template.                           | Smaller interface and strong path typing. Named methods and runtime response parsing require additional work. Good fallback if SDK output is too heavy or hard to integrate.       |
| Existing Hono/Zod → OpenAPI → the same SDK                | Same named operation as the first option.                                  | Fastest way to test client generation independently. Keeps HTTP descriptions distributed among backend routes, so it only delivers the client half of the requested workflow.      |

TypeSpec's OpenAPI emitter supports version selection. Configure 3.1 explicitly to match the current document. Hey API documents SDK generation and a Zod plugin. Treat support for our specific constraints, especially response validation and raw responses, as pilot criteria. [TypeSpec OpenAPI emitter](https://typespec.io/docs/emitters/openapi3/reference/emitter/), [Hey API SDK](https://heyapi.dev/openapi-ts/plugins/sdk), [Hey API Zod](https://heyapi.dev/openapi-ts/plugins/zod), [openapi-fetch](https://openapi-ts.dev/openapi-fetch/)

## Audience and host configuration

Define each operation once. In the TypeSpec source, explicitly assign its client audiences (web, admin, mobile, or a combination), or mark it backend-only. Fail generation for unclassified operations. Build three OpenAPI documents from those assignments **before** running SDK generation. Include only operations for that audience and their transitively referenced models, errors and security schemes. For example, the pilot shares `GET /auth/capabilities` between web and mobile. Only the admin input includes `GET /admin/me`.

| Application | Only permitted SDK dependency | Base URL supplied by app         |
| ----------- | ----------------------------- | -------------------------------- |
| Next.js web | `@languon/api-client-web`     | `NEXT_PUBLIC_API_URL` (existing) |
| Vite admin  | `@languon/api-client-admin`   | `VITE_API_URL` (existing)        |
| Expo mobile | `@languon/api-client-mobile`  | `EXPO_PUBLIC_API_URL` (proposed) |

Each SDK exposes a client factory requiring a base URL and accepting an app-specific transport. The application reads and validates its environment value at its configuration boundary, preserving its existing URL resolution policy. Generated packages have no deployment host, environment reads or implicit localhost fallback. A given deployment may point all three apps at the same backend. The pilot should demonstrate changing the host without regenerating the SDK. [Web configuration](../../apps/web/src/fsd/shared/api/transport.ts), [admin configuration](../../apps/admin/src/shared/api/admin-api.ts)

Use workspace dependency checks to prevent cross-audience SDK imports, including the full spec or backend validators. In CI, compare each generated method/path set with its expected audience inventory, check exports and scan built web/mobile assets (including distributed source maps) for representative admin-only paths. Exercise backend authorization separately: SDK distribution controls what ships to the device, while the backend decides whether the caller can perform an operation.

## Ownership and daily use

- **Contract authors** change TypeSpec under a proposed `packages/api-spec`. Organize by backend module. Name reusable wire models and give every operation a stable, unique ID. Describe method, path, input serialization, content types, status-specific bodies, errors and security. Emit the OpenAPI artifact here.
- **Generated code** lives in three audience packages. Each contains only its generated operations and required wire models. Generate server validators from the full contract into a backend-only entry point. Check in generated sources and artifacts for reproducible builds and review. Common transport helpers may be shared if they contain no endpoint registry.
- **Backend handlers** stay in their Hono modules. For migrated routes, use the generated structural validators at the HTTP boundary and map validated wire values into existing application calls. Choose a server-safe validator export with no transport imports. Keep cross-field rules, normalization, authorization, body limits and domain failures in their current owning layer. Inventory current Zod transforms, defaults and refinements before changing a route. The contracts package also serves persistence, events and AI, so retire a schema only after checking all consumers. [Example cross-field rules](../../packages/contracts/src/exercise-generation.ts), [package ownership](../../packages/AGENTS.md)
- **App authors** import an operation such as `getNavigationResources` and pass their client, query and abort signal. A web query hook still owns its cache key and invalidation. Admin's data provider still maps Refine pagination and errors. The transport adapter supplies credentials, refresh behavior and error mapping once per app. Give Expo its own base URL and transport. Browser session state must never enter a native bundle or a shared server-side singleton. Define native authenticated sessions separately when a real journey needs them.
- **Daily workflow** becomes edit TypeSpec → run proposed `pnpm api:generate` → implement or update the handler → call the generated operation → run contract and consumer checks. New ordinary JSON endpoints should require zero handwritten client path strings, request serializers or response interfaces.

## Migration sequence and exit criteria

1. **Baseline and agree ownership.** Record an ADR for HTTP schema authority and revise the Zod-authority instructions as part of implementation. Inventory each endpoint by consumer, module, auth, media type and migration state. Cross-check mounted routes and actual client calls against the snapshot, including routes absent from the document. Record known undocumented behavior and classify intentional corrections separately. Give migrated methods stable names before shipping the first SDK.
2. **Prove the vertical slice.** Start with public `GET /auth/capabilities` in web and an Expo device harness, then authenticated `GET /admin/me` in admin. Add the navigation list query and pin mutation to exercise query/path serialization, body validation, cancellation and status-specific failures. Use scoped generated output for these operations. Run the existing Hono handlers with deterministic fixtures. Compare wire requests and decoded results through old and new clients. Test invalid payloads, malformed success responses and a 401 through the actual refresh path. Build Next.js, Vite and Metro from the package exports. Compare bundle sizes and check that native has no browser globals. Continue only when existing behavior survives these checks.
3. **Make coexistence explicit.** Track ownership by method and path. Build one complete backend contract for internal verification during migration by composing the TypeSpec-owned operations with the legacy Hono document for unmigrated operations. Fail generation on missing operations, unresolved references, name collisions or unapproved overlap. Account for shared components and security schemes. The existing `/openapi.json` includes admin routes. Inventory its consumers before changing its visibility. If served to the public, switch it to an explicitly public operation set and restrict access to the full contract separately. Keep served-document coverage and add old/new semantic comparison for migrated operations, allowing equivalent inline-to-reference changes. Test actual handlers against the contract so serving a generated file cannot make the test pass by construction.
4. **Move JSON endpoints in module-sized batches.** For each batch, migrate definitions, wire the boundary validators, regenerate, switch callers and remove obsolete wrappers and duplicate route metadata together. Keep active flows deployable after every batch. Add CI regeneration-and-diff, breaking-change detection against the base branch, backend conformance tests, consumer typechecks and affected builds. Treat SDK method renames as breaking even if the HTTP route is unchanged. For externally released or installed clients, retain wire compatibility through the supported upgrade window.
5. **Handle specialized transports deliberately.** The current contract includes SSE, binary audio requests and responses, CSV and plain text. Describe each in TypeSpec. Keep streaming parsers, reconnect logic, binary handling, upload limits and endpoint-specific deadlines in narrow adapters wherever generic SDK decoding changes behavior. Prove time to first event, cancellation, byte fidelity and scoped credentials through the normal caller. Migrate auth and passkeys with cookie, WebAuthn and concurrent-refresh tests. Validate large or recursive learning-content schemas and measure their impact before including validators in client bundles.
6. **Cut over and simplify.** When every inventoried operation has an owner and conformance coverage, serve the approved documentation audience directly from its generated artifact, remove the temporary document composition and retire the Hono-generated snapshot workflow. Update the backend route scaffolder and client guidance so new endpoints follow the generated path. Keep a documented list of specialized adapters and why each exists. A batch that fails its gates can revert its caller, handler and ownership changes together without rolling back other modules.

The first milestone is complete when each runtime performs a real read through its own SDK and environment-supplied host, web and mobile artifacts omit admin-only operations, the navigation mutation preserves its wire behavior, regeneration is deterministic, and the team can add a JSON operation without writing a client wrapper. A repository-wide conversion should follow that evidence.
