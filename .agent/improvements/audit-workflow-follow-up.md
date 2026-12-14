# Improvement — Engineering audit workflow follow-up

Status: Complete

Created: 2026-12-12

## Outcome and scope

Address the workflow findings in the [December audit](../../docs/app.audit-2.md) on main. Verify with the existing record CLI journey, instruction validators and focused CI tooling suites. Roll back by restoring the changed instructions, CLI and CI steps together with their guide and test references.

## Acceptance and plan

- AC-1 — Permit a proportionate record-free path for local behavioral corrections and give reviewers a concrete simplicity question.
- AC-2 — Surface branch ownership and the outstanding feature 061 operator action through the record CLI. Preserve existing status and archive rules.
- AC-3 — Execute release and critical runner contract tests once in verification CI.
- AC-4 — Use existing workflow evaluation materials to define how the pilot will be judged. Assign dependency advisory triage to the release owner.

## Results

- AC-1 — The fast path now includes localized behavioral corrections with deterministic regression checks, subject to the existing scope exclusions. The readability check asks which responsibility becomes easier to change. The agent checks passed.
- AC-2 — The disposable CLI journey checked a completed matching branch, unrelated and detached branches, and an active operational action. The configured feature 061 action appeared in the real inventory. The archive baseline is unchanged. Record checks, six audit-tooling tests and user-flow guide validation passed.
- AC-3 — The release suite passed 113 tests with six pre-existing infrastructure-gated skips. The critical tooling rerun passed all 93 tests with loopback access. The root test script still executes both suites. CI wall-clock savings have not been measured.
- AC-4 — The evaluation guide defines the paired pilot and outcome measures. No comparative agent runs were performed. The security runbook assigns advisory triage to the release owner. GitHub advisory settings and the operator action remain external follow-up.

Verified on main at `79c15c8c` plus this local patch. Reviewed against the original audit and command selections. No changes were made to provider credentials, release access or runtime configuration.

On 2026-12-14, the [paired AC-4 decision pilot](../evals/workflow/runs/2026-12-14.md) supported keeping the revised small-fix rule. One local record was avoided in the plan. Both security responses required explicit authorization and specialist review. Actual delivery and repair costs remain open.
