# Shared delivery procedure

Root `AGENTS.md` owns scope, authorization, review triggers, Definition of Done
and Git policy. Use the fast path for bounded work or stages 1–5 for substantial
work. Apply conditional sections when their trigger occurs.

## Small-fix fast path

1. Inspect the active record, changed surface and nearest tests. Record the
   observable outcome, constraints and smallest adequate checks in one place.
2. Reproduce the issue. For changed steps or recovery, apply the journey check
   below. Implement the change and run focused regression and static checks.
3. Apply the relevant author preflight and final evidence rules below. A visible
   label correction needs one rendered observation. Reuse a valid browser test
   or story of the affected component when it proves the selected outcome.
4. Apply root review triggers and close the single record with evidence and risks.
   Reassess repeated setup failures or growing scope before broadening.

## 1. Establish the outcome and risk

Read the current specification or lightweight record and relevant source,
guides and accepted ADRs. Give each observable outcome an acceptance ID in its
owning record. Trace changed entrypoints, contracts, readers/writers and affected
consumers. For privileged writes, verify the authority of each entrypoint.
Name consequential assumptions and prove the smallest uncertain seam before
dependent implementation. A financial or worker integration may need an early
production-composition test with disposable infrastructure and fake transport.

Before substantial work, record exact development and final checks, risks,
prerequisites and estimated run/setup times. Follow the approved
[design direction](DESIGN_HANDOFF.md#choose-the-ui-direction-before-implementation)
for substantive UI work and inventory supplied designs before coding. AI changes
that trigger the root regression matrix require baseline and final doctor
readiness and the [AI smoke policy](AI_SMOKE_POLICY.md).

### User journey check

For changed user steps, choices or recovery, walk the likely path and a
consequential alternative or failure using only information available to the
actor. Use existing guides or observed problems. Label assumptions about usage.
For each confirmation, identify the decision or consequence it protects. Remove
redundant steps within scope and preserve required consent and loss safeguards.

For competing flows, repeated confirmations or unclear recovery, ask the
read-only `product-owner` to compare paths. The delivery owner selects the
simplest supported path. In the existing acceptance record, map starting state,
action and observable outcome to the smallest reliable test. For failed saves,
for example, verify retained input, localized actionable feedback at the task,
keyboard and assistive-technology access, and safe retry. Extend existing
mapped tests when they would miss the regression.

### Control verification cost before execution

Select affected core smoke and checks by changed invariant and execution path.
Full regressions require shared impact, release/scheduled execution or explicit
request. For cold or repeated integration runs, validate one complete synthetic
fixture through real configuration schemas and startup first. Assign one owner
per expensive build or shared resource. Estimate reset/migration time separately
from test bodies, accounting for repeated resets. Select build outputs by their
consumers and report partial builds accurately.

When setup repeats, exceeds estimates or stalls for roughly ten minutes, report
the cause, narrow to one reproducer, and rerun only invalidated checks. Stop
only owned processes. Preserve production deadlines, release safeguards and
required verification layers.

## 2. Implement and verify in coherent slices

Implement through the normal entrypoint. Apply `$testing` for focused feedback
and evidence reuse. Synchronize affected guides and tests. Resolve exact mapped
files, scenarios and reviewed commands before E2E. Keep material decisions and
the next action in the active record. Delegate bounded questions when useful.
Early broad smoke or specialist review needs a named consequential risk.

## 3. Focused author preflight

- Map acceptance IDs and any design inventory to implementation and focused
  proof. Check affected failure, permission, cancellation, accessibility and
  responsive states. List final gates still pending.
- Apply the [readability checks](../docs/code-readability.md#author-and-reviewer-checks).
  Run scoped formatting and lint. Trace a representative operation from its
  caller through the changed decision and failure handling. Regroup mixed
  responsibilities or scattered decisions at their owning boundary.
- Inspect the diff, exports, consumers, guide mappings and applicable
  [critical workflow selections](../docs/operations/critical-workflows.md).
  Register changed critical journeys and prerequisites. Check for secrets,
  generated artifacts and accidental scope.

## 4. Review and remediate stabilized source

Apply root independent, tester and security review triggers. Give reviewers
the scoped diff, acceptance IDs, focused evidence and planned final gates.
Use `$code-review` for the initial review and bounded remediation. Batch findings,
fix material defects and run affected checks. Review fixes and affected
invariants, expanding only for a changed risk surface. After two recurring
repair cycles diagnose the underlying cause before repeating. Keep final
approval pending until required evidence passes.

## 5. Run final gates and approve evidence

Run remaining required checks against the final patch in the reviewed environment.
Record exact selections, tested state (including relevant untracked changes),
results and gaps. Reuse valid evidence. Diagnose fixture, environment or product
failures with the smallest reproducer. Skips, missing configuration and unverified
states stay open. For AI work, report deterministic execution, capability
readiness and authorized live evidence separately.

For changed layout, hierarchy, dialogs or error presentation, **open actual
browser/device screenshots** of the affected states with realistic content.
Include a narrow viewport when wrapping or reachability can change. Inspect
action visibility, grouping, legibility, clipping and feedback placement.
Fix material issues and inspect a fresh image of the same state. Record the
artifact, viewport, state and finding. Reuse adequate screenshots from tests.
A typo can use a rendered-label observation.

Where review is required, have the reviewer assess final evidence and any
changed surface. Apply root Definition of Done and Git rules. Keep local
readiness, feature completion and production approval distinct. Record gaps
without expanding scope to repair unrelated release blockers.

## After user acceptance

Append a few lines to the existing record after user acceptance. Separate
investigation, implementation, setup, tests and rework time (estimates or
unknowns are fine). Identify the largest avoidable cost and one prevention
when evidenced. For a requested efficiency study, use the
[evaluation protocol](../docs/agentic-workflow-evaluation.md).

## Backlog synchronization

For a change tied to an indexed backlog task, apply the
[backlog procedure](BACKLOG.md) to discovery and final disposition.

## Durable state ownership

Corrections and improvements keep one record. Features keep scope, acceptance IDs
and design inventory in `FEATURE.md`, execution state in `EXEC_PLAN.md`, check
results and coverage in `EVIDENCE.md`, and findings and verdict in `REVIEW.md`.
Link by ID. On resumption read the specification and current plan, then only
referenced or invalidated evidence and review entries.
