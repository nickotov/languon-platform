# Correction — Recover an over-budget tutor vocabulary request

Status: Complete

Created: 2026-11-30

## Outcome and scope

A tutor vocabulary request exceeded the configured generation allowance. The existing response incorrectly described output size and a subsequent count-only correction failed in the structured planner. Restore pending-task continuation in the existing chat. Preserve the batch plan, price forecast, spending limits, grant policy, and Apply/Save lifecycle.

## Acceptance and plan

- AC-1 — For a financial forecast rejection, explain the allowance and offer a smaller topic vocabulary count only after the same forecast accepts that count. No partial publication, charge or new model call during the estimate. Cover with focused forecast/refusal tests.
- AC-2 — Process an unambiguous count edit on an existing single vocabulary brief, including legacy brief state. Retain task intent and languages. Leave other intents and explicit supplied word lists to their normal resolver. Exercise the two-turn worker flow with deterministic provider transport.
- AC-3 — Classify rejected planner output using existing sanitized failure handling. Preserve cancellation, existing accounting and the distinction between provider and validation failures.
- AC-4 — Synchronize the knowledge-workspace journey where qualifying and check existing browser coverage. Use backend typecheck, touched-file lint, tests, guide checks and independent review. Readiness uses local doctor. Live replay on the incident model is outside the standing smoke authorization. No changes to batching, funding policy or account settings.

- AC-5 — The latest explicit list size survives stale history and an invented split. Refusing the smaller offer starts no smaller job. Verify the prompt and the final authoring/admission plan.
- AC-6 — Status after refusal reads the pending offer and prior run outcome. A status question must never dispatch authoring or erase the offer. Tie resume controls to their own stopped run. Verify replay, localized UI and the workspace browser journey.
- AC-7 — Verify the entry-ID decoding seam that failed on the resumed job. Preserve validated content, uniqueness and bounded recovery.

- AC-8 — Ensure the pending brief shown to the model has the same task and brief fields that it may return. Keep frozen source descriptors outside it. One malformed plan should recover within existing call and spending limits. Test invalid→valid planning, repeated invalid output, cancellation, accounting and the mapped browser journey.

## Results

- AC-1 — Forecast tests cover an affordable smaller count, insufficient allowance even for one entry, prior usage, and distinct technical limits. The estimate uses existing prices and performs no provider dispatch.
- AC-2 — The two-turn tutor tests cover both `50` and `top 50`, a complete 50-entry proposal, and no second planner dispatch. Additional cases cover an omitted initial count, a quoted title, explicit word lists, and unrelated replies. A read-only check on the reported note recovered the same French task with 50 entries and Russian translations.
- AC-3 — A malformed planner response rejects its receipt once and returns the typed validation failure. The six focused backend suites passed 164 tests. All 23 web notice tests passed. The Russian recovery notice was checked in Storybook at 375 × 812.
- AC-4 — Backend and web typechecks, the 16 backend architecture tests, the Storybook build and six catalog checks passed. Independent review approved the implementation after the default-count and quoted-title regressions were covered. Local configuration readiness passed. The incident model was outside the authorized live smoke route, so provider verification used deterministic transport.
- AC-1, AC-2, AC-4 — The guarded browser test database recorded one planning receipt for the 100-entry refusal, with no content run or proposal. The reduced request produced two accepted authoring receipts, no additional planner receipt and one completed proposal containing 50 distinct entries. No reservation remained after settlement.
- AC-2 — The mapped workspace browser journey passed through the spending-limit reply, the learner’s `top 50`, review of all 50 entries, insertion, explicit save and reload. During setup a separate budget-confirmation conflict was observed on a newly created untitled note when automatic titling changed its working branch version. The reported existing-note case was verified on a named, synchronized note.

- AC-5, AC-6 — The guarded PostgreSQL 17 browser journey deliberately returned a stale 50-entry plan for an explicit request for 100. Neither request for 100 nor the follow-up status question started a job. Only the learner’s explicit acceptance generated the shorter list. Review, insertion, saving and reloading verified 50 distinct entries. All five composed HTTP checks passed.
- AC-5 — Added count regressions for a date in the topic, the exact correction, contiguous stale halves, and ambiguously split lists. An ambiguous request now drops the stale plan and asks for the topic and count of each list. The prompt package’s seven tests and build passed.
- AC-6 — A local browser verified stopped and failed vocabulary cards beside their own request. Nine web recovery tests, six catalog checks, Storybook build, web typecheck and style checks passed. The PostgreSQL store test resumed the older of two jobs, verified status follows the older job’s new activity, and checked that normal history order stays intact. A historical output-capacity refusal remains recoverable after a status question. Independent review approved the final count, status, run-control and identity fixes.
- AC-7 — Initial and fallback authoring pass missing or malformed new-entry IDs to host identity assignment, preserve valid UUIDs, and reject valid duplicates at canonical validation. All 57 focused authoring tests passed. A final five-suite backend run passed 131 tests, with backend typecheck, architecture, lint and formatting passing. The disposable browser journey used a deterministic provider. The normal local workspace page responded over HTTP, but its development PostgreSQL port was unavailable during final readiness verification.

- AC-8 — The December 1 turn failed on the first planner call, before admission or authoring. Read-only replay of its saved two-task brief confirmed the previous transport shape would be invalid as planner output. The new projection passes the real schema. Primary planning and both clarification paths now project the same returnable brief and external source descriptors. The resolver prompt requires a task ID, kind and instruction on every continuation and includes a schema-checked vocabulary example.
- AC-8 — A schema-invalid response gets one separately admitted repair with a fresh validation receipt in the same turn. Invalid output, refusal, cancellation between calls and denied repair admission have distinct regression coverage. Reviewed the SDK input actually sent during clarification for absence of frozen source text. Local tutor readiness passed. Automated approval review rejected the live-smoke command due to potential external data transmission and charges. Verification used deterministic provider responses.
- AC-8 — The end-to-end fixture returned an invalid first plan. PostgreSQL recorded its rejection, then acceptance of the repaired plan. The spending-limit reply started zero generation jobs. Only the accepted planning attempt qualified for customer settlement. Explicitly accepting 50 produced a single 50-entry proposal that survived review, insertion, saving and reloading. The composed HTTP suite passed 5/5, browser journey 1/1, fixture tests 15/15, final planner/context suites 86/86, architecture checks 16/16 and independent source review passed.
