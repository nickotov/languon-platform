# Improvement — Conversation lifecycle and admission maintainability

Status: Complete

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

The clean comparison establishes that the patch did not introduce these four failures. This baseline prompted the admission investigation below.

### Follow-up on 2026-12-13

Reproduce the four production cases on 1659f29f with the critical runner's disposable PostgreSQL and Redis. Compare projected bytes with the pinned SDK via tutor-planner-budget, preserve the existing admission and consent checks, then rerun the full ai-conversation flow, backend typecheck and scoped lint. Baseline knowledge-actions doctor unavailable.

The inline draft-7 planner schema repeated the learning brief, explanation overrides and operation sources. The pinned SDK sends that schema inside the prompt, so the duplication reduced both output headroom and the space available for memory. Naming the three shared schemas lets Zod emit local references. The ordinary schema fell from 16,519 to 9,341 serialized characters and the full schema from 22,865 to 13,638. Independent review resolved all 22 reference occurrences across the three planner variants.

The 50+10 case now requires 63,265 of the 64,000 input allowance. The missing-diagnostics update and memory scenarios pass unchanged. The smaller mixed lesson request fit at the previous synthetic price, so the expensive-planner fixture now charges USD 9 per million input tokens instead of 8.30 to exercise reduced output and consent again. Production prices, limits, validation and assertions are unchanged.

All four cases and the multi-update control passed on disposable infrastructure. The 99 focused tests, including the pinned SDK byte comparison, scoped lint and 16 architecture tests passed. The final knowledge-actions doctor and read-only smoke preflight failed. No live provider request was sent.

Backend typecheck passed. The full `pnpm test:e2e:critical -- --flow ai-conversation` run passed 657 tests in 31 files with no skips on `1659f29f` plus this follow-up. Local evidence is in `test-results/critical-flows/c35b00e0-5e6e-457d-be7d-37b799a61fc7/ai-conversation.json`. To verify future planner changes, rerun the same command and the focused `tutor-planner-budget` suite. Reverting the schema optimization also requires restoring the original synthetic price.

### Live verification on 2026-12-14

The replacement development database passed the conversation and knowledge-actions doctors and smoke preflight. Both synthetic turns used task `conversation-maintainability` and route `openrouter/openai/gpt-6-luna`. Read-only reconciliation verified successful settlement and calculated provider expenses for both.

| UTC      | Turn                                   | Persisted result                                                                                        | Credits charged | Calculated USD |
| -------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------: | -------------: |
| 06:57:24 | `f32f5cda-cbe7-408e-a9a0-4705c283e89b` | Complete conversation containing the requested word. Failed the required learning-explanation category. |           0.928 |       0.000929 |
| 06:59:11 | `e134d189-3464-4336-85d1-6a4839f38a86` | Passed generation and canonical 50-entry vocabulary proposal checks. Proposal left unapplied.           |            1.68 |       0.001471 |

The first scenario asked for a short example, which did not unambiguously request an explanation. The second dispatch exercised a distinct generation path after settlement reconciliation. Both reservations remain in the journal. The corrected scenario explicitly requests a grammar explanation and still rejects conversation metadata. The regression failed before that change. All 15 smoke tooling tests passed after it. Both task dispatches are consumed. Live validation of the revised explanation remains open pending further allowance. No product routing or settlement code changed.

### Follow-up on 2026-12-14 — authoring recovery and source resolution

Base `d65a3cfa`. AC-6 separates rejection settlement and retry classification from the authoring loop. Preserve transport failures, cancellation, durable rejection order and checkpoint boundaries. AC-7 separates dictionary snapshot construction from access checks, reuses active-user locking and serializes card material once for the size limit and revision. Preserve permissions, transaction order, metadata-only reads and hashes. Revert the respective source and test changes together to roll back.

Before editing, conversation doctor and smoke preflight passed. No live calls planned. Run `pnpm --filter @languon/backend test learning-content-authoring learning-unit-recovery structured-output-diagnostics learning-generation-execution` (about 5 seconds), then `pnpm test:e2e:critical -- --flow ai-conversation` (about four minutes including disposable setup) for worker execution, authorization, reads and settlement. Check scoped ESLint and Prettier, backend typecheck and architecture, independent review, final doctor, preflight and records.

AC-6 and AC-7 passed independent source review against `d65a3cfa`. The new receipt-failure test passed on the original implementation and again after extraction. It verifies one provider dispatch, a started attempt without a recorded rejection and a task-specific publication failure. The final focused run passed 82 cases across four files. The focused run is necessary because the critical registry omits the recovery unit suite. All 16 architecture tests passed.

The audit’s TypeScript traversal counts if statements, ternaries, switch cases and catches in the nearest function. Authoring fell from 40 to 32 decisions with seven in `rejectLearningUnit`. Source resolution fell from 40 to 30 with ten in `dictionarySnapshot`. Across both files the total fell from 86 to 83. The patch removed 12 net production lines and added 28 test lines. The public resolver and authoring interfaces are unchanged.

The disposable conversation gate passed 657 cases in 31 files with no skips, including shared dictionary visibility, text folder access, owner purge lock order and worker settlement. Local report `test-results/critical-flows/27c812fe-904f-4e8b-a49e-762f6e6c489c/ai-conversation.json`. Backend typecheck, scoped ESLint and formatting passed. The final doctor reported ready across 11 checks and the read-only smoke preflight passed. No live dispatch was made for this refactor.
