# Verification evidence

Base: ee1d3d22. Synthetic responses exercise model-facing behavior. The real incident replay used a read-only database connection and produced in-memory results only.

| Criterion     | Evidence |
| ------------- | -------- |
| AC-1 and AC-2 | E-1, E-2 |
| AC-3 and AC-4 | E-3, E-4 |

- E-1. Read-only replay loaded the historical run's frozen plan, source, seven recorded attempts and cumulative artifacts, including the 93-entry checkpoint. The actual admission projection allowed continuation. Deterministic authoring requested only rows 94–100, and the final vocabulary contained all 100. Deep equality verified all 93 stored entries. No provider dispatch, account charge, proposal write or change to the original note occurred.
- E-2. The vocabulary-translation-call and tutor-request-execution suites passed 86 tests covering the slot schema and normal tutor dispatch. The fixture and planner budget suites passed 23 tests. Additional unit and accounting evidence follows.
- E-3. The paused-card and prepared-preview web suites passed 61 checks. The Russian 390×844 card displayed the validated and remaining counts, both primary actions and preview. Buttons and labels fit the narrow panel. A desktop check used a 1280×577 viewport.
- E-4. The guarded `pnpm test:e2e:contextual-assistant -- --grep 'a paused vocabulary translation can insert 93 entries|an uninserted vocabulary proposal can be translated'` passed 5 composed HTTP checks and 2 Chromium journeys with a synthetic customer-funded account, deterministic provider, and disposable PostgreSQL/Redis at loopback ports 55595/56595. The test rejected the final group and exhausted three automatic attempts on row 94. After reload, it reviewed and inserted 93 accepted entries as a separate draft block, completed the revised 100-entry proposal while retaining all 93 stored translations, then explicitly saved and reloaded the separate list. Both source and revised proposals retained the original term order and IDs. The synthetic accounting readback showed exactly one accepted dispatch for each of rows 94–100, split into stages of five and two charged at 700 and 280 milli-credits. Each of the two stages with rejected results charged zero. The initial 93 entries were accounted for by exactly three accepted groups. The attached `workspace-partial-vocabulary-recovery.png` in Chromium output `assistant-vocab-recovery-final` showed the 93-entry count and enabled insertion in the 400-pixel-wide panel of the 1440 × 1000 desktop viewport. The run used immediate wallet admission. The browser test also checks the existing quote interaction if the route requires confirmation. Both disposable containers were removed after verification. Later recovery changes adjust acknowledged interrupted outcomes and changed-source confirmation. Those paths have focused coverage and do not change the Chromium fixture path with known validation failures and the same frozen source.

The Knowledge actions readiness check passed. Automatic approval review declined the external AI smoke preflight because of its potential to dispatch a paid request. Live provider quality is unverified.

## Completion checks

The translation recovery, translation adapter and tutor dispatch suites passed 89 tests after the final repair/fallback prompt change. Additional recovery and accounting-related regressions passed 45 tests. The contracts suite passed all 438 tests. OpenAPI generation and its snapshot test passed. The working editor, preview and insertion suites passed 62 tests serialized with a 30-second per-test allowance. All seven insertion-specific tests also passed with the default timeout. A preceding parallel run timed out in an adjacent custom-exercise editor test under machine load.

The Knowledge workspace guide is mapped to the new critical journey. Guide validation covered all 38 guides, critical workflow registration checked 37 entries, and all 16 backend architecture checks passed. Web styling and data-boundary checks passed.

The optimized production web build compiled, typechecked, rendered all 25 static pages and completed build tracing. Scoped lint and formatting passed. The local Knowledge worker readiness check passed again after implementation.
