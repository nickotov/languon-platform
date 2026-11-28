---
name: lightweight-delivery
description: Deliver an existing-behavior correction or cohesive improvement after root classification. Use for local fixes, internal refactors, tooling or existing-contract UX. Do not use for features.
---

# Lightweight Delivery

Classify the task under [root routing](../../../AGENTS.md#correction-improvement-or-feature-classification). Inspect the active record and applicable guides. If the [small-fix criteria](../../../.agent/DELIVERY.md#small-fix-fast-path) hold, verify the change and report the evidence in the handoff.

Otherwise resume the owning record or run `pnpm record:new -- <correction|improvement> <slug> [title]`. Record the observed/expected result, risk, acceptance IDs and smallest adequate checks. For an improvement with tooling or workflow effects, include rollback or removal.

Implement through the normal entrypoint. Follow [delivery](../../../.agent/DELIVERY.md) for changed journeys, specialist review and evidence. Close the record after each outcome has evidence for the final patch. Run `pnpm records:check`. Apply the root escalation and Git rules when scope changes.
