# Shared package instructions

Packages expose stable, narrowly scoped capabilities to applications. Keep each
package framework-agnostic unless its name and purpose explicitly bind it to a
framework. Export only through the package public entry point; consumers must
not deep-import source files.

- `api-spec`: HTTP descriptions and audience entrypoints for migrated operations.
  Select every operation in `backend.tsp` and each approved app entrypoint. After editing a domain TypeSpec source, run `pnpm api:generate` and `pnpm api:check`.
- `api-client-web`, `api-client-admin`, `api-client-mobile`: generated clients for
  the matching application. Import the app's package through its public export
  and supply the base URL when creating the client. Keep deployment and session
  configuration in the application. [Developer workflow](../docs/user-flows/typespec-api-clients.md)
- `browser-auth`: browser HTTP requests, passkey helpers and session refresh coordination.
- `languages`: language tags, interface locales, and display names.
- `contracts`: Zod schemas are authoritative; derive types from them. Do not add
  transport, persistence, or UI behavior.
  Use public domain subpaths declared in its package manifest for single-domain consumers.
  Place package tests in `tests/` and include them in workspace typechecking.
- `database`: expose infrastructure factories and low-level types only. Business
  repositories belong in backend modules.
- `prompts`: keep checked-in local fallbacks deterministic and free of secrets;
  hide Langfuse and model-provider details behind adapters.

Follow the root pre-release policy: change current exports directly and update
all affected consumers in the same delivery, without compatibility shims for
unreleased versions. Track affected cross-application consumers in the active delivery record.
For released consumers, follow the accepted release/migration contracts. Add behavior-focused
tests for package logic and build packages before dependent workspace checks.

```sh
pnpm --filter './packages/*' build
pnpm --filter './packages/*' test
pnpm --filter './packages/*' typecheck
```
