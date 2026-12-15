# Improvement — Keep restored exercise sources consistent across tutor clarification and generation

Status: Complete

Created: 2026-12-15

## Outcome and scope

Continue [B2](../../docs/app.audit-2.md#backend-maintenance-priorities) from `8e944f2c`. Both source clarification and generation restore pending snapshots and invalidate tasks after a global proposal switch. Share that decision without changing source authority, save order or the prompt. ADR-0055 and ADR-0058 require exact source recovery. Recovery must start from the original pending state if resolution partially filled the working map.

## Acceptance and plan

- AC-1 — Preserve the original passage in pending state and exclude it from the clarification prompt. Keep changed global selectors and discard old words. Verify the added state checks against the baseline, then run `pnpm --filter @languon/backend test tutor-request-sources tutor-request-execution` (seconds).
- AC-2 — Keep clarification, success, oversized-source handling and cancellations distinct. Run `pnpm test:e2e:critical -- --flow ai-conversation` with deterministic providers and disposable PostgreSQL/Redis (about five minutes), backend typecheck, architecture, scoped ESLint, formatting and records. Internal change only. No user steps, UI, prompt, schema, deadline or accounting changes. No provider dispatch planned.

## Results

AC-1 — The saved-passage assertions passed on the original implementation. All 91 focused cases passed after the refactor. Removing the missing-origin guard temporarily caused the new regression to fail on an unexpected editor read. Restoring it confirmed two planning calls, no replacement read and no publication.

AC-2 — Both branches rebuild snapshots against the original selector and use the same save operation. A restoration or serialization exception triggers clarification. Schema rejection still returns the dedicated size question. Source review confirmed writes stay outside the recovery catch and no authority, provider or tool contract changed. This bounded refactor used author review and existing harnesses. The audit's nearest-function count fell from 71 to 68 decisions in `executeTutorRequest`, with 28 awaits unchanged. Production lost three lines.

The backend diff against `8e944f2c` has SHA-256 `f76e0277342b035ca93c9c5f950fcfd88ee41189499ae3b4e4a61106819c0905` using `git diff 8e944f2c -- apps/backend`. Scoped ESLint, Prettier, 16 architecture tests and 11 local conversation readiness checks passed. `pnpm ai:smoke` passed preflight with zero paid calls. No live provider behavior was verified.

Backend typecheck passed. The `ai-conversation` run `dff390e4-1472-4f64-aed9-c47c7968a12f` passed 659 tests across 31 files without skips on disposable infrastructure. Revert the handler and test together to restore the prior implementation.
