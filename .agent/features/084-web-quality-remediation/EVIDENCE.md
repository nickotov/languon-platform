# Web quality verification

Updated: 2026-12-22

Base `618c80e4`, implementation `1f025b26`, then only documentation and the extra Back/reopen assertion in the Knowledge spec (Git blob `27f6a1464104a398c96afab05da041a7a7a6116d`). Node 24, pnpm 10.13.1. All results are local. See the [baseline](../../../docs/web-quality-audit.md) for reproduction and original failures.

## E-1 · AC-1 · Delivery gates and runtime

- `pnpm web:data:check`, `pnpm styles:check`, web lint and web tests passed. Generated share operations take their required header from shared transport. Dictionary exports retain successful streams and JSON errors. Contrast tests cover aliases, cycles, missing tokens and insufficient contrast.
- Built `infra/docker/prod.web.Dockerfile` using Docker BuildKit and a tar context of tracked and nonignored new files. The frozen install and `pnpm --filter @languon/web... build` passed. Final image `a320e2c4f043` ran `apps/web/scripts/verify-runtime.mjs` as node without external networking. Health and both resources returned 200. MIME, bytes against packaged public files, normal framing denial and preview SAMEORIGIN/self policy passed. This checks packaging and response behavior. Deployment remains separate.

## E-2 · AC-2 · Proxy

`node --test scripts/run-contextual-assistant-e2e.test.mjs scripts/workspace-tasks.test.mjs` passed all seven tests. An isolated Compose project extended the repository web service using the production builder stage as a development environment, plus an HTTP echo fixture at backend port 4000. Both `pnpm dev:web` and `pnpm dev:web:docker` returned `fixture:/healthz` for GET /api/healthz. The former used loopback inside its container. The latter used host loopback 43333 because 3333 was occupied. This verified real Turbo and Next routing, with unchanged proxy inputs across the later library repair.

## E-3 · AC-3 · Route and browser

- Signed-out standalone HTML from the final image on loopback, deduplicated script URLs, Python gzip per file. Knowledge moved from 37 files / 1,112,831 bytes to 24 / 417,652. Login stayed at 23 files and moved from 408,995 to 409,473 bytes. No navigation timing conclusion.
- `pnpm --filter @languon/web storybook:build --output-dir <temporary-directory>` and `node apps/web/scripts/verify-catalog.mjs <temporary-directory>` passed including six rendered regressions. Inspected light English library stories through the browser wrapper. The More Notes Unavailable alert followed row 20 with a visible retry at 1280×800 and 390×844. Retry restored rows 21 and 22. Languages Unavailable at 390×844 showed a disabled selector and a readable retry with search available. No clipping or overlapping actions. Temporary screenshots ended in 2937173, 2937881 and 2959412. These states were visually unchanged by the later cache repair.
- `tests/knowledge-library-recovery.test.tsx` verifies offsets 0,20,20 and language retry independent of notes. The new denial regression failed before repair and passed afterward. Offsets 0,20,0,0 produced 200,403,503,200. Previously denied notes stayed hidden through the failed retry. Only the fresh result appeared.
- Used the [guide's guarded runner](../../../docs/user-flows/knowledge-workspace.md#start-the-development-environment) on disposable PostgreSQL 55444 and Redis 56444 with synthetic providers. `pnpm test:e2e:contextual-assistant -- --grep 'an empty workspace recovers edits|a saved workspace shares only|author creates blocks and uploaded audio'` passed five backend tests and three Chromium journeys for saved notes, sharing/copy/revocation and private practice. Reran the first Knowledge selection with explicit browser Back, reopen and saved title checks. Passed. Temporary failures are covered in components and stories.

## E-4 · AC-4 and AC-5 · Code and contracts

- `pnpm --filter @languon/web typecheck` passed route generation, source and separate test compilation. Dev, E2E and production generation left no tracked declaration change. The existing runner still restores the original file or absence. The final spec also passed scoped ESLint and test typechecking.
- `pnpm --filter @languon/web test` passed three Node checks and 1,727 Vitest tests in 244 files, including both dictionary panels and shared review transitions. The test DOM emitted a navigation warning. Chromium covered actual routing.
- Scoped Prettier, `pnpm agent-skills:check`, `pnpm check:setup-docs`, `pnpm docs:user-flows:check` and `pnpm user-flow:e2e -- check knowledge-workspace` passed. No full monorepo CI run or live AI calls.
