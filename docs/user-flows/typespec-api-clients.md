---
feature: typespec-api-clients
title: Generate audience-specific API clients
status: current
last_verified: 2026-12-12
surfaces:
    - cli
source_paths:
    - packages/api-spec/**
    - packages/api-client-web/**
    - packages/api-client-admin/**
    - packages/api-client-mobile/**
    - package.json
e2e_command: typespec-api-cli
e2e_tests:
    - packages/api-spec/tests/generate.journeys.test.mjs
e2e_scenarios:
    - reproduce-audience-packages
---

# Generate audience-specific API clients

## What this verifies

A developer can reproduce the web, admin and mobile SDKs from the versioned TypeSpec contract. The backend entrypoint covers all 331 documented operations, including the two storage-gated dictionary upload routes. Each SDK includes the operations assigned to its audience.

## Start the development environment

Use Node.js 24 and the workspace pnpm version. Run `pnpm install --frozen-lockfile` from the repository root. Generation uses installed tools and local contract sources. It requires no API server, database, app environment variables or provider credentials.

## Reuse contract definitions

Define shared wire shapes once in TypeSpec. Put cross-module scalars and HTTP wrappers in `http.tsp`, and import domain models from the TypeSpec module that owns them. Reuse a response alias when the error payload and status set match. Keep each operation's audience assignment explicit so sharing a type does not publish an operation to another client.

## CLI verification

1. Open `packages/api-spec/src/backend.tsp`. It selects all TypeSpec-owned operations, including server-only operations. Then compare `web.tsp`, `admin.tsp` and `mobile.tsp`. For example, both web and mobile import the same authentication capabilities definition. Only admin imports the current-administrator read.
2. Run `pnpm api:generate`. Inspect the four JSON documents in `packages/api-spec/openapi/` and each SDK's `src/generated/`. Web includes navigation and capabilities. Mobile includes capabilities. Admin includes the current-administrator operation. The backend imports its own generated JSON to document its routes.
3. Run `pnpm api:generate --check` to compare a fresh generation in temporary storage against the checked-in outputs. Run `pnpm api:check` to verify the audience inventory and HTTP parity. Review intentional contract changes and their tests before committing the source and generated output.

### Add a route end to end

1. Define the HTTP operation in its owning domain TypeSpec file. Give it a stable operation ID, method, path, input constraints, status-specific responses and security metadata. Import the definition into `backend.tsp` and add an operation alias there for **every** TypeSpec-owned route. Alias it in each approved client entrypoint too. A server-only operation appears in the backend entrypoint alone.
2. Add the expected method/path, operation ID and audience selection to the inventory in `packages/api-spec/scripts/check-contracts.mjs`. For example, the capabilities read maps to `['getAuthCapabilities', 'web', 'mobile']`. A server-only operation maps to its operation ID and `'backend'`. Run `pnpm api:generate`.
3. Register the real Hono handler with `app.openapi(typeSpecRoute(app, operationId, requestValidators), handler)`. Follow [navigation's mounted handlers](../../apps/backend/src/modules/navigation/interface/http/navigation.routes.ts). The helper gets the method, path, responses and referenced models from the backend contract. The handler supplies its Zod request validators and preserves authorization, coercion and service behavior. Add focused HTTP tests for success and consequential failures.
4. Update the composed API snapshot from the real Hono registration with `OPENAPI_SNAPSHOT_WRITE=true pnpm --filter @languon/backend exec vitest run tests/contracts/openapi.test.ts`. Review the document diff and rerun that test without the write flag. The contract test mounts the upload routes with synthetic storage configuration before the listener starts. The historical fixtures stay frozen. New endpoints are checked against the inventory and the current composed snapshot.
5. Import the named operation from the audience package and pass it the app's configured client. For web adapters that own serialization, error parsing, deadlines, or stream and binary reads, use the SDK's `apiRoute(operationId, pathParameters)` to supply the HTTP method and encoded path. The app retains its existing request and response validators and transport. Web owns `NEXT_PUBLIC_API_URL`, admin owns `VITE_API_URL` and mobile owns `EXPO_PUBLIC_API_URL`. Cover credentials, cancellation and errors in consumer tests. Run both verification commands in step 3 of CLI verification and commit the source, generated artifacts, snapshot, handler, consumer and tests together.

## E2E coverage

`reproduce-audience-packages` invokes the generation CLI in read-only comparison mode and inspects the resulting package inputs. It proves the checked-in SDKs and web route metadata are reproducible and that each audience receives its assigned operations.

## Expected failure and edge cases

Editing a generated file alone produces a drift failure. Adding an admin-only operation to the learner audience produces an inventory mismatch. Reconcile contract changes in the TypeSpec source and verify the corresponding backend behavior. Continue enforcing server authorization regardless of SDK contents.

## Automated regression checks

Run `node --test packages/api-spec/tests/generate.journeys.test.mjs` for the CLI journey and `pnpm user-flow:e2e -- check typespec-api-clients` to verify its mapping. The [feature evidence](../../.agent/features/082-typespec-api-clients/EVIDENCE.md) tracks app-adapter, runtime and backend checks separately.

## Troubleshooting

If the generator identifies a stale audience, read its TypeSpec entrypoint, regenerate and review the diff. If a local Fetch request reaches the wrong host, check the owning app's base URL configuration; regeneration has no effect on host selection.

## Cleanup

The read-only check removes its temporary output. Retain intentional changes to the TypeSpec and generated artifacts together.
