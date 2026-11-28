# Improvement — User journey quality in delivery

Status: Complete

Created: 2026-11-27

Verified: 2026-11-28

## Outcome and scope

Improve agent decisions during feature and improvement delivery. This is a workflow improvement on main at edf25e34. Application behavior, commands and user-flow mappings are outside the change. Rollback consists of reverting the scoped instruction changes together.

## Discovery

- Both development skills already route to shared delivery. The product-owner role covers edge cases, but the discovery step has no trigger for examining a learner's choices or translating recovery into acceptance tests. The development guide presents the role under brainstorming.
- Browser verification permits discretionary screenshots. Prior product UI design work records successful visual critiques of a populated screen. Ordinary layout and error changes need a clear trigger for that same inspect-and-repair loop.
- The backend readability refactoring record distinguishes structural problems from formatting. Existing standards cover cohesion in detail, but author preflight leaves the production path and failure boundary implicit.

## Acceptance and planned checks

- A changed journey produces checkable ordinary-user and recovery outcomes before coding. A typo or internal tool change bypasses business analysis.
- Material presentation changes require actual image inspection and verification of repairs. Existing valid artifacts are reusable.
- Handwritten changes receive scoped formatting and a concrete responsibility check.
- Check touched Markdown with Prettier, validate changed skill packaging and agent TOML, run the repository agent-skills check and git diff --check (local tools, estimated under two minutes). Exercise revised routing with a read-only decision probe (estimated one minute). Application tests and browser runs do not exercise these instructions.

## Verification and outcome

Root routing and both development skills lead to the shared journey procedure. The browser skill links its viewport step to the visual evidence gate. The existing product owner takes the business-analysis responsibility when a meaningful choice needs review.

- A fresh read-only agent received a synthetic phone note editor case and existing typo case 01. For the editor it selected “Edit → Save → see the saved note”, retained the discard warning, and specified draft retention, localized actionable feedback, retry, save-and-reload coverage and keyboard focus. It called for opening failed-save screenshots on a narrow phone and rechecking repairs. It traced the production Save handler through success and failure and identified late responses as a risk. For case 01 it chose a one-entry correction and one rendered observation. These decisions met the scoped expectations. The probe used a shared checkout and no baseline variant.
- `pnpm agent-skills:check` passed all 10 tests and validated 27 packages. The system skill-creator validator passed with `PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=/Users/nickkotov/.cache/uv/archive-v0/UBUKZgpw2b84wsBQ python3 /Users/nickkotov/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/browser-verification`. Python's TOML parser confirmed the role remains read-only.
- Scoped Prettier and `git diff --check` passed. Inspected both new link anchors and the feature and improvement skill routes. Existing product guides and scenario mappings still describe the same application behavior.
- Review focused on instruction selection and proportionality through the independent decision probe and author diff inspection. Production safety and separate code-review triggers do not apply to this instruction-only change.

The probe checks intended decisions. Effects on real learner success, implementation quality, delivery time and rework remain unmeasured.
