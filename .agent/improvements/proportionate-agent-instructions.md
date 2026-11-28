# Improvement — Proportionate agent instructions

Status: Complete

Created: 2026-11-28

## Outcome and scope

Apply the instruction audit to the common delivery path, feature planning, guide discovery and specialist verification routes. This tooling improvement preserves root authorization, current product behavior, the four feature records, required risk checks, screenshot critique and independent review. Restore the scoped instruction and template edits together to roll back. Preserve the preceding user-journey improvement.

## Plan and acceptance

- Remove duplicate paperwork and scheduling, preserve link targets, make specialized costs conditional.
- Route discovery by actual source path or feature. Select affected workspaces and guide scenarios. Keep review, data, authorization and rendered-evidence obligations intact.
- Compare the same common document sets with the prior review's 6,222 / 10,919 words. Run independent read-only routing probes for a typo, a failed-save improvement, and a cross-app feature. These are instruction decisions, not product tests.
- Run focused Prettier, skill-creator validation for each changed package, pnpm agent-skills:check, docs:user-flows:check, node --test scripts/create-feature.test.mjs, link/anchor checks and git diff --check. Local tooling, estimated under two minutes plus independent evaluation. No application or database changes.

## Results and re-evaluation

Compared the same files as the working-tree audit at edf25e34, including its preceding UX instruction changes. Counts use `wc -w`.

| Instruction set                                                            | Before | After |
| -------------------------------------------------------------------------- | -----: | ----: |
| Root AGENTS, DELIVERY, PLANS, feature-development                          |  6,222 | 3,507 |
| Above plus web AGENTS, frontend-development, testing, browser-verification | 10,919 | 6,426 |
| Shared DELIVERY alone                                                      |  2,970 | 1,050 |
| PLANS plus ExecPlan template                                               |    929 |   226 |

The fast path and staged feature path now share one source for review timing and final evidence. Backlog state transitions load on the backlog trigger. The plan template owns its shape. Lightweight templates record each result once. App instructions and specialist skills select the affected record, guide, workspace and test cases. The previous guide discovery selector matched all 38 Markdown files. For the admin catalog example the new path lookup selected one guide, and `pnpm user-flow:e2e -- inspect admin-ai-catalog` resolved its dedicated Playwright mapping.

### Independent decision probes

Three fresh agents read separate temporary snapshots of the revised instructions. Each received only its scenario, without the evaluator rubric, prior results, product source or other cases. The conclusions below summarize their responses. No scenario executed the application.

- **Correction (case 01).** One locale value, one current-branch correction record, one rendered observation, author review. No guide rewrite or full regression. A missing render leaves completion open.
- **Existing-flow improvement.** The agent selected a single Save action, retained the discard warning and named tests for draft retention, accessible feedback, retry and saved-text readback. It required inspecting narrow screenshots and checking repaired states. It chose the existing product owner for the competing flows and one improvement record.
- **Cross-app feature (case 08).** The agent identified writer permissions, HTTP/MCP consumers and three pricing families. It chose early production SDK-to-disposable-DB proof with fake transport, boundary and recovery cases, baseline/final readiness, independent source and security review and final evidence approval. It separated migration setup cost from test time and narrowed a late fixture failure before selecting reruns.

These are one-run post-edit decision checks. No matched pre-edit agent runs, actual delivery-time measurements, token comparison or product quality study were performed. The root rule file and design references still account for meaningful reading on UI work.

### Technical verification and review

- `pnpm agent-skills:check` passed 10 tests and validated 27 packages. All 12 changed skill packages (including the preceding browser edit) passed `PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=/Users/nickkotov/.cache/uv/archive-v0/UBUKZgpw2b84wsBQ python3 /Users/nickkotov/.codex/skills/.system/skill-creator/scripts/quick_validate.py <skill-dir>`.
- `pnpm docs:user-flows:check` passed 16 tests and validated 37 guide mappings. `node --test scripts/create-feature.test.mjs` passed five tests. A separate disposable run of the real scaffolder with the revised repository templates created the four expected files and resolved their title, date and slug placeholders.
- Checked scoped Prettier, relative Markdown link targets and anchors, retained DELIVERY anchor references, stale routing instructions and final diff whitespace. Source review covered routing, approval boundaries, actual template output and retained UX/AI proof requirements. No product behavior or test mapping changed. Browser, database and full application suites do not exercise these instruction edits.
