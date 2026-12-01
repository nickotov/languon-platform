# Editable generated blocks

1. **References and storage.** Implemented owner-, conversation-, note- and branch-scoped mentions. Each admitted turn freezes exact source versions. Immutable child proposals record their parent and preserve older insertion choices. Copy receipts make insertion retries idempotent.
2. **Execution and funding.** Implemented typed operations, dependency validation, canonical published outputs, retained successful work and retry. A standalone translation uses funded stages and validates source identity and coverage. Mixed requests retain ordinary financial authority.
3. **Composer and review.** Implemented removable mentions, earlier-version pagination, clarification, version-specific review, draft update and independent insertion. Publishing remains an explicit Save.
4. **Verification.** Database, accounting, SDK, full-stack deterministic browser and rendered component evidence are tracked in [EVIDENCE.md](./EVIDENCE.md). Source and regression findings are recorded in [REVIEW.md](./REVIEW.md).

To reproduce the two affected browser scenarios, use the contextual-assistant test runner with grep `an uninserted vocabulary proposal can be translated and either version inserted|one hundred shopping words become` and the documented disposable setup. Run declaration builds separately from these browser journeys on a memory-constrained workstation.
