# Improvement — Keep tutor proposal history consistent across publication paths

Status: Complete

Created: 2026-12-15

## Outcome and scope

Continue [B2](../../docs/app.audit-2.md#backend-maintenance-priorities) from `34aaf8bb`. Three production paths repeat ordinal assignment and retention. Consolidate only the in-memory history decision. ADR-0055 and ADR-0060 keep canonical reads, publication, authorization and memory writes with their current callers. No new UI, guide, prompt, schema, billing, worker or provider behavior. The separate development playground numbers by length and stays outside this behavior-preserving refactor.

## Acceptance and plan

- AC-1 — Append receipts and prepared generation results. Only block outputs replace matching IDs. Number against the original maximum even when replacing it, tolerate missing ordinals, retain the last eight and preserve prior state.
- AC-2 — Keep publication, cancellation, saves and revision replies in order. Run `pnpm --filter @languon/backend test tutor-request-sources tutor-request-execution` (seconds), then `pnpm test:e2e:critical -- --flow ai-conversation` with deterministic providers and disposable PostgreSQL/Redis (several minutes). Run backend typecheck, architecture, scoped ESLint and formatting, and records checks. No live call needed.

## Results

AC-1 — `updateProposalHistory` assigns the next ordinal before filtering a replaced ID. Default append and explicit replacement share one eight-entry limit. The focused selection passed 90 tests including the new highest-ordinal replacement, repeated ID, legacy entry and full history checks.

AC-2 — Both revision paths use the same presentation helper after saving. The three production files have zero net line growth. The request handler lost 13 lines. Source review confirmed that the same branches read canonical proposals, save and publish. The scope requires no security, separate tester or feature review. No executable journey or guide changed.

The backend diff against `34aaf8bb` has SHA-256 `9e80c4414dd8c5472dd19c0fc1409269b402cdac60e911cc638a0d6e0bc1dfa0` using `git diff 34aaf8bb -- apps/backend`. All 16 architecture tests and scoped ESLint and Prettier passed. The conversation doctor reported ready across 11 checks and `pnpm ai:smoke` passed preflight with zero paid calls. These checks do not verify provider credential rotation.

AC-2 verification — Backend typecheck passed. The `ai-conversation` run `ab02af1e-c149-4178-b587-1a20fc44cd1e` passed all 658 tests in 31 files without skips on disposable infrastructure. Revert the four backend file changes together to restore the prior implementation.
