# Reset private exercise history

Status: Complete
Owner: Knowledge
Created: 2026-11-29

Learners can erase their own attempts and start over on one exercise or every
exercise in a document. A hint disclosure and a local retry already exist. The
new action removes the saved answers, evaluations and exercise observations
that would otherwise return on reload.

## Acceptance criteria

- AC-1 — After confirming a single reset, the question opens fresh and its saved attempts and exercise events disappear across reloads. Other questions keep their history.
- AC-2 — A learner can confirm a reset of all exercises from document settings. Cancellation makes no change. Successful reset clears the learner's exercise history for that document.
- AC-3 — The service resolves identity and current document access on the server. Other learners, documents, authored content and separate note completion records retain their state.
- AC-4 — Pending evaluations cannot restore erased history. A failed request leaves the learner able to recover. Reset does not trigger AI or reverse settled charges.

## Journey

Extend the [interactive workbook guide](../../../docs/user-flows/interactive-workbooks.md) and its existing mapped browser scenarios.

A retry of an erased attempt or hint-event request must not restore it. A retry
of the original reset must preserve practice created afterwards. Receipts may
retain operation identity and scope to enforce these guarantees.

## Delivery scope

The user approved including the [exercise redesign](../../improvements/knowledge-exercise-presentation.md) and this reset in one local feature commit.
