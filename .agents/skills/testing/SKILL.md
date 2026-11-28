---
name: testing
description: Determine, implement, and execute the lowest-cost reliable automated test strategy for Languon changes. Use for test planning, regression reproduction, unit/integration/contract/E2E coverage, failure analysis, coverage gaps, or validation before correction, improvement, or feature handoff. Do not use to weaken legitimate tests or replace required real-browser, device, database, or security verification.
---

# Testing strategy

## Select evidence for each changed behavior

Use the active acceptance criteria, diff, callers and neighboring tests.
Identify what can regress and the cheapest layer that can observe it. Before
substantial implementation record selections, setup, estimates and reasons
in the existing record under [delivery](../../../.agent/DELIVERY.md). Distinguish
focused development checks, an early proof for a consequential unknown, and
the final gates. Explain consequential omissions.

- Use unit tests for pure rules, parsers, transformations and state transitions.
- Use contract or integration tests for HTTP boundaries, serialization, SDK
  composition, repositories, SQL/Redis, transactions and authorization. Use
  disposable real infrastructure where required. Validate fixtures at their
  real schemas. Substitute external transport for deterministic responses,
  failures or cost control while exercising the internal seam under test.
- Use mapped E2E tests for critical journeys crossing application boundaries.
  Use `$user-flow-e2e` when a guide or test mapping changes.
- For visible changes, use ADR-0016 real browser/device proof. Select affected
  states, widths, interaction and accessibility requirements. Follow
  `$browser-verification` for web/admin evidence reuse and the shared visual
  evidence gate. A typo can use one rendered-label observation. Report a
  missing render as a gap.

## Execute proportionally

For a defect, reproduce the failure with a regression when practical. Prefer
a failing test first for deterministic rules, and a contract/integration test
for a changed API. Run the smallest files/cases exercising the changed
invariant and its materially different consumers. Verify mapped commands and
argument forwarding before a costly run. For shared contracts, explain caller
equivalence or broaden for uncertain impact. Include affected core smoke and
mandatory incident scenarios under the
[critical workflow policy](../../../docs/operations/critical-workflows.md).
Name the exact selection when reporting it.

Apply shared delivery rules for setup cost, review timing and authorization
for broader gates. Keep required proof layers and legitimate assertions.
When a test fails, distinguish product, fixture, environment and assumption
errors. Repair the cause and rerun the focused reproducer. For slow checks
measure setup separately from the test body, diagnose contention/waits and
preserve product deadlines and cancellation assertions. For AI execution use
[AI smoke policy](../../../.agent/AI_SMOKE_POLICY.md): automated checks use
deterministic composition; doctor readiness and authorized live runs are
separate evidence.

## Decide which evidence remains valid

For each material check record its ID, exact command and selection, result,
limitations, relevant configuration/environment and tested revision. For
uncommitted changes identify the base plus the relevant patch or file hashes,
including untracked inputs. Exclude secrets, user data and environment dumps.

Before handoff or remediation, compare final code, dependencies, tests,
configuration and environment with the tested state. Record why evidence still
applies. Rerun affected cases where behavior or conditions changed or impact
is uncertain. Shared primitives and infrastructure can invalidate evidence for
unchanged consumers. A changed guide promise requires checking semantic
coverage; a prose-only edit ordinarily needs documentation checks.

For a fixture-only or bounded harness repair, combine previously passing cases
with clean reruns of exactly the affected cases when their identities, source,
configuration and union cover the entire selection. Preserve failed reports.
Skipped, unselected and retried cases cannot be counted as clean passes.
Production changes invalidate affected assertions even in a previously green run.

Record results, test changes, failure causes and gaps once in the delivery
record or feature `EVIDENCE.md`. Link evidence IDs from the ExecPlan. Reuse
valid proof for required review and rerun only for remaining risks or requests.
