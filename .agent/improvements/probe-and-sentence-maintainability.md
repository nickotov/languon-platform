# Improvement — Probe measurements and sentence preparation

Status: Complete

Created: 2026-12-14

## Scope and evidence plan

Continue the [audit](../../docs/app.audit-2.md) at `ea9f9a86`. Internal refactoring only. Preserve existing behavior, prices, limits, authorization, SQL order and worker transactions. Revert each source and corresponding test change together to roll back.

- AC-1 — Share probe measurement projection for successful and failed calls. Keep native evidence, unknown usage, cache counts and error classification. Run the SDK probe tests with deterministic HTTP and `pnpm test:e2e:critical -- --flow ai-shared-invariants` on disposable services.
- AC-2 — Keep saved-example pagination separate from the decision to admit generation. Preserve the 100-row page, cursor, visibility and version checks, review-only completion, savepoint and settlement behavior. Run the full sentence library preparation integration file with the disposable runner in addition to `pnpm test:e2e:critical -- --flow ai-sentence`, which omits it.
- AC-3 — Compare function and file decision counts, review the final diff independently and check backend typecheck, architecture, scoped ESLint and Prettier, records and local readiness.

Allow about five seconds for focused tests, several minutes for database suites and two minutes for static checks. The sentences doctor passed 23 checks and smoke preflight passed before editing. No paid diagnostic or learner dispatch planned.

## Evidence and review

AC-1 — The probe now projects usage once for both response paths. It preserves unknown totals, selected native fields and the dispatch timestamp. Independent review asked for direct evidence that invalid SDK totals do not discard native pricing metadata. A flat tariff fixture did not enable the native adapter. The replacement regression exercises the native tariff and real SDK with synthetic HTTP. At 129 output tokens against a cap of 128, it verifies unknown totals, 17 native cache reads and the reservation timestamp. All 24 focused unit tests and the six native probe integration cases passed. Review accepted the regression.

AC-2 — One bounded page now returns covered, more or exhausted. A review-only scan with no matches completes without creating a job. A saved-first scan must exhaust saved pages with uncovered entries before it can admit generation. Both generated and saved examples require nonempty matching entry IDs and versions. All 22 preparation integration cases passed on isolated PostgreSQL. The original critical registry rejected an ad hoc extra file before executing tests. Registered this suite in the sentence group, updated the reviewed suite count and added an explicit membership assertion. All 94 tooling tests passed with loopback access. Reverting the registration also requires reverting that assertion and the operations guide change.

AC-3 — Using the audit's nearest-function TypeScript count, probe execution fell from 40 to 22 local decisions and its file from 48 to 41. The sentence coordinator transaction fell from 36 to 28, its file from 40 to 39. The two production files together lost 38 lines. These are structural observations. No runtime improvement was measured.

The first standard run (`8c3a5118-8dff-4f68-915b-f5deebcda256`) passed all 57 originally registered sentence cases. The shared run passed 252 of 253. A price journey failed in its synthetic admin session insert before price checks. The fixture used host time for authentication and database defaults for creation despite the required ordering. Use PostgreSQL transaction time for authentication and expiry as well. This removes clock skew as a possible cause without changing production sessions or their constraints. Independent review approved the fixture change.

The expanded `ai-sentence` gate passed all 79 tests in seven files, without skips (run `0f615318-08a2-4959-99fe-a1f1b90f8319`). The final `ai-shared-invariants` gate passed all 253 cases in 28 files without skips (run `f9164d9c-5311-4c3c-892b-f9f5e139afd3`). Both admin session fixture callers passed all 19 tests on disposable PostgreSQL. Backend typecheck, 16 architecture tests, scoped ESLint and formatting passed. The final sentences doctor passed all 23 checks and smoke preflight passed. No provider calls were made.

## Separate investigation

With an over-limit synthetic DeepSeek response carrying only `prompt_cache_hit_tokens: 17`, the SDK path produced a zero native cache-read count. This reproduced in a clean backend archived from `ea9f9a86` using the same installed dependencies. The final regression uses the SDK's `prompt_tokens_details.cached_tokens` field. Verify the supported wire shapes and precedence against provider evidence before changing any financial mapping. No live loss or incorrect charge was established.

To reproduce, use the native pricing test's `quickProbe` helper and replace the nested cached-token field with only `prompt_cache_hit_tokens: 17`. Try 100 prompt tokens and either 10 or 129 completion tokens. A diagnostic copy of the baseline adapter captured 17 from the raw response. At [stream completion](../../apps/backend/src/modules/text-ai/infrastructure/ai/text-ai-provider-catalog.ts#L611), the SDK totals contained zero and the merge replaced the captured value in both cases. The 10-token result remained measured. The 129-token result had unknown totals as required.

A separate financial change needs explicit approval. Establish how to distinguish missing SDK data from a measured zero, decide how to treat conflicting evidence, and test cache-specific prices through persisted provider expense and customer settlement before adopting a precedence rule. No diagnostic instrumentation was added to the working tree.
