# Improvement — Knowledge document exercise presentation

Status: Escalated to feature 078

Created: 2026-11-29

## Outcome and scope

Make practice in an existing Knowledge document easier to read and operate. The
supplied screenshots show duplicate heading metadata, a misleading attempts
ratio, variable-width choices and repeated hint labels. The approved design
keeps the prompt in place and groups related controls and feedback under it.
This improvement covers the shared web renderer and its editor integration.

## Acceptance and plan

- AC-1 — Inspect collapsed and adjacent expanded questions with realistic French
  content. Verify one set heading, visible separators, wrapping and stable prompts.
- AC-2 — Select an answer, check it, open a hint and collapse the question. Verify
  feedback placement, keyboard focus, accessible action names and reduced motion.
- AC-3 — Trace UI copy to its locale and distinguish authored content. Record any
  separate persistence requirement for document-wide language preferences.
- AC-4 — Link exercise design guidance from the workbook ADR and update the
  existing interactive-workbooks journey and its regression coverage.

Use the existing exercise stories for desktop and narrow browser checks, focused
web tests for state transitions and the mapped practice journey for compatibility.
No AI execution, billing or exercise identity changes are needed.

## Results

- AC-1, AC-2 — Built Storybook and verified two adjacent open questions at
  1024×760 and 390×844. Browser checks covered selecting a radio, opening a
  hint and its tooltip, receiving the correct result and retrying. The design
  review led to first-line alignment for wrapped prompts and answer rows.
  Desktop, narrow and editor captures are under
  `test-results/knowledge-exercise-presentation/`.

- AC-3 — The existing note property **Language being studied** supplies the
  practice locale. A French note in an English interface rendered French
  response controls and outcome labels alongside its authored English prompt.
  The V07 full-stack journey passed across reload and at mobile width. The
  shared-reader private progress journey also passed. Both ran with disposable
  PostgreSQL, Redis and deterministic evaluation.

- AC-4 — Added exercise presentation guidance to docs/web-styling.md and linked it
  from ADR-0050. The interactive-workbooks guide and its existing practice journey
  describe two independently open questions. Guide mapping, all 38 guide
  validations, delivery-record checks and whitespace checks passed.

The registered interactive-workbooks E2E suite ran twice. The final run
`bff15e0d-86ac-4f45-b184-239baaf4e516` passed three of seven cases. Three
authoring cases expected a tutor proposal card that their rendered chat did
not expose. The fourth selected Russian for a bilingual translation and
submitted the field action, then timed out waiting for the suggestion in the
editor dialog. The failure snapshot shows the document without that dialog.
The first run passed this step and failed later during proposal review.
The translation failure's cause remains unverified. Retain the focused practice
evidence separately from these full-suite failures.

The full web unit suite passed 1,648 Vitest cases and three Node tests.
Independent review found issues with mixed question disclosure and keyboard
entry into prose. The editor now derives the group action from its members
and distinguishes keyboard navigation from pointer input.

Follow-up interaction checks cover a 300 ms question disclosure, 20 px form
indent, native radio selection across each entire option, and a 200 ms result
entrance. The ExerciseInteraction editor story checks the grid transition,
selected color and result animation in a real browser. Reduced motion skips
the transitions. The three focused exercise and workbook suites passed 58 tests.

Hint visibility now starts closed on mount, including when private learning
history arrives later. Opening a tracked hint records the observation once
per opening. The event response updates the private note query directly,
preserving the server's recent-event order and 100-event limit. Closing the
hint is local. Focused exercise and private-learning suites passed 45 tests.
A persistent individual or document-wide practice reset needs a new workbook
write contract and a decision about retention of prior attempts.

The user requested one local delivery with persistent reset. The successor is
[feature 078](../features/078-exercise-history-reset/FEATURE.md).
