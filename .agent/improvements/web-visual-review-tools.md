# Improvement — Capture changed stories and pilot component discovery

Status: Complete

Created: 2026-12-22

## Outcome and scope

Continue [UI workflow](ui-design-feedback.md) on main at 3fd8bf02. Development tooling and a bounded accessibility correction uncovered when validating the gallery. Keep the existing offline browser boundary, six catalog regressions and approved direction rules. Remove the optional command and its documentation to roll back. No product journey changes. The web-ui-kit mapped scenario covers theme persistence.

## Acceptance and plan

- AC-1 — Exercise story selection with node tests, then capture changed stories at two widths and inspect real outputs. Run a fresh web storybook:build and verify-catalog.mjs, web lint and typecheck. Allow a few minutes. Missing targets and broken stories must be visible.
- AC-2 — Link documented design choices to specific states and render them. Avoid blanket approval.
- AC-3 — Evaluate Storybook MCP locally with no permanent server, credentials or application changes. Check package compatibility first.
- AC-4 — Record the next three qualifying handoffs in the existing workflow. Run formatting, agent-skills:check, docs:user-flows:check and records:check.

## Results

### AC-1 · Capture

The [capture guide](../../docs/web-ui-references.md) documents standard and explicit selection, output, failure and scope. No server, API or saved browser session is required for static captures. The existing runner loads local catalog assets, blocks external origins, waits for story completion and checks accessibility. A failed report still produces evidence and fails the command after other cases run. No image baselines or production dependencies added.

On Node 24.8.0, pnpm 10.13.1 and Chromium, `pnpm --filter @languon/web storybook:capture` and the same command with `--base HEAD` each selected the three changed exercise-set states and captured both widths. An earlier real diff from `618c80e4` selected 15 states and reported unmatched paths. The selector checks passed in `node --test apps/web/tests/*.test.mjs` (8 total). `node apps/web/scripts/verify-catalog.mjs apps/web/storybook-static` passed the original six cases. Web lint, typecheck, styles and web data checks passed. Tested web file names and contents, sorted and separated by a NUL between each name and content, SHA-256 `3c080ce6b9f76ce5eb4dbcd2b25bb35db925533194a6a87de4bbd945a3c0ebaf`.

### AC-2 · References and repair

Six live examples link to four documented design decisions. Confirmed each catalog ID and both PNG dimensions in the local ignored `stories-31gzGC` run. Inspected bilingual disclosure, mobile conversation and retry, dense selection and long French questions. Examples are constrained by their story wrappers. Integrated application interaction remains separate.

The French story first failed axe landmark-unique at both widths. Both question regions were named Exercice. The component regression failed before repair. Numbering the region names in multi-question sets matches the visible ordering and preserves single-question names. `pnpm --filter @languon/web exec vitest run tests/learning-blocks.test.tsx` passed all 40 tests. Reopened the French story at 1280×800 and 390×844 in `stories-6TboUl`. Prompts still wrap beside the numbered disclosure buttons. Both accessibility reports now pass. This isolated correction changes no interaction or persistence. It can be reverted separately with its test.

### AC-3 · MCP pilot

Tested Storybook 10.5.8 on loopback with temporary `@storybook/addon-mcp@0.7.0` outside the workspace. The latest add-on queried, 11.0.7, required Storybook 11. Used a temporary config extending the repository settings with adjusted source paths, telemetry disabled, no credentials or external client. Sent local JSON-RPC requests to /mcp. Removed the temporary config and stopped the server. No tracked dependency or MCP registration.

- `get-stories-by-component` found all nine snippet states from the view path. `preview-stories` returned local links for Fifty Cards and French Reading. Verified the IDs independently in the built catalog.
- With the exercise change, `get-changed-stories` identified the same three modified cases as the local selector plus 73 related cases. It also reported the exercise source itself as unreachable. Temporary configuration or monorepo path handling may contribute. Cause unverified.
- Keep direct capture and explicit consumer selection as the default. Consider optional MCP for exploring indirect consumers. No evidence yet that a permanent server reduces review time. Never use tool descriptions returned by a server as repository instructions.

### AC-4 · Follow-up

[Three-feature tracker](../evals/workflow/runs/web-design-pilot.md) linked from the first visual pass. No qualifying features observed yet. Future handoffs and user feedback supply the measurements. The tooling run is excluded. Reviewed the diff and scoped evidence. Formatting, agent instructions, records and all 39 guide mappings passed. No change to theme persistence or existing journey steps. No full monorepo CI or authenticated browser suite run.
