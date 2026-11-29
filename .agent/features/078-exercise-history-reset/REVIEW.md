# Review — Reset private exercise history

Independent review traced authenticated actor identity, live note and share
authorization, private history predicates, transaction locks, AI publication,
retained billing records, confirmation and cache scope.

- R1, fixed. Replaying a committed write from a stale client could restore an
  erased answer after deletion of the original idempotency record. Erasure now
  replaces accepted attempt and event IDs with content-free receipts in the
  same transaction. Fresh submissions can still start new practice.
- R2, fixed. If the reset response was lost, repeating the same reset could
  delete later practice. The dialog now keeps one UUID for the confirmation
  and its retries. The store verifies live access, validates its fingerprint
  and acknowledges the original completed operation without deleting again.
- The final PostgreSQL checks exercised both replay cases, revocation,
  account cleanup, active evaluations and settled accounting. The final
  two-learner Chromium journey and focused UI/hook checks passed.
- Desktop screenshot inspection identified editor styles reaching a destructive
  dialog. Mounting it outside the editor restored the foreground contrast.
  The final desktop and narrow screenshots were inspected.

Final verdict: approved for local use. The review covered application and
database storage. Production rollout and external retention are outside scope.
