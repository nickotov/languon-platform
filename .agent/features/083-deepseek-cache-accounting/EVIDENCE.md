# Verification evidence for DeepSeek cache accounting

Updated: 2026-12-15

Backend state for E-1 through E-3 is base `1890622d` plus SHA-256 `10f00458c4d8233d0e7e094699941c53f1cb007155a278bca55f82e6f856a53c` of `git diff 1890622d -- apps/backend` on the feature branch. All backend changes are tracked files. The audit and feature records are documentation only.

## E-1 — AC-1 · Adapter

`pnpm --filter @languon/backend test native-provider-observations provider-token-usage text-ai-probe-executor gateway-provider-adapters` passed 58 tests. The original adapter failed the initial three regression cases. The final selection exercises the installed SDK with synthetic HTTP, zero versus absent fields, aliases, limits, inconsistent totals, cache writes, incomplete partitions and stale provisional stream frames.

## E-2 — AC-2 · Settlement

The E-3 run includes all 23 tests in `apps/backend/tests/integration/modules/text-ai/native-text-pricing-execution.test.ts`, all passed. Seven new DeepSeek cases exercise the real SDK, TypeScript cost evaluation and PostgreSQL settlement. Matching and top-level-only hits yield a debit of 0.019 credits from 5 and 66 USD micros of operator expense. Equal rates debit 0.051. Operator funding leaves learner funds intact. Missing misses preserve the discount with unknown cost. Conflicting hits and missing output totals fail without publishing or debiting. Unknown costs count the 4,260 USD micro allowance in this fixture.

## E-3 — AC-3 · Shared invariants and readiness

`pnpm test:e2e:critical -- --flow ai-shared-invariants` uses disposable PostgreSQL and Redis and deterministic external responses. All 274 tests passed without skips after the streaming fix. Local report at `test-results/critical-flows/acda9a14-2220-4b8b-8c16-dbea3588209a/ai-shared-invariants.json`. The existing suite covers the modified internal path. There is no new browser journey, UI, database migration, provider activation or historical correction.

`pnpm --filter @languon/backend typecheck` and `pnpm --filter @languon/backend build` passed, including the built OpenAPI operation check. `pnpm test:backend-architecture` passed 16 tests. `pnpm docs:user-flows:check` validated 39 mappings. Scoped ESLint and Prettier passed on the four backend files. `node scripts/dev-doctor.mjs --capability conversation --json` reported ready across 11 checks. `pnpm ai:smoke` passed configuration preflight for the local OpenRouter route with zero paid calls. Live DeepSeek responses and production exposure remain unverified.

The final documentation checks passed with 241 records validated by `pnpm records:check`.

[Independent review](REVIEW.md)
