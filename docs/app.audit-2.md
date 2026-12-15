---
type: report
title: Independent audit of AI-only development, backend maintainability and security
date: 2026-12-12
summary: Findings at 121fc723, evidence limits and a prioritized guide to resuming work on Languon.
source_paths:
    - AGENTS.md
    - .agent/DELIVERY.md
    - .agents/skills
    - .codex/agents
    - scripts/work-records.mjs
    - apps/backend/src
    - apps/backend/tests
    - packages/browser-auth
    - .github/workflows/reusable-verify-build.yml
---

# Independent audit of AI-only development, backend maintainability and security

Languon is developed exclusively by AI agents. The owner's goal is to keep the application stable and pleasant to use while limiting the amount of code and process each future agent must understand. The strongest opportunity is in conversations, where financial decisions, generation state and worker callbacks frequently change together. Keep the existing monorepo and module boundaries. Simplify the decisions inside them.

## Returning to this audit

**S1 closed on 2026-12-15.** The project owner confirmed key revocation or rotation and verification of dependent consumers. The only fix implemented during the audit was A3, the delivery record checker. For subsequent fixes, see the dated follow-ups, including the [DeepSeek accounting fix](#deepseek-accounting-fix-on-2026-12-15). This report grants no authorization to change production, credentials, financial behavior or security policy.

The snapshot was `121fc723fcf94d9527cfc587bd8f56bc918881b3` on `feature/typespec-api-clients`. The working tree began clean. A3 was an uncommitted patch on that revision. Line numbers below refer to that snapshot. Links open the version in the current checkout.

1. Check `git status -sb`, `pnpm records:active` and the current branch's owning record. Compare the selected paths with `git diff 121fc723 HEAD -- <paths>` and inspect local changes separately. After a squash merge, use the linked files and acceptance checks if the old commit is unavailable.
2. Revalidate each selected finding against current callers, configuration, tests and subsequent evidence. Keep historical observations separate from what still reproduces. Record the disposition in the owning work record and link back here by ID.
3. For agent improvements, start with A2 and A4. For backend work, B3 offers a bounded first change before B1 and B2. Preserve financial and cancellation behavior. Use the current [delivery rules](../AGENTS.md) to classify implementation.
4. Judge success by fewer coordinated edits and subsequent repairs with equivalent user outcomes. For interrupted generation, for example, verify that completed work survives, retry resumes only unfinished work and accounting remains correct.

**Prompt for a future session**

> Read docs/app.audit-2.md and inspect the current branch and work records. Independently recheck S1 and the highest-priority unresolved findings against today's source and evidence. Tell me what has changed, what remains, and which smallest improvement would reduce future maintenance cost. Distinguish confirmed defects from design risks. Preserve unrelated work and keep secrets out of the report.

Earlier context includes the [first application audit](app.audit-1.md), [backend audit](backend-quality-audit.md), [backend remediation](../.agent/features/075-backend-audit-remediation/FEATURE.md) and [application remediation](../.agent/features/077-application-audit-remediation/FEATURE.md). These explain existing controls. The findings below use local IDs specific to this report.

## Follow-up from `79c15c8c`

The work records own current verification and remaining actions. The sections below preserve the original audit observations.

| Findings  | Follow-up                                                                                                                                                                                                |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1, A2    | Expanded the small-fix path for localized behavioral corrections with deterministic regressions and added a simplicity question to the readability review.                                               |
| A3        | The record validator fix is on main in `c6318288`.                                                                                                                                                       |
| A4, S3    | Active work discovery displays the owning feature branch record and outstanding operator actions from active feature plans. Feature 061 was the first entry and has since cleared its credential action. |
| A5        | Removed duplicate test invocations from the reusable verification workflow. The root test command still owns both contract suites.                                                                       |
| A6        | The [paired pilot](../.agent/evals/workflow/runs/2026-12-14.md) removed one planned record and retained security checks. Delivery time and repairs remain unmeasured.                                    |
| B1–B3, B5 | Isolated spending rules, extracted tutor source continuation and stream delivery, and grouped generation lifecycle methods.                                                                              |
| B4        | The follow-up measures changes to function size and decision locality. Compare future similarly scoped changes before drawing conclusions about co-change.                                               |
| S1        | The owner confirmed closure on 2026-12-15.                                                                                                                                                               |
| S2        | The release owner now owns dependency advisory triage. External repository monitoring coverage still needs confirmation.                                                                                 |

[Workflow follow-up](../.agent/improvements/audit-workflow-follow-up.md) · [Conversation follow-up](../.agent/improvements/conversation-maintainability.md)

On 2026-12-13, sharing repeated planner schema definitions resolved the four baseline conversation failures after recalibrating one synthetic price. All 657 conversation tests passed without skips on disposable infrastructure. The [conversation record](../.agent/improvements/conversation-maintainability.md#follow-up-on-2026-12-13) includes the before-and-after sizes and rerun instructions. On 2026-12-14, local readiness passed after provisioning the replacement database. The [live checks](../.agent/improvements/conversation-maintainability.md#live-verification-on-2026-12-14) verified billing and a persisted 50-entry vocabulary proposal. The example sentence was classified as conversation. The revised explanation scenario awaits live verification.

On 2026-12-14, the [authoring and source refactor](../.agent/improvements/conversation-maintainability.md) separated rejected attempts from batch execution and dictionary snapshots from access checks. Using the original counting method, local decision points fell from 40 to 32 in authoring and from 40 to 30 in source resolution. Across both files, the count fell from 86 to 83. Most decisions moved into smaller functions. No runtime speedup was measured.

The [probe and sentence follow-up](../.agent/improvements/probe-and-sentence-maintainability.md) simplified usage reporting and saved-example pagination. The two files lost 38 production lines and eight decision points. The sentence gate now includes the preparation suite. The [original probe comparison](../.agent/improvements/probe-and-sentence-maintainability.md#separate-investigation) led to the settlement analysis below.

On 2026-12-15, the [tutor proposal history follow-up](../.agent/improvements/tutor-proposal-history.md) consolidated numbering and retention across three production paths. The tutor request handler lost 13 lines, prepared generation lost three and the proposal module gained 16. The benefit is one place to maintain the rule, with no net increase in production lines.

The [source clarification follow-up](../.agent/improvements/tutor-source-clarification.md) shares snapshot restoration and saving between generation and recovery. Relative to `8e944f2c`, tutor execution dropped from 71 to 68 local decisions and the file from 104 to 101. The missing-origin regression checks that the tutor asks for the original passage without reading replacement content.

## Cache accounting investigation on 2026-12-14

**Baseline at `1890622d`.** See the [prospective fix](#deepseek-accounting-fix-on-2026-12-15) before using these figures. The local routing snapshot enabled only OpenRouter Luna, with no different cached input rates. All five local provider expense rows were calculated OpenRouter expenses. Production exposure and historical billing impact are unknown. No production query, live provider request or financial change was made.

### P1 for affected routes — Unknown provider cost on documented input

The [DeepSeek response contract](https://api-docs.deepseek.com/api/create-chat-completion) describes the top-level hit and miss counts and the equivalent nested cached count. It does not list a cache-write count. The [price source](../apps/backend/src/modules/ai-credits/infrastructure/pricing/deepseek-price-source.ts) uses uncached input, cache reads and output. Both the [TypeScript evaluator](../apps/backend/src/modules/ai-credits/domain/native-provider-pricing.ts#L263) and [SQL evaluator](../apps/backend/src/modules/ai-credits/infrastructure/persistence/drizzle/native-pricing-evaluator.sql#L199) require a write count to derive uncached input.

With agreeing hit counts and no write count, the SDK reported measured tokens and PostgreSQL recorded unknown provider cost. The settled operator budget counted 4,260 USD micros for the attempt. Adding an explicit zero write count as a synthetic control produced a calculated expense of 66 USD micros. The budget fallback is a conservative allowance, not a provider invoice. Missing cost can consume operator capacity prematurely even when the learner amount is correct.

### P2 unless exposed — Alternate or conflicting cache reads change learner charges

The [raw capture](../apps/backend/src/modules/text-ai/infrastructure/ai/provider-native-observations.ts) preferred top-level hits. The [SDK finish merge](../apps/backend/src/modules/text-ai/infrastructure/ai/text-ai-provider-catalog.ts) could overwrite them with zero or a conflicting nested count. The [learner tariff](../apps/backend/src/modules/ai-credits/domain/action-pricing.ts#L24) then prices those tokens at the ordinary rate. Escalate to P1 if affected responses occur on routes with distinct cached tariffs. No incorrect live charge was established.

| Synthetic hits, top-level / nested | Final hits | Debited credits | Remaining from 5 |
| ---------------------------------- | ---------: | --------------: | ---------------: |
| 800 / 800 or absent / 800          |        800 |           0.019 |            4.981 |
| 800 / absent or both absent        |          0 |           0.051 |            4.949 |
| 800 / 100                          |        100 |           0.047 |            4.953 |

The two equal-rate controls both charged 0.051 credits. The top-level-only and conflicting cases stress compatibility. They do not establish that DeepSeek routinely sends these shapes.

### Reproduce the baseline

In an isolated archive of `1890622d`, adapt the customer-success DeepSeek case in [native text execution](../apps/backend/tests/integration/modules/text-ai/native-text-pricing-execution.test.ts). Use deterministic HTTP, real SDK, disposable PostgreSQL, 1,000 input tokens, one output token and 200 misses whenever 800 top-level hits are supplied. Set synthetic learner rates to 50 ordinary, 10 cached and 100 output credits per million, then repeat with 50 cached. Use synthetic native rates of USD 0.30 uncached, 0.006 cached and 1.20 output per million. Compare the normalized usage, saved turn, grant balance, provider expense and operator budget. Temporary experiments ran seven field and tariff cases, five explicit-zero controls and three budget checks. No experimental fixtures were added to the normal test suite.

### DeepSeek accounting fix on 2026-12-15

[Feature 083](../.agent/features/083-deepseek-cache-accounting/FEATURE.md) reconciles native DeepSeek counters before the SDK and receipt use them. Earlier streaming frames cannot supply missing final cache counts. With 800 hits and 200 misses covering the prompt, both matching and top-level-only hits now produce 0.019 credits and a calculated expense of 66 USD micros. Equal rates still charge 0.051 credits. A missing miss count preserves measured hits but leaves the provider cost unknown when writes are also absent.

Conflicting hit counts or missing required totals in a usage record trigger a technical failure. The app withholds the result, releases the learner reservation and conservatively counts the operator allowance. See [settlement evidence](../.agent/features/083-deepseek-cache-accounting/EVIDENCE.md) for the deterministic checks.

**Remaining priority** — Before enabling affected routes, check which version is deployed, active tariffs and aggregate unknown costs by provider, model and price revision. If discounted routes ran on the old version, prioritize a separate historical review. A saved zero alone cannot prove a missed discount. No balances were backfilled.

## Security and operational follow-up

### S1 · High · Confirm closure of the provider credential incident

The [feature 061 review](../.agent/features/061-reliable-learning-content-pipeline/REVIEW.md#L19) documents a provider credential previously persisted in local observational-memory configuration. That review records local cleanup and no evidence of exfiltration. The [later execution plan](../.agent/features/061-reliable-learning-content-pipeline/EXEC_PLAN.md#integration-disposition--2026-11-11) distinguishes integration approval from credential rotation. No confirmation of rotation was found during this audit. Current credential validity and external activity were unknown.

The [configuration projection](../apps/backend/src/modules/conversations/infrastructure/ai/conversation-memory-config.ts) restricts persisted fields. [Memory storage](../apps/backend/src/modules/conversations/infrastructure/ai/conversation-memory-storage.ts#L283) applies it on initialization and merges projected data on update. Focused tests passed, including handling older unsafe configuration. Those tests cannot establish an external provider action.

**Closed on 2026-12-15 by owner confirmation.** The project owner confirmed that the affected key was revoked or rotated and dependent consumers verified. [Feature 061 evidence](../.agent/features/061-reliable-learning-content-pipeline/EVIDENCE.md#operator-confirmation-on-2026-12-15) records this external action separately from local cleanup and provider qualification. Provider activity logs were not independently reviewed.

### S2 · Medium · Establish dependency monitoring ownership

The [verification workflow](../.github/workflows/reusable-verify-build.yml) uses a frozen lockfile. The reviewed workflows and root scripts did not establish who receives recurring dependency advisories. External repository settings were outside scope. Confirm existing monitoring and document the responsible owner, triage process and exception expiry before introducing another scanner.

### S3 · High · Make unresolved operational actions visible

At the snapshot, `pnpm records:active` summarized features 061 and 062 as pending external qualification. That label obscures the specific S1 action. Surface an outstanding action, owner and closure condition from the owning record. Verify that a future session can distinguish pending provider checks, security closure and completed implementation without reconstructing the conversation.

### Controls worth preserving

- [Admin mutation authorization](../apps/backend/src/modules/administration/infrastructure/persistence/drizzle/administration-user-mutations.ts#L325) checks account, membership and session state within the transaction. Preserve queued-write and revocation tests when changing this boundary.
- The [public web](../apps/web/src/fsd/features/auth/model/auth-provider.tsx#L48) and [admin](../apps/admin/src/shared/auth/admin-refresh-coordinator.ts) clients use separate refresh namespaces. The [mobile capability reader](../apps/mobile/src/api/auth-capabilities.ts) validates the response at runtime.
- Conversation streaming rechecks authorization, handles cancellation and sets private response headers. See B5 for the maintenance implications.

## Agent workflow

Keep local architecture instructions, read-only specialist roles, deterministic boundary checks and explicit delivery classification. Treat every new instruction as ongoing maintenance. Prefer one enforceable rule at the owning boundary over repeated guidance.

### A1 · High · Make verification proportional

The [delivery procedure](../.agent/DELIVERY.md), [testing skill](../.agents/skills/testing/SKILL.md) and [web instructions](../apps/web/AGENTS.md) combine records, guide mappings, stories, rendered evidence and static checks. The cost of this combination was not timed. Trial a broader small-fix path for localized, reversible behavioral fixes with deterministic regressions. Use affected consumer tests for ordinary improvements and independent integration evidence for sensitive work. Retain required UI, security and data-integrity checks. Compare total time including later repairs before adopting the change.

### A2 · Highest workflow priority · Make simplicity a review question

Proposed principle for [root instructions](../AGENTS.md) and [review](../.agents/skills/code-review/SKILL.md):

> Prefer the smallest implementation that satisfies the requirement and preserves established invariants. Identify the concrete complexity a new abstraction removes. Reuse an existing owner where possible and remove superseded paths within scope.

Ask which responsibility became easier to change, what can be deleted, which test protects the consequential regression and what users see on failure. Avoid universal line quotas. A useful extraction can add lines while reducing how many decisions callers must coordinate.

### A3 · High · Record validation fixed locally

The original `pnpm records:check` rejected a [completed vocabulary record](../.agent/improvements/document-vocabulary-grammar-polish.md). Preliminary and completion checks recognized different headings. An unrelated later section could also supply a missing acceptance ID. The [validator](../scripts/work-records.mjs#L85) now uses one set of accepted headings and stops at the next level-two heading. Existing observations were separated from the plan. The historical baseline stayed unchanged.

The [new regression](../scripts/work-records.test.mjs#L74) failed before the patch. Seven record tests and all 237 records passed afterward. See the [implementation record](../.agent/improvements/record-evidence-consistency.md). Recheck with `pnpm records:check` and `pnpm test:e2e:audit-tooling`. ID presence alone cannot establish evidence quality.

### A4 · High · Reconcile branch context with active records

The [TypeSpec pilot](../.agent/features/082-typespec-api-clients/FEATURE.md) was complete while its [plan](../.agent/features/082-typespec-api-clients/EXEC_PLAN.md#L45) described ongoing batches. Recent commits continued the migration. Active discovery listed only 059, 061 and 062. Show a matching branch record separately from active records, even for a completed pilot. Test matching, unrelated and detached branches without reopening completed history or introducing another manifest.

### A5 · Medium · Remove duplicate CI executions

[Root test scripts](../package.json#L56) already include release manifest, release workflow contract and critical-flow tooling tests. The [verification workflow](../.github/workflows/reusable-verify-build.yml#L73) runs them again after the root suite. Compare environments and selections, preserve useful reporting, then give equivalent runs one owner. Check that the same cases still run and failures still block delivery. Time savings were not measured.

### A6 · Medium · Evaluate agent outcomes

The instruction validator checks role and skill structure. Its [link extraction](../scripts/check-agent-instructions.mjs#L64) discards fragments. An independent sample found no mismatches in 27 heading references. Structural checks alone cannot tell whether an agent chooses an appropriate implementation.

Use the [evaluation protocol](agentic-workflow-evaluation.md) on comparable tasks such as a conditional correction, a new module operation, failed form submission, obsolete behavior removal, a financial invariant and a visual regression. Track files touched, production code growth, setup and verification time, subsequent corrections and observable user failures. Include repair effort. Avoid rewarding raw test counts or smaller patches that omit required behavior.

## Backend maintenance priorities

The independent import scan found no matches for the selected direct infrastructure, HTTP and database dependencies in domain and application imports. This narrow result does not cover every alias or transitive dependency. Preserve module ownership, transaction boundaries, deterministic provider tests and integration coverage.

### B1 · Highest backend priority · Isolate spending decisions

[Composition](../apps/backend/src/modules/conversations/composition.ts#L148) supplies [conversation admission](../apps/backend/src/modules/conversations/infrastructure/conversation-accounting.ts#L79). One operation coordinates capacity locks, account state, prices, wallet limits, consent, text and speech funding, quotes and reservations. Around line 346 the same function adjusts provider limits and calculates spending allowances.

Keep authoritative reads, lock order and reservation in the transaction. Extract pure allowance calculations with explicit inputs and outputs. Start with customer versus operator funding, remaining consent and combined speech limits. Compare existing outcomes at empty, exact and insufficient balances, then exercise the [database admission suite](../apps/backend/tests/integration/modules/conversations/conversation-accounting.test.ts) on disposable infrastructure. No accounting defect was established by the complexity measurement.

### B2 · High · Separate tutor decisions from orchestration

The [runner](../apps/backend/src/modules/conversations/infrastructure/ai/contextual-tutor-runner.ts#L269) calls [executeTutorRequest](../apps/backend/src/modules/conversations/infrastructure/ai/tutor-request-execution.ts#L126). Its approximately 1,234-line body handles planning, repair, memory, proposals, exercises, listening and publication. Extract one behavior at a time behind the existing entry point. Keep state saves and cancellation ordering visible. Preserve [tests](../apps/backend/src/modules/conversations/infrastructure/ai/tutor-request-execution.test.ts#L386) for partial success, retry, ambiguous requests and planner cancellation. Avoid introducing a workflow framework.

### B3 · High · Make generation lifecycle capabilities coherent

The [store port](../apps/backend/src/modules/conversations/application/ports/generation-run-store.ts#L52) makes start, checkpoint and pause independently optional. The [worker](../apps/backend/src/modules/conversations/application/conversation-worker-service.ts#L141) checks start and later assumes related methods exist. The [production adapter](../apps/backend/src/modules/conversations/infrastructure/persistence/drizzle/drizzle-conversation-store.ts#L121) supplies them together. This is a type-level maintenance risk. No production failure was observed.

Group operations that must coexist into one optional lifecycle capability. Verify supported and absent configurations and ensure incomplete combinations fail typechecking. Preserve genuinely independent capabilities. Exercise worker cancellation, checkpoint and recovery behavior.

### B4 · High · Reduce coordinated changes

Among 60 recent commits affecting backend source, 19 touched the API entry, 16 each touched the conversation store and tutor runner port, 15 touched the dictionary worker command, 14 touched conversation accounting and 13 each touched the conversation worker and contextual tutor runner. Of the 14 accounting changes, 12 also touched the tutor port and 11 touched the worker. Several commits were large feature batches. Co-change helps prioritize investigation and does not establish causality.

After B1–B3, compare similarly scoped changes. A funding adjustment should usually leave the tutor interface unchanged. A new generation behavior should rarely require edits to general worker lifecycle code.

### B5 · Medium · Separate streaming from route declarations

The [stream handler](../apps/backend/src/modules/conversations/interface/http/conversation.routes.ts#L714) owns admission, polling, cursor advancement, authorization checks, cancellation and lease release. Extract this lifecycle as a unit if further behavior is added. Leave simple route registrations together. Preserve [route coverage](../apps/backend/tests/unit/modules/conversations/conversation-routes.test.ts#L145) and check abort, expiry and release on all exit paths.

## Evidence and limits

The audit compared repository guidance with source, recent history and CI. A separate TypeScript AST traversal parsed 1,031 tracked backend source files ending in `.ts` excluding `.test.ts`, with zero parse diagnostics and 7,636 function-like bodies. Counts below attribute each `if`, conditional expression, case clause, catch clause and await to its nearest function. These are selection signals, not measured latency or standardized cyclomatic complexity. The separate `pnpm audit:backend-readability` inventory flagged 266 files by length.

| Function location at the snapshot                                                                                                       | Decision points | Await expressions |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------: | ----------------: |
| [Conversation admission](../apps/backend/src/modules/conversations/infrastructure/conversation-accounting.ts#L79)                       |              77 |                14 |
| [Tutor request](../apps/backend/src/modules/conversations/infrastructure/ai/tutor-request-execution.ts#L126)                            |              76 |                28 |
| [Learning content authoring](../apps/backend/src/modules/conversations/infrastructure/ai/learning-content-authoring.ts#L111)            |              40 |                 6 |
| [Conversation source](../apps/backend/src/modules/conversations/infrastructure/persistence/drizzle/conversation-source.ts#L79)          |              40 |                20 |
| [Text AI probe](../apps/backend/src/modules/text-ai/infrastructure/ai/text-ai-probe-executor.ts#L71)                                    |              40 |                 3 |
| [Sentence preparation](../apps/backend/src/modules/learning/infrastructure/persistence/drizzle/sentence-preparation-coordinator.ts#L69) |              36 |                43 |

The audit ran with Node 24.8.0 and pnpm 10.13.1. The measurements describe this snapshot only.

| Executed selection                                                    | Result                                           |
| --------------------------------------------------------------------- | ------------------------------------------------ |
| Agent checks                                                          | 15 tests passed, 30 skills and 7 roles validated |
| Record checks after A3                                                | 7 tests passed, 237 records validated            |
| Audit tooling E2E and backend architecture                            | 5 and 16 tests passed respectively               |
| Tutor execution and memory storage                                    | 91 tests passed                                  |
| Authentication HTTP, administration routes and admin MCP token routes | 59 tests passed                                  |
| Conversation worker and routes                                        | 18 tests passed                                  |
| Shared browser authentication                                         | 7 tests passed                                   |
| A3 formatting, scoped lint, guide mapping and whitespace              | Passed                                           |

The backend subtotal is 168 focused tests. Manual review sampled representative paths. The audit did not exercise the full PostgreSQL/Redis matrix, live providers, deployed infrastructure, production credentials, penetration testing or end-to-end browser and device journeys. External security reference retrieval was unavailable. The security findings describe repository evidence and remaining verification needs. No production readiness verdict was issued.
