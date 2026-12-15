# Preserve DeepSeek cache evidence through settlement

Status: Complete
Owner: Backend
Created: 2026-12-15

## Problem and scope

The [accounting comparison](../../../docs/app.audit-2.md#cache-accounting-investigation-on-2026-12-14) reproduced an unknown provider expense and an incorrect cache discount in synthetic native DeepSeek calls. Normalize future observations at the native adapter. Keep pinned tariffs, limits, authorization, other providers, legacy pricing, SQL, schema and history intact.

## Acceptance criteria

- AC-1 — Read equivalent DeepSeek hit counters consistently. When hits and misses cover all prompt tokens, emit zero separately metered writes. Preserve zero hits, bounds, and unknown cost for insufficient evidence. Reject invalid or contradictory measurements through the existing technical-failure path.
- AC-2 — The SDK, native receipt, operator expense and learner settlement agree for documented and top-level-only hits. Prove discounted and equal rates, operator funding and failure behavior with synthetic HTTP and real disposable PostgreSQL.
- AC-3 — Verify shared invariants, review financial handling and update the audit. No retroactive adjustment or new provider activation.

## Conflict handling

Preserve the consistency check in `provider-token-usage.ts`. Neither hit field outranks the other. When they disagree, reject the result, release learner funds and keep conservative operator accounting under ADR-0045. Missing optional evidence alone does not invalidate measured hits.

## User-flow documentation

No new executable user journey. The existing administrative price and learner conversation steps, contracts and controls remain unchanged. The observable regression occurs inside provider settlement. The registered ai-shared-invariants journey exercises the production adapter and persistence path via native-text-pricing-execution.test.ts.
