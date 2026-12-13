---
feature: application-audit-remediation
title: Engineering delivery records and scaffolds
status: current
last_verified: 2026-11-28
surfaces:
    - cli
source_paths:
    - apps/web/scripts/scaffold.mjs
    - scripts/work-records.mjs
    - scripts/scaffold-backend.mjs
    - .agent/templates/CORRECTION.md
    - .agent/templates/IMPROVEMENT.md
e2e_command: engineering-scaffold-cli
e2e_tests:
    - apps/web/tests/scaffold.test.mjs
    - scripts/work-records.journeys.test.mjs
    - scripts/scaffold-backend.test.mjs
e2e_scenarios:
    - scaffold-web-slice-and-component
    - create-verify-and-close-record
    - discover-branch-and-operator-action
    - scaffold-backend-module
---

# Engineering delivery records and scaffolds

## What this verifies

A developer can create a correction or improvement record, find it while work is active, and close it after recording results for its acceptance criteria. The web and backend generators create the public entries, tests or stories needed for a new unit of code.

## Start the development environment

Use Node.js 24 and the project's pnpm from the repository root. Use a disposable checkout for the example. These commands read and write local project files without application services.

## CLI verification

1. Run `pnpm record:new -- improvement example-delivery "Example delivery"`. The output names the new file under `.agent/improvements`.
2. Run `pnpm records:active` and find the record by path. The list also shows active features and their recorded statuses. On a matching feature branch, it shows the owning record separately, even after completion. For active features, it shows any outstanding operator actions recorded in the execution plan.
3. Complete the acceptance and results sections. Include the acceptance ID next to the check and observed result. Set the status to Complete and run `pnpm records:check`. A valid record passes and drops out of the active list.

### Scaffold a backend module

1. In a disposable checkout run `pnpm backend:scaffold -- module catalog read-book`. Open `apps/backend/src/modules/catalog` and inspect its public types, composition entry, route contract and use-case test.
2. Run `pnpm backend:scaffold -- use-case catalog read-author` to add an operation to the same module. Adapt the example contract, inject an authenticated actor and store in composition, and wire the operation once its behavior is ready.
3. Repeat the module command. It must refuse the existing destination and preserve the first operation.

### Scaffold a web slice or component

1. Run `pnpm web:slice features lesson-list` in a disposable checkout. Open `apps/web/src/fsd/features/lesson-list/index.ts` and follow its public export to the component. Its folder includes the CSS Module and a Storybook story using the component.
2. Run `pnpm web:component features lesson-list lesson-row` to add a row with its own CSS Module and story. Edit the row to suit the interaction. A second run with the same name must leave that edit intact.
3. Run `pnpm styles:check` and exercise the component in the web Storybook. Choose a new kebab-case name if the directory already exists.

## E2E coverage

`scaffold-web-slice-and-component` invokes both CLI commands in a temporary workspace, verifies the public export, CSS and story imports, and checks that the original edited component survives a duplicate invocation.

`create-verify-and-close-record` creates a real improvement from the current template in a disposable repository. The CLI refuses a duplicate, lists the active work, rejects completion without evidence and accepts a completed record with a result for its acceptance ID.

`scaffold-backend-module` invokes the backend CLI in a disposable workspace, adds two operations and verifies that a duplicate preserves the original composition file.

`discover-branch-and-operator-action` verifies that the CLI reports a completed branch record and an open operator action, with no branch record on unrelated or detached branches.

## Expected failure and edge cases

A duplicate slug preserves the original file. An invalid status or missing completion evidence makes the check exit unsuccessfully and identify the record and field. An escalated record requires a link to its existing successor.

## Automated regression checks

Run `pnpm test:e2e:audit-tooling` for all three CLI journeys. Run `pnpm records:check` for record validation and the repository inventory. Run `pnpm user-flow:e2e -- check application-audit-remediation` to validate this mapping.

## Troubleshooting

Open the record named by a validation failure. Preserve past results when adding acceptance IDs and map each ID to evidence. Historical records which predate the current format retain their original evidence until edited.

## Cleanup

The automated journey removes its temporary directory. Retain genuine delivery records with their changes.
