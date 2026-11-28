---
name: feature-development
description: Deliver an explicitly requested Languon feature from specification through verified completion and independent review. Use when the user asks to create a feature, invokes $feature-development, or requests the full feature lifecycle. Do not use for corrections or focused improvements; follow root classification.
---

# Feature development

Use the root feature authorization and Git rules. Resume the existing feature in
`.agent/features/<NNN>-<slug>/`. To start one, run
`pnpm feature:new -- <slug> "<title>"`; the command assigns the folder number.
Use the unnumbered slug for the branch and guide. See
[workspace numbering](../../../.agent/features/README.md) for collisions.

- **FEATURE.md** owns scope and stable acceptance IDs. For supplied designs,
  include the source inventory from `$design-fidelity`. Identify applicable
  user-flow guides or explain why no executable journey exists.
- **EXEC_PLAN.md** follows [PLANS.md](../../../.agent/PLANS.md). Link acceptance
  IDs to verifiable milestones. Keep decisions, progress and the next action current.
- **EVIDENCE.md** maps acceptance IDs to checks, results and limitations. Keep
  guides and their scenario mappings synchronized through `$user-flow-e2e`.
- **REVIEW.md** records findings, dispositions and the final verdict. Use
  `$code-review` for independent completion review.

Follow [shared delivery](../../../.agent/DELIVERY.md) for implementation,
focused preflight, specialist triggers, remediation and final evidence approval.
Complete the feature when its four records reflect the verified final state
and the [Definition of Done](../../../.agent/DELIVERY.md#definition-of-done) is met.
