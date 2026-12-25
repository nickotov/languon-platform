# Improvement — Resolve learner usability audit findings

Status: Complete

Created: 2026-12-22

## Outcome and scope

Extend approved settings tabs, dictionary review, Knowledge vocabulary, exercise and shell patterns per [audit](../../docs/web-ux-audit.md). Existing-contract presentation only. Preserve consent, pending operation recovery, saved content, billing and privacy. No provider dispatch needed. Designer brief prioritizes one visible decision, first change above actions, failed counts near selection and learning before administration.

## Acceptance and plan

- AC-1 — A1–3. One truthful balance and visible tabs, including 320 px. Profile and balance tests, profile journeys and settings stories.
- AC-2 — D1–3. First field and omissions visible before acceptance. Review and batch stories and focused tests.
- AC-3 — K1–2. Clear placement and named word controls. Check cancel, insert and expansion in Knowledge.
- AC-4 — H1 and P1–4. Guide first, practice content and next action visible, lost-response recovery verified with a deterministic test.
- AC-5 — C1 and N1. One empty-state action and distinguishable search results. Check creation, keyboard navigation and return.

Use Node 24, pnpm, local test infrastructure and Chromium. Estimate 1–3 minutes for focused Vitest and style checks, 5–15 minutes for Storybook captures, typecheck, lint and mapped Playwright checks. Compare narrow and wide screenshots to the audit, seek independent critique and run pnpm records:check.

## Results

The [original audit](../../docs/web-ux-audit.md) is the baseline at 9196f05e. These comparisons use synthetic examples. Placement comes from the integrated browser journey. The other updated images are rendered stories, so users, counts and viewport sizes can differ from the originals.

| Area          | Before                                                                                                               | Updated                                                                                                           | What changed                                                                                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-1 · A1–3   | [Credits](../../docs/web-ux-audit/credits.png)                                                                       | [Russian settings at 320 px](../../docs/web-ux-audit/after/settings.png)                                          | Four visible tabs, one precise balance and accurate availability text for billing and history.                                                                       |
| AC-2 · D1     | [Card](../../docs/web-ux-audit/dictionary-generation-review--editable-review-390.png)                                | [Comparison](../../docs/web-ux-audit/after/card.png)                                                              | Show the source and initially changed fields before optional instructions. Typing preserves field order.                                                             |
| AC-2 · D2–3   | [Partial batch](../../docs/web-ux-audit/features-dictionary-batch-generation--partial-failure-390.png)               | [Failure count](../../docs/web-ux-audit/after/batch.png)                                                          | Jump to failed rows. Open the retry result in a separate tab to keep unsaved edits and selections in memory. Both import panels use the selected count.              |
| AC-3 · K1–2   | [Editor](../../docs/web-ux-audit/placement.png)                                                                      | [Placement](../../docs/web-ux-audit/after/placement.png) · [Inserted](../../docs/web-ux-audit/after/inserted.png) | Choose a position, cancel with focus restored or insert once and save. Vocabulary controls identify the word.                                                        |
| AC-4 · H1, P1 | [Home](../../docs/web-ux-audit/welcome.png)                                                                          | [Workbook shortcut](../../docs/web-ux-audit/after/home.png)                                                       | Learning precedes optional personalization and progress management. Reset remains available for retained history after the last exercise is removed.                 |
| AC-4 · P2–3   | [Setup](../../docs/web-ux-audit/setup.png) · [Round](../../docs/web-ux-audit/round.png)                              | [Sample](../../docs/web-ux-audit/after/setup.png) · [Finish](../../docs/web-ux-audit/after/round.png)             | Show the first eligible card using a best-effort item read. Prioritize manual selection and the next action. Explain misses only when present.                       |
| AC-4 · P4     | [Incomplete fixture](../../docs/web-ux-audit/features-sentence-training-practice-session--uncertain-request-390.png) | [Recovery](../../docs/web-ux-audit/after/recovery.png)                                                            | The existing session supports recovery. Restore realistic error state in the story, show one warning and verify reuse of the operation and answer in the model test. |
| AC-5 · C1, N1 | [Search](../../docs/web-ux-audit/search.png)                                                                         | [Similar titles](../../docs/web-ux-audit/after/search.png)                                                        | One primary action for each empty surface. Two title lines and a resource cue distinguish similar results.                                                           |

## Verification and review

- Web Vitest passed 1,727 tests in 244 files. After final label and layout cleanup, 152 focused tests passed. Web typecheck including tests, changed-file ESLint, styling contract, user-flow validation and the production build passed.
- Storybook passed 29 states at desktop and phone widths, then settings and setup were recaptured after visual corrections. Zero and unavailable balances also passed. Independent visual review caught a header overlap, a repeated recovery warning and a split Russian label. Independent code review approved all four corrections covering history, retry, sample scope and stable field order.
- Targeted Chromium journeys passed for settings and funded credits, account switching, dictionary lifecycle, regeneration conflicts, batch retry, document upload and review, flashcard setup and Undo, workbook publishing and private practice, empty Knowledge recovery and lesson insertion. The contextual runner also passed five backend checks.
- Use the dedicated contextual runner for Knowledge. Keep the upload origin on the local object store's allowed port 3000. Isolate signup-heavy suites to avoid throttling. A workbook timeout coincided with a hot reload and passed in isolation. Save wanted browser images outside the generated Next directory before building.

## Remaining limits

Retry links and edits live only in the open review. A save in another tab can cause an existing version conflict. The flashcard sample represents one eligible card and can be absent on read failure. Browser checks used simulated widths, deterministic services and synthetic users. No additional paid calls were made. Physical keyboards, screen readers and all translated layouts remain outside this run.
