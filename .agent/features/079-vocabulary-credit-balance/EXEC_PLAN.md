# ExecPlan — Vocabulary generation within the available balance

Updated: 2026-12-01

## Decisions

The requested policy applies to standalone Knowledge vocabulary. User funding and provider expense remain separate ledgers. A balance can authorize several metered stages, while only eligible usage is settled. Preserve the existing limits on a provider call, runaway automation, speech consent, and aggregate operator expense. Reference [ADR-0045](../../../docs/adr/0045-action-accounting-and-provider-expenses.md) and [ADR-0061](../../../docs/adr/0061-bounded-automatic-lesson-continuation.md).

## Milestones

1. Reproduce the typo acceptance and the false whole-list spending rejection on a funded vocabulary request.
2. Update root and validated-stage admission, cumulative wallet authorizations and stage provider checks. Exercise insufficient funds, unchanged non-vocabulary and speech paths, settled usage, cancellation and repeated work.
3. Verify the 100-entry flow through review and persistence with a deterministic provider in the mapped journey; verify compatibility for older count offers.
4. Typecheck, lint, inspect architecture and docs, review financial invariants independently, record evidence, then integrate locally.

## Environment

The pre-existing, uncommitted vocabulary recovery correction supplies the planner, stable count and workflow code used by this feature. User-note verification is read-only. Use disposable accounts and PostgreSQL for accounting tests.

## Outcome

Milestones 1–4 completed. See [EVIDENCE.md](./EVIDENCE.md) and [REVIEW.md](./REVIEW.md). [ADR-0068](../../../docs/adr/0068-vocabulary-credit-balance.md) records the vocabulary-specific spending decision.
