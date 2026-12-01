# Generate vocabulary within the available credit balance

Status: Complete
Owner: Knowledge and AI credits
Created: 2026-12-01

A learner requested 100 vocabulary entries. The tutor offered 50, then refused the learner’s acceptance. Both observed turns used operator funding and a USD 0.10 action cap. The product should generate the requested list when the learner has the necessary funding and the provider can serve its individual calls.

## Acceptance criteria

- AC-1 — An explicit standalone vocabulary request in Knowledge uses the available learner credits as its spending ceiling. Per-action preferences for unrelated paid work continue to apply. Charge only eligible usage and reserve affordable, bounded amounts. Concurrent turns cannot overdraw the wallet.
- AC-2 — Generate and publish 100 distinct entries in one proposal across existing authoring stages when individual stages fit. A hypothetical repair on every entry group or a per-stage provider limit alone cannot truncate the list. Operator-funded work remains operator-funded, with per-stage and aggregate daily checks.
- AC-3 — An explicit answer accepting an existing smaller offer, including “the generate 50 words”, preserves the original topic and language pair. An unrelated request, change of topic or different amount still receives intent resolution.
- AC-4 — Exercise the normal chat, accounting and persistence paths. Verify genuine insufficient funds, saved progress, actual charges, and explicit review/save. Describe spending accurately in existing settings and the Knowledge guide.

## Journey

Extend [Knowledge workspace](../../../docs/user-flows/knowledge-workspace.md) and its existing large-vocabulary browser scenario. No new public endpoint or database installation is required.
