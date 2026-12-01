# Verification evidence

Tests use synthetic learning material and deterministic provider responses. The learner's original chat is outside the test fixtures.

| Criterion | Verification                                                                                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-1      | The translation authoring and resumed generation tests exercise the complete vocabulary through validated entry-ID patches. The guarded browser scenario also checks the normal conversational follow-up. |
| AC-2      | Prompt document and proposal review tests exercise generated references, alongside the Knowledge workspace journey.                                                                                       |
| AC-3      | The scheduler tests cover prerequisite validation, independent failure, Stop and resumption. Planner and persistence tests cover dispatch and saved outputs.                                              |
| AC-4      | Proposal storage and review tests cover insertion, replacement and independent copies.                                                                                                                    |
| AC-5      | Disposable PostgreSQL and browser evidence below.                                                                                                                                                         |

## Checks

- E-1. Backend learning-content, vocabulary-translation-call, learning-generation-execution and generation-admission-input suites passed 133 tests. Contracts build passed.
- E-2. Four scheduler tests passed. The accounting suite passed 19 tests using disposable PostgreSQL. Planner context budget and SDK schema selection passed 15 tests.
- E-3. Repository checks passed for backend architecture, workspace package boundaries, delivery records and the Knowledge workspace journey mapping.
- E-4. `pnpm --filter @languon/backend exec vitest run tests/integration/modules/conversations/conversation-store.test.ts` passed 77/77 on dedicated disposable database `languon_auth_block_ops_test` (loopback port 55596). The suite reset the test schema and applied all migrations through 0191, including the updated restricted worker functions. It exercised implicit and explicit old-version selection, cross-chat rejection before admission, forged-parent rejection inside the publication transaction, retained independent outputs after failure, retry checkpoints, replacement, independent copies, replay IDs and immutable source readback. The existing suite also checked stale draft/source handling, lease fencing and transaction rollback. The repository has forward migrations only.
- E-5. The contracts package built successfully and `pnpm --filter @languon/backend openapi:update` passed with the regenerated route contract. Focused ESLint passed for the changed persistence files and regression tests.
- E-6. PostgreSQL history regression passed (`conversation-store.test.ts -t 'pages immutable proposals|pins generated block versions'`, 2/2). Seeded 102 proposals with 101 tied timestamps, then inserted another result between page reads. The stable cursor recovered the exact older version once, rejected a cursor from another chat, and preserved exact-ID lookup. Contracts build and OpenAPI regeneration passed for the paged listing.

- E-7. Web typecheck, style contract and changed-file ESLint passed. The focused Vitest run passed 70 tests across `knowledge-content-proposals`, `knowledge-block-reply`, `prompt-document`, `knowledge-block-mentions`, `prompt-picker-search`, `rich-prompt-input`, `conversation-prompt-admission-race`, `lesson-proposal-review`, `lesson-insertion-recovery`, `knowledge-proposal-refresh` and `prompt-prepared-selection`. It covers opening a historical version directly from the paged picker, immutable references across message serialization, mixed-operation final reconciliation, coalescing a single publication, replaying an independent insertion after a lost response and navigating to copied IDs.
- E-8. `pnpm --filter @languon/web storybook:build` and the six built-catalog Chromium regressions passed. The pinned project browser opened the built `ReviewAndMention` and `BrowseAndSearch` stories using synthetic local data. Review placed a removable French grammar reference in the composer. At 390 × 844 the remove, review, send and picker controls remained reachable. Searching for “conditionnel” returned the dated generated version. The browser reported no runtime exceptions or console messages. The static server returned 404 for the favicon.

## Browser verification

The first end-to-end replay reached the final translation stage for all 100 entries and exposed a publication constraint that rejected the parent snapshot of an uninserted vocabulary list. See the review and final rerun evidence.

The final guarded run passed 5/5 composed HTTP checks and 2/2 Chromium
journeys (run `assistant-mx4qdjsp`, 1440 × 1000). The command was
`pnpm test:e2e:contextual-assistant -- --grep 'an uninserted vocabulary proposal can be translated and either version inserted|one hundred shopping words become'`
with customer funding and a deterministic provider. The disposable PostgreSQL
and Redis containers on 55595/56595 were stopped and removed after verification.

The new journey compared all 100 translations and existing example translations,
all preserved entry fields, IDs and order after reload. It exercised the review
disclosures and removable version mention, saved the original French version,
created a recall exercise from the Russian version with an exact proposal,
block and entry reference, and inserted the revised version alongside the
saved original. Each vocabulary run completed four stages and charged 0.70
fixture credits. The existing 100-then-10 journey verified a single proposal
refresh for the new list. The captured revised review and shopping screenshots
are under `apps/web/.next/playwright/contextual-assistant-results/assistant-mx4qdjsp/`.

## External verification

A paid provider smoke was unavailable under automatic approval review. Deterministic provider evidence covers orchestration and storage. Live provider wording and translation quality are unverified.

## Local readiness and shared contracts

- The project migration command applied 0190 and 0191 to the configured localhost development database. The Knowledge actions readiness check passed migration hashes, route, credentials, pricing, admission and worker checks. No request was sent through the learner's note.
- The contracts suite passed 438 tests in 36 files. Prompt package tests passed 7/7. Critical journey registry tests passed 25/25, frontend architecture passed 11/11, backend architecture passed 16/16 and readability passed 26/26.
- The browser replay verified original and revised versions after reload, all 100 term translations and existing example translations in storage, preserved IDs and unrelated fields, and historical insertion with explicit Save. It subsequently exposed redundant whole-draft context when referencing a generated version in a populated note. Budget and SDK regression tests cover the corrected explicit-source projection.

## Planner and production composition

The focused runner, schema projection, version retrieval and grounding suites passed 142 tests. After narrowing the create tool to supported interactive block kinds, 91 planner and dispatch tests passed. The host can read an authorized draft dictionary larger than the assistant's excerpt ceiling. A read-only answer can retrieve the exact mentioned generated version. Queued and stopped execution and financial settlement use the existing authority boundaries. The production backend build completed strict typechecking, ESM, DTS and migration packaging.

The optimized production web build passed TypeScript, rendered all 25 static pages and completed build tracing in an isolated output directory.
