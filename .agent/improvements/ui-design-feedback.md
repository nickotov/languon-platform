# Improvement — Review real UI before feature handoff

Status: Complete

Created: 2026-12-22

## Outcome and scope

Change the agent workflow for substantive web UI. No product behavior, dependency, command, permission, or user journey changes. Reverting the instruction and template edits restores the prior process.

## Acceptance and plan

- AC-1 — Identify why existing safeguards missed user-visible issues. Trace actual repairs, skill routing, role prompts, templates and verification.
- AC-2 — Prompt agents to test the composition before wiring, inspect it in context, repair and show evidence. Preserve existing approval authority, supplied designs and small edits.
- AC-3 — Run bounded read-only workflow cases, formatting, agent instruction and record checks (minutes, no app setup). Watch for needless approvals and duplicate browser work.

## Results

### AC-1 · Diagnosis

[Exercise authoring](exercise-authoring-panel.md) records overlapping French passages in the Russian editor and ambiguous discard behavior. [Knowledge chat](knowledge-chat-presentation.md) records six supplied screenshots showing competing controls, redundant actions and hard-to-scan bilingual entries. These are concrete repair examples. The records cannot establish which steps an earlier agent skipped or how often this happens.

The composition references already cover hierarchy, density, disclosure and realistic data. The [external brief](../../.agents/skills/design-brief/SKILL.md) runs only on explicit request. An ordinary agent-built feature instead starts from templates that emphasized supplied designs. Screenshot inspection appeared at the final gate, with no explicit first visual milestone. The [catalog check](../../apps/web/scripts/verify-catalog.mjs) exercises six named regressions and accessibility reports. It cannot judge the new screen's reading order or whether secondary actions dominate.

### AC-2 · Changes and next experiment

The [delivery procedure](../DELIVERY.md#first-visual-pass-for-substantive-web-ui), design handoff, composition skill and four feature templates now surface the task, an early constrained story and an integrated check. The [designer](../../.codex/agents/ui-designer.toml) explains what appears actionable from images before hearing the author's verdict. Approval remains under ADR-0054. A typo retains the existing exception. The process uses existing tests, the restricted browser wrapper and local sanitized images.

Keep the current browser path. If discovery becomes expensive, trial [Storybook MCP](https://github.com/storybookjs/storybook/blob/v10.5.10/docs/ai/mcp/overview.mdx) locally for finding components and opening the right stories. Compare time to first useful render and reuse of existing components. Keep the same screenshot review and browser permissions. No MCP installed.

On the next three substantial web features, record the first issue caught before integration, the remaining changes requested after handoff and any extra review time in existing records. Count a requested correction separately from a new product preference. Use the results to decide whether to automate capture of named states. Large screenshot archives and permanent visual baselines have no demonstrated benefit here yet.

### AC-3 · Verification

[Read-only probes and actual screenshot critique](../evals/workflow/runs/2026-12-22.md) exercised the new prompts. Author reviewed trigger scope, links, approval boundaries and the diff. No user steps or app code changed. No runtime suite was needed. Instruction validation and scoped formatting passed, including TOML parsing, `pnpm agent-skills:check`, `pnpm records:check` and `uv run --python 3.13 --offline --with pyyaml python /Users/nickkotov/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/ui-composition`. Default Python 3.15 lacked PyYAML. The cached 3.13 environment worked without installing project dependencies.
