# Verification evidence — Reset private exercise history

Updated: 2026-11-29

| Criterion | Verification                                                                                             |
| --------- | -------------------------------------------------------------------------------------------------------- |
| AC-1      | Contract, authenticated route, scoped persistence, exercise control and refresh after erasure.           |
| AC-2      | Confirmation cancellation, document settings action and reload with multiple exercises.                  |
| AC-3      | Disposable database with independent actor, note, unrelated event and completion fixtures.               |
| AC-4      | AI evaluation in progress, terminal evaluation content, separate accounting and client failure recovery. |

## Results

The request schema distinguishes document and single exercise scope. Contract
tests check both valid inputs and reject a caller-supplied actor identity.
See the checks below and the independent review in REVIEW.md.

### Browser reset journey

- **AC-1 to AC-3.** The mapped
  `interactive-workbooks/erase-private-exercise-history` passed in Chromium
  with `pnpm test:e2e:critical -- --flow exercise-history-reset`. Disposable
  PostgreSQL and Redis ran with the deterministic assistant harness. The test
  used two synthetic learners and real attempt, event and reset requests.
  Confirmations generated one POST per selected scope. Cancelling generated
  no reset request. The affected answers vanished immediately and after reload.
  The sibling question retained its saved answer until bulk reset. Note content,
  explicit completion and the second learner's private history matched their
  previous API responses. The test checked page, console and server errors.
- Run `0b279f6a-1c3b-4173-b617-b2af31fc2e5c` under
  `test-results/critical-flows/` passed one case with zero skips; the runner
  cleaned up its services. The test body took 25.5 seconds and the runner took
  197 seconds including a 95-second shared package build. The desktop (1440 × 1000) and mobile (390 × 844) confirmation screenshots in
  `exercise-history-reset-artifacts/` were inspected.
- Guide and scenario mappings passed, with 38 guides validated. The critical
  flow registry is valid. All 25 registry tests passed with approved loopback
  binding after a sandboxed run failed its listener and subprocess capture checks.

### Persistence, contracts and client

- E-1. Final learner-store PostgreSQL tests passed 14/14. Five focused tests
  passed across learner-store and block-field-actions against migration 0189.
  They cover erased writes, replayed resets, history across revisions, separate
  learners, active evaluation refusal and terminal job erasure with accounting
  retained. The wider evaluation suite passed all 20 of its cases. The disposable
  database was removed. No down migration is supplied for reversing erasure.
- E-2. Twelve workbook contract tests, eight learner route tests and the generated
  OpenAPI snapshot check passed. Web reset model and exercise tests passed
  63/63 across four suites. Confirmation tests cover cancellation, recovery,
  localization and reuse of the operation ID. Web and contract typechecks and
  the web styling contract passed.
- E-3. Applied migration 0189 with `pnpm db:migrate` on the localhost development
  database after reading the migration journal and verifying it was the sole
  outstanding migration. No reset request was sent to a real learner's document.
- E-4. The integrated web suite passed 1,654 Vitest tests in 236 files and
  three Node tests. Backend, web and contracts typechecks, web lint, style
  contracts, Drizzle migration check and whitespace checks passed. The running
  local web proxy advertised the authenticated reset route via OpenAPI.
