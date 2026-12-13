# Improvement — Conversation lifecycle and admission maintainability

Status: Blocked — pre-existing conversation critical flow failures

Created: 2026-12-12

## Outcome and scope

Address B1–B5 of the [audit](../../docs/app.audit-2.md) with behavior-preserving changes to internal conversation seams. Keep HTTP, transactions, locks, pricing, cancellation and settlement semantics. Revert the affected changes as a group to restore the previous internal interfaces.

## Acceptance and plan

- AC-1 — The worker receives a coherent lifecycle capability, including start, checkpoint, pause and revision. Synthetic playback can omit it. Run the worker tests and backend typecheck.
- AC-2 — Pure spending calculations cover operator funding, consent limits and combined allowances. Run focused unit and disposable production-composition conversation checks.
- AC-3 — Tutor continuation keeps the selected source and clears cached source inputs when switching a global proposal. Run existing tutor and conversation route regressions.
- AC-4 — Compare internal seams with the audit baseline and document which co-change outcomes require future measurements.
- AC-5 — Keep HTTP route setup separate from the event delivery loop. Preserve stream privacy, polling, cursor and lease behavior through existing HTTP tests.

Run backend architecture, scoped formatting/lint, the conversation critical workflow and the mapped playground journey. Capture final readiness separately from deterministic tests. No live dispatch planned for internal refactoring.

## Results

- AC-1 — The worker group requires start, checkpoint, pause and revision together. Attempt recording remains optional. The normal worker tests, backend typecheck and mapped disposable Mastra playground journey passed.
- AC-2 — The transaction still owns every authoritative read and write. Six pure spending cases passed, covering zero and exact speech headroom, plan caps, operator funding and explicit consent. In the actual critical run, admission, action accounting and checkpoint suites passed all 47 cases on disposable PostgreSQL.
- AC-3 — The continuation helper returns changed task IDs with the merged brief. An initial extraction omitted that handoff and failed tutor and worker tests. Reinstating it restored all 83 tutor execution cases and local typecheck. The final focused backend run passed 113 cases across spending, tutor sources, tutor execution, worker and routes.
- AC-4 — Relative to `79c15c8c`, admission fell from 77 to 69 local decision points and tutor execution from 76 to 71. A TypeScript syntax traversal counted conditionals, ifs, case clauses and catch clauses in each function, excluding nested functions. Worker `processNext` fell from 361 to 352 code lines as measured by the existing lint rule. Those changes describe decision ownership only. Actual co-change and repair cost require later comparable work.
- AC-5 — The SSE event loop has its own function while the route owns admission and HTTP headers. All 18 targeted polling tests, the composed OpenAPI contract and the production backend build with built OpenAPI verification passed. The polling tests cover stalled authorization, expiry and lease release.

Independent review found no material source issue after the correction above. The reviewer asked for the polling suite and a clearer comment on speech headroom; both were addressed. Baseline and final knowledge-actions doctor failed because the configured local database refused the connection. Read-only AI smoke preflight failed. Disposable integration ran separately with deterministic providers.

The full conversation gate passed 653 cases and failed four on the final behavioral patch. The patched report is under local run `ba063bd1-0956-4ede-9142-d81beb235179`. Reran the four failed names in a clean backend archived from `79c15c8c` using the same installed dependencies and disposable runner. All four failed with matching assertions or errors.

| Baseline case                                         | Observed failure                                        |
| ----------------------------------------------------- | ------------------------------------------------------- |
| Mixed lesson customer quote                           | Capacity rejection instead of an allowance confirmation |
| Customer update with missing diagnostics              | Unexpected allowance confirmation at submission         |
| Applied 50-entry draft followed by a 10-entry request | Context exceeds the admitted input allowance            |
| Observational-memory preparation before source read   | Fixture observations exceed the reflection threshold    |

The clean comparison establishes that the patch did not introduce these four failures. The critical gate remains open. Determine whether each case reflects a stale fixture or an application regression before changing a budget, context limit or assertion.
