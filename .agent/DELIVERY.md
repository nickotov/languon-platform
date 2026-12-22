# Shared delivery procedure

[Root instructions](../AGENTS.md) own classification, Git and authorization. This procedure owns the record choice, review triggers, evidence and completion criteria.

## Small-fix fast path

Use a record-free handoff only for a single-surface typo, copy correction, local configuration alignment or localized behavioral correction with a deterministic regression check. The expected result must be unambiguous, the patch independently reversible, and targeted checks sufficient. If the change alters commands, user steps, recovery, shared runtime behavior, persisted data, security, billing or infrastructure, use the applicable recorded workflow. Preserve an existing active record when one already governs the change.

1. Identify the affected source, visible outcome and smallest check that would catch this defect.
2. Implement and run that check. For a visible label, observe it in the running app or a rendered story of the real component. Record-free work still follows the rendered evidence gate below.
3. In the handoff, name the changed location, exact check, observed result and remaining risk. If required proof is missing, report the gap. If scope grows, use the root classifier before expanding.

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

- Select affected core smoke by invariant and execution path. Run the full regression gate for shared impact, release, scheduled coverage, or an explicit request.
- If integration setup is cold or repeated, validate one complete synthetic fixture through the real configuration and startup path. Assign one owner per expensive build or shared resource. Estimate database setup and test execution separately.
- If setup repeatedly fails, exceeds its estimate or stalls for roughly ten minutes, diagnose one reproducer. Rerun affected checks once repaired, keeping the required proof layers and deadlines. Stop only processes you started.

## 2. Implement and verify in coherent slices

Implement through the normal entrypoint. Apply `$testing` for focused feedback
and evidence reuse. Synchronize affected guides and tests. Resolve exact mapped
files, scenarios and reviewed commands before E2E. Keep material decisions and
the next action in the active record. Delegate bounded questions when useful.
Early broad smoke or specialist review needs a named consequential risk.

### First visual pass for substantive web UI

For a new screen or a material change to hierarchy, interaction or disclosure,
follow [design direction](DESIGN_HANDOFF.md#choose-the-ui-direction-before-implementation)
first. A familiar button or card alone does not establish an approved layout.
Use the designer brief to name the first decision, the intended next action,
what stays secondary, and the most likely way this design could fail.

1. For an existing surface, open the current state or closest approved
   counterpart. Pick a realistic task and a difficult case from the feature.
   For example, review 20 bilingual results with long titles inside the actual
   width of the tutor panel. Can the learner compare entries and tell which
   action changes the document?
2. Once direction is approved, create or extend the smallest useful Storybook
   story alongside the first real view, before wiring the full workflow.
   Include surrounding constraints that affect the decision, such as a toolbar,
   scroll region or footer. Use deterministic data. If isolation hides the
   problem, use the earliest runnable app state and record why.
3. Open screenshots of the ordinary and difficult states at representative
   wide and narrow widths. Read the screen before consulting implementation
   notes. Compare what draws attention and what appears actionable with the
   brief. Try the task and one consequential interruption or return. Fix
   material problems before repeating the pattern elsewhere.

Use the [final gate](#5-run-final-gates-and-approve-evidence) for integration
and critique. Reuse unchanged evidence. Small corrections keep the fast path.

Use the [web gallery and capture command](../docs/web-ui-references.md).
At qualifying handoff or feedback, update the [three-feature pilot](evals/workflow/runs/web-design-pilot.md)
while it is active.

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

- An authorized feature requires an independent review after author preflight. Give the reviewer stabilized source and coverage, then the final check results. Keep final approval open while any required gate is pending.
- Assign a separate tester for a substantial new harness, unresolved concurrency or infrastructure questions, or a complex cross-app journey needing specialist verification. Otherwise the reviewer assesses the existing evidence.
- Request security review when a change materially affects authentication, authorization, uploads, payments, external URLs, secrets, cryptography, personal data, SQL, HTML rendering, model tools or webhooks.
- Review a correction or improvement independently when risk, uncertainty, blast radius or the user's request warrants it.

Give reviewers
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

Every user-visible change requires proportional story/component coverage and real browser or device evidence under [ADR-0016](../docs/adr/0016-runtime-ui-kit-authority.md). Use [browser verification](../.agents/skills/browser-verification/SKILL.md) for web/admin evidence reuse and the safe wrapper. Record unavailable rendering as missing evidence.

For changed layout, hierarchy, dialogs or error presentation, **open actual
browser/device screenshots** of the affected states with realistic content.
Include a narrow viewport when wrapping or reachability can change. Inspect
action visibility, grouping, legibility, clipping and feedback placement.
Fix material issues and inspect a fresh image of the same state. Record the
artifact, viewport, state and finding. Reuse adequate screenshots from tests.
A typo can use a rendered-label observation.

For material hierarchy, interaction or disclosure, verify the integrated
surface in its real container. Give a fresh `ui-designer` the task, direction
and actual images, including the difficult case. Ask what the user sees and
would do next before sharing the author's assessment. Record the critique and
resolve blockers and major issues. Have the designer recheck affected images
after repairs. A missing critique or inaccessible image remains an evidence gap.
Link the final representative sanitized captures in the user handoff when
available. Keep private data and ephemeral screenshots out of Git.

Where review is required, have the reviewer assess final evidence and any
changed surface. Apply the Definition of Done below and root Git rules. Keep local
readiness, feature completion and production approval distinct. Record gaps
without expanding scope to repair unrelated release blockers.

## Definition of Done

For every change, verify the intended outcome through its normal entrypoint, run affected checks, synchronize applicable guides and mappings, and inspect the scoped diff for conflicts, secrets, debug/generated artifacts and unrelated edits. For guide changes affecting scenarios use `$user-flow-e2e`, run `pnpm docs:user-flows:check` and `pnpm user-flow:e2e -- check <slug>`, and execute the relevant mapped journeys. Report any required skipped, failed or unavailable verification as outstanding.

For a recorded correction or improvement, close one record with evidence, review decision, remaining risks and, for tooling, a rollback/removal path. Use the handoff for the small-fix exception above. For a feature, ensure the acceptance criteria, guides (or an explicit executable-journey exception), architecture and ADRs match the final patch. Record completed relevant unit/integration/contract/E2E, browser/device, DB, build and static gates. Resolve critical, high and material security findings. Resolve or justify other relevant medium findings before the independent final verdict. Set the records to their verified state. When recurring setup or rework cost was observed, capture one concrete prevention during handoff. Use the [evaluation protocol](../docs/agentic-workflow-evaluation.md) for a requested comparison.

## Delegation and sandbox

Choose specialists by responsibility and leave their configured model and effort intact. Keep straightforward work local. Use a generic worker with an available model only when the active spawn tool lists it. Low effort suits mechanical lookups, medium ordinary implementation, and high difficult architectural or diagnostic decisions. Reserve xhigh for consequential unresolved uncertainty. For an explicit generic-worker override, use `fork_turns="none"` when offered by the active tool and supply the objective, paths, constraints and expected evidence. Otherwise use inherited settings. Assign each writer a separate surface. The parent owns integration and decisions.

Run workspace checks under the current sandbox first when possible. Docker socket access for disposable PostgreSQL/Redis, binding a dev server, Playwright/agent-browser launch, and network downloads through `pnpm install` or `pnpm browser:install` can require escalation. If a necessary operation is denied by sandbox restrictions, request approval for the exact documented command with a short purpose through the tool's escalation mechanism. Keep the browser wrapper, reviewed hosts, session and command restrictions in force. An approval to launch a browser grants no permission to bypass those controls. If approval is unavailable, record the missing evidence and continue independent checks.

Read-only reviewers, including the UI designer, inspect source and evidence supplied by the implementation agent. The implementation agent captures requested rendered states with the authorized tool and provides the local images, viewport, content and state. The UI designer opens the supplied images and reports missing observations to the parent.

## Pre-release compatibility and development data

Until the first application release is explicitly declared, implement one current contract. Update all affected applications, packages, tests and current docs together. Remove obsolete decoders, dual writers, aliases and bypasses whose only purpose was an unreleased app version. Preserve current capabilities, SDK/provider protocols, authorization, idempotency and accounting through their canonical replacements. Preserve historical evidence. After release apply the accepted migration contracts for released consumers.

Existing authorization covers clearing affected local development user content when necessary to replace obsolete formats. Use `$development-cleanup` and `$db-verification` to verify the target and dependencies, retire related queued work, and preserve accounting invariants and unrelated configuration. Shared or production data requires separate authorization.

## Backlog synchronization

For a change tied to an indexed backlog task, apply the
[backlog procedure](BACKLOG.md) to discovery and final disposition.

## Durable state ownership

Recorded corrections and improvements keep one record. Features keep scope, acceptance IDs
and design inventory in `FEATURE.md`, execution state in `EXEC_PLAN.md`, check
results and coverage in `EVIDENCE.md`, and findings and verdict in `REVIEW.md`.
Link by ID. On resumption read the specification and current plan, then only
referenced or invalidated evidence and review entries.
