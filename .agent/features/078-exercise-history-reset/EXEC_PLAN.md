# ExecPlan — Reset private exercise history

Updated: 2026-11-29

The learner confirmed permanent erasure for single-exercise and document-wide
reset. Use the existing private workbook boundary in ADR-0050. Track saved
attempts, events and evaluation jobs before deleting any scoped data.

1. Add an authenticated versioned mutation and cover its request contract.
2. Implement transactional deletion with the same access rules as exercise
   submissions. Verify actor, document and exercise isolation in disposable PostgreSQL.
3. Expose separate confirmed reset controls, refresh the scoped cache and
   clear local answers, feedback and failed writes for the affected questions.
4. Run contract, backend and frontend tests, the targeted workbook browser
   journey and independent correctness/security review. The user approved combining the earlier exercise redesign and reset in one local feature commit.

Review identified two replay cases after a successful erasure. A browser with
a missing response could retry an old attempt, or repeat a reset after new
practice. Record content-free operation identifiers and enforce idempotency
inside the same transaction as deletion. Verify both against PostgreSQL,
including a new attempt created between original reset and retry.

Implementation, migration verification, focused integration tests, browser
verification and independent remedy review are complete. The migration was
applied to the running development environment after checking its journal.
