# Improvement — Consistent record evidence checks

Status: Complete

Created: 2026-12-12

## Acceptance and plan

- AC-1 — Reject an unsupported evidence heading before completion and keep unrelated sections from satisfying missing criteria. Verify with pnpm records:check and pnpm test:e2e:audit-tooling.
- AC-2 — Restore the existing vocabulary record using its recorded observations. Preserve the archive baseline and the application-audit-remediation CLI steps.

## Results

- AC-1 — The new regression failed on the original checker. The checker now uses the same headings for draft and completion and stops at the next level-two heading. The test covers four existing headings and unrelated notes. The CLI journey and all five audit-tooling tests passed.
- AC-2 — The original inventory failed on document-vocabulary-grammar-polish. Separated its plan from its existing observations without changing the historical verification claims. All 237 records passed with the original baseline. The application-audit-remediation guide mapping passed without changing steps.

Checked the local patch on 121fc723 with Node 24.8.0 and pnpm 10.13.1. Scoped ESLint and formatting passed. Author review sufficed for this local validator change. ID presence cannot establish evidence quality. To roll back, restore the previous checker and test together, keeping the corrected record.
