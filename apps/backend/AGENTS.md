# Backend architecture instructions

## Architecture

Use domain-driven design per business module with dependency direction:

```text
interface/infrastructure -> application -> domain
```

- `domain`: entities, value objects, domain services, policies and repository
  contracts; no Hono, PostgreSQL/Redis clients, Mastra, Langfuse, model SDK or
  environment configuration imports.
- `application`: use cases and transaction boundaries; constructor dependency
  injection through domain/application ports.
- `infrastructure`: persistence, cache, AI, observability, messaging and other
  external adapters.
- `interface`: Hono routes, authentication/authorization boundaries,
  request/response mapping, OpenAPI metadata and transport errors.

No PostgreSQL/Redis queries from domain/application code or database rows, SDK
types or Hono contexts across layer boundaries.

## Persistence readability

For added/changed module Drizzle persistence implementations:

- Limit handwritten implementation files to 500 nonblank, noncomment lines.
  [`scripts/eslint-persistence-readability.mjs`](../../scripts/eslint-persistence-readability.mjs)
  owns size/spacing rules, enforced by normal ESLint commands. Declarative
  `schema.ts` and tests are exempt from the size limit.
- Before reaching the limit, extract cohesive operations/responsibilities into
  clearly named internal modules with explicit typed dependencies and the existing
  transaction. Preserve the public store interface; keep related queries/invariants
  together.
- Separate validation, reads, decisions, writes and result construction with blank
  lines at logical stage changes; visibly separate methods. Name intermediate
  values when nesting obscures intent. Run affected ESLint and Prettier.
- Preserve transaction boundaries, lock ordering, query behavior, authorization,
  idempotency, cancellation and settlement semantics. Verify affected repository
  behavior against disposable infrastructure.
- Never satisfy the limit by compressing code, removing useful whitespace,
  numbering fragments, introducing inheritance chains or moving unrelated logic
  into generic helpers. Temporary exceptions need a specific active-record rationale
  and exact reviewed numeric lint allowance; never disable directory-wide.

## API and validation

- Validate path, query, header, body, environment, event and external API data
  with Zod at boundaries.
- Put reusable boundary schemas in `@languon/contracts`; derive their types.
- Document externally reachable operations in OpenAPI with explicit response
  status codes and error shapes.
- Map domain/application failures to transport failures in interface code.
- Preserve request cancellation; avoid unbounded model/database work.

## Environment configuration

Expose loaders through `src/config/environment.ts`; separate process-specific
schemas and load only at process startup. Define settings in their owning schema;
use `parseEnvironmentSchema` for sanitized fallback warnings and required/invalid
setting errors. Inject validated values into services; no environment reads in
generation code. Keep optional values without defaults quiet and conditional
requirements intact. Never print supplied values/credentials in diagnostics. Select text routing availability once when composing the API or worker, then inject that policy into admission and persistence. Pass the validated media decoder configuration to readiness and decoding so both use the same confinement policy.

## AI and prompts

Keep Mastra agents, model providers, tool implementations and Langfuse clients
in infrastructure.
Resolve prompt identifiers through `@languon/prompts`; retain deterministic local
fallbacks for development/tests. Treat model output as untrusted; validate
structured results before domain use.

For changes to admission, prompts, routing, workers or settlement, select and run
the applicable [AI execution regressions](../../docs/operations/critical-workflows.md#ai-execution-regression-matrix).
Record the affected production path and its proof. Keep provider traffic deterministic
in regression tests and use the [AI smoke policy](../../.agent/AI_SMOKE_POLICY.md)
for live checks.

For added or materially changed Mastra agents, tools, workflows, processors or
scorers, follow the [registration checklist](../../docs/development.md#registering-mastra-primitives).
Verify discovery and deterministic execution in the real Studio/API journey, or
record the specific reason a primitive is excluded from Studio.

## Commands

```sh
pnpm dev:backend
pnpm --filter @languon/backend test
pnpm --filter @languon/backend test:coverage
pnpm --filter @languon/backend typecheck
pnpm --filter @languon/backend build
```

Integration-test repositories, transactions, cache behavior and migrations against
disposable PostgreSQL/Redis. Unit-test domain logic without infrastructure mocks.
Every database change requires `$db-verification` and evidence of forward migration,
rollback when safe, and invariants.

## Module changes and tests

Use the backend-module-change skill when adding a module or a use case. From a disposable checkout, `pnpm backend:scaffold -- module catalog read-book` creates a module with its public entry point, composition, typed HTTP example and use-case test. To extend a module, run `pnpm backend:scaffold -- use-case catalog read-author`. Adapt the example contract, supply its real store and authentication policy, and register the route in module composition.

Import business contracts through a module’s `index.ts`. Transaction-owning adapters use `ai-credits/transactions.ts` for accounting admission, attempt metering and settlement within the caller’s transaction. Publish only the specific types and domain operations that callers need. Keep application assembly in `composition.ts` or a focused file under `composition/`. Put SQL and SDK construction in adapters. The API entry wires module composition and process lifecycle. Import business HTTP handlers and store implementations inside their owning module composition. Interface handlers authenticate requests, validate the transport shape and pass actor identity to application operations. Use the shared `createModuleApp` validation hook and preserve each route's documented failure envelope. Existing deep imports have exact importer/target exceptions. Remove retired entries when lint reports them. Review any proposed increase to a service size baseline against a use-case extraction.

For browser-authorized administrative writes, carry both the owner ID and session ID to the transaction. Wire `authorizeAdminHttpMutation` from administration composition, acquire the authority locks before the protected resource, and use its returned database time for session freshness and signed preview expiry. Credential containment requires a current session and permits older authentication. Test a denied write after logout while the database has the request queued. MCP-token operations use their own transactional token authority.

Colocate new unit and HTTP contract tests with their implementation. Put new PostgreSQL or Redis tests under `tests/integration/modules/<module>` and use the disposable infrastructure guards. When checking coverage, also search `tests/integration/database`, existing colocated `*.database.test.ts`, and store tests guarded by `isDatabaseIntegrationEnabled()`. Run `pnpm test:backend-architecture` to exercise the boundary checks and generator.
