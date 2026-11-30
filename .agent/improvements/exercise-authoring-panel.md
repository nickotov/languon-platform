# Improvement — Exercise authoring panel clarity and draft handling

Status: Complete

Created: 2026-11-29

## Outcome and scope

The supplied Russian editor screenshots show overlapping French passages, redundant controls and an ambiguous discard flow. Extend the existing workbook panel and learner question disclosures for manual standalone, grouped and audio questions. Apply updates the working sheet. Document Save publishes it.

## Acceptance and plan

- AC-1 — Opening, inspecting, or fully reverting a draft allows immediate dismissal. Protect incomplete edits and restore focus and input after continuing. Cover with component tests for single, grouped and audio forms.
- AC-2 — Expand one question at a time, preserve all drafts, reveal the first invalid question, and put full-width options next to their correct-answer controls. Keep named activity semantics and require an explicit conversion for protected edits.
- AC-3 — Long source passages wrap without overlap or nested scrolling and can be read in full. Check Russian controls with French text in desktop panel and mobile sheet stories.
- AC-4 — Contextual labels distinguish closing, discarding, applying and publishing. Check all locales, synchronize interactive-workbooks guide and affected journeys.

Use the user's accepted proposal and the existing panel geometry, dialog primitives and exercise-set disclosure styles. Focused Vitest cases, typecheck, lint, style contracts, mapped journey selection, Storybook build and local browser observations are planned. Estimate 1–3 minutes for static/unit checks, several minutes for catalog and browser checks, longer for cold E2E setup. Risks include accidental loss of unmounted fields, selection identity after deletion, and draft tracking on controls outside the enclosing form.

## Results

- AC-1 — The editor snapshots initial form values and compares changes before validation, including set membership and attached audio questions. Component coverage exercises pristine creation, edit/revert, incomplete edits, explicit discard, Escape, backdrop and removal of a newly added question.
- AC-2 — One open question preserves mounted answers across disclosure and format switches. Correct choices use stable IDs, and cosmetic edits preserve named activity data and source order. The integrated editor test inserts two questions, switches between them and checks one-step document undo. The independent review identified a standalone invalid-field focus issue; the fix opens all containing disclosures and focuses the invalid control on every failed Apply. The independent reviewer approved the fix after the 21-answer failure and corrected 20-answer retry were covered.
- AC-3 — The project browser wrapper opened the real Russian exercise editor in Chromium. Desktop at 1280 × 577 showed a full-width French question and options. At 390 × 844, the linked-source story expanded a long French passage with independent selection, all lines remained legible, and the invalid-question story revealed the missing answer beside its field. The read-only design review found no material blockers in these states. The named activity and attached audio question stories were also opened. Browser artifacts include `screenshot-1795978142838.png`, `screenshot-1795978377059.png`, `screenshot-1795978424040.png`, `screenshot-1795978434172.png`, and `screenshot-1795978569043.png` in the local agent-browser screenshots directory.
- AC-4 — Manual creation, question switching, Apply, document Save, reload, full revert and Escape passed through the real app with disposable local services (5 HTTP checks, 1 Chromium journey). Mobile evidence: `apps/web/.next/playwright/contextual-assistant-results/exercise-panel-1129/interactive-workbooks.jour-b29ce-d-dismisses-a-reverted-edit/reopened-exercise-set-mobile.png`. All 38 guide mappings passed. The separate eight-case workbook run `13ef4300-5441-4c10-ab76-e3d62368f305` passed four cases. Three stopped waiting for tutor proposals and one encountered an intercepted click in the generation picker preview. Those paths remain open in the broader workbook feature.

Final evidence is based on commit `5b852a7b` plus the working tree (SHA-256 of sorted changed web and guide paths and file contents: `a5b92f865ac2b477a3d381693b09f5e8762bd117f9403636100fc05d3ee5e22d`). The real-app journey covered creation and valid Apply; subsequent standalone invalid-submit remediation was verified in its dedicated regression. The editor and passage screenshots were reviewed independently.

- Web workspace `vitest run --maxWorkers 2 --testTimeout 30000` passed all 84 tests across knowledge-block-groups, knowledge-learning-block-editor, knowledge-block-language-defaults, knowledge-block-field-authoring, exercise-choice-authoring, exercise-source-picker, exercise-editor-dismissal and named-exercise-content. The first parallel run exceeded the default five-second per-case timeout under concurrent builds; the 30-second ceiling applied only to the verification command.
- `pnpm --filter @languon/web lint`, `pnpm --filter @languon/web typecheck`, `pnpm styles:check`, `pnpm --filter @languon/web storybook:build` and `node apps/web/scripts/verify-catalog.mjs apps/web/storybook-static` passed against the reviewed patch. The catalog verifier opened six regression stories in Chromium.
- `pnpm records:check`, guide checks and `git diff --check` passed. The browser session and disposable verification services were closed.
