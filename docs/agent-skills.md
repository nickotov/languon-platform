---
type: reference
title: Repository agent skills
---

# Repository agent skills

- [`local-test-setup`](../.agents/skills/local-test-setup/SKILL.md) inspects and
  prepares reviewed local profiles through existing admin controls.
- [Browser verification](../.agents/skills/browser-verification/SKILL.md) includes bounded observations for a registered critical flow.
- [Backend module changes](../.agents/skills/backend-module-change/SKILL.md), [web API clients](../.agents/skills/web-api-client/SKILL.md), [web copy](../.agents/skills/web-i18n-copy/SKILL.md), [shared packages](../.agents/skills/shared-package/SKILL.md) and [native mobile](../.agents/skills/mobile-development/SKILL.md) describe how to verify changes at each boundary.

Languon keeps project-specific Codex workflows under `.agents/skills`. They are
reviewed repository source, versioned with the behavior and architecture they
govern, and discovered when Codex starts in the project root.

## Authority and invocation

Lightweight and feature development share [one execution procedure](../.agent/DELIVERY.md).
Root `AGENTS.md` owns policy; specialist skills own affected-surface techniques.
The [workflow audit](./agentic-workflow-audit.md) explains the 2026-09-17 changes;
the [evaluation protocol](./agentic-workflow-evaluation.md) tests decision quality
and measures repair-inclusive efficiency separately from metadata validity.

Skills add focused execution guidance. They do not supersede the closest
applicable `AGENTS.md`, active correction, improvement, or feature state, accepted ADRs,
source and configuration, or the repository Definition of Done. When a skill
touches an established verification surface, it routes to the existing
Languon testing, browser, database, review, and user-flow skills.

Invoke a skill explicitly with its `$name` when you want to require it. Codex
may invoke other skills automatically when their frontmatter description
matches the task. The survey mode of `codebase-design` requires an explicit architecture-health survey request. `prototype` and
`web-dev-panel` are configured for explicit invocation only because they create
exploratory work or alter the reviewed local command-execution boundary rather
than providing routine delivery steps.

Start a new Codex session after adding or changing repository skills so their
descriptions and UI metadata are reloaded.

### Research surveys from a short brief

Use [`$survey`](../.agents/skills/survey/SKILL.md), or ask “Make a survey of…”
with a short description of what you are searching for. The skill supports
automatic selection, asks focused questions, checks current primary sources,
compares options against your constraints, and saves the findings under
[docs/surveys](./surveys/README.md) by default. Explicit chat-only requests or
alternate destinations override that default.

Survey findings distinguish requirements, verified facts, proposals, and open
questions. They do not start implementation, accept ADRs, or authorize vendor
outreach or paid experiments. This is an original Languon-owned skill; no
external upstream package is incorporated.

### Development cleanup and architecture diagrams

Use [`$development-cleanup`](../.agents/skills/development-cleanup/SKILL.md) to
audit and remove evidenced obsolete runtime paths and retired configuration.
For example: `$development-cleanup audit retired text models and their callers`.
The skill traces persisted and indirect consumers, records removal/retention
evidence and verifies any authorized disposable data cleanup against an exact target.

Use [`$architecture-diagrams`](../.agents/skills/architecture-diagrams/SKILL.md)
to create or update the [diagram atlas](diagrams/README.md) from code, accepted ADRs
and current docs. For example: `$architecture-diagrams update the AI job and
accounting flow after these changes`. Run `pnpm diagrams` to browse locally and
`pnpm diagrams:check` to check syntax and recorded source freshness. Review code
changes before stamping new hashes. Both are original Languon-owned skills and
remain subject to the repository delivery and data-authority rules.

### AI provider and model onboarding

Use [`$ai-provider-model-onboarding`](../.agents/skills/ai-provider-model-onboarding/SKILL.md)
to research an exact provider/model candidate, verify its current official price
rules and integrate it with compatible defaults for an authorized switch. It
checks real route identity, capabilities and processing constraints, asks focused
questions where material choices remain, and carries authorized implementation
through tests and review. Research-only requests stay read-only. Preparing a model
does not select it as the current default; price metadata does not prove live
availability or authorize paid checks.

See [development examples](./development.md#ai-provider-and-model-onboarding)
for research, implementation and switch prompts. The skill uses the existing
[price verification/actualization guide](./user-flows/model-price-actualization.md)
and composes the speech-specific skill below. It is an original Languon-owned
skill, with automatic discovery enabled.

### Speech provider and model configuration

Use [`$speech-model-configuration`](../.agents/skills/speech-model-configuration/SKILL.md)
for the speech-specific steps when adding or updating curated pronunciation
models, voices, supported-language mappings or versioned synthesis profiles.
The skill requires exact official API
evidence, preserves pending historical profiles and existing reusable audio, and
keeps provider operational cost separate from editable customer-credit tariffs.
It uses deterministic fixtures for local checks; it does not authorize paid probes
or production activation. This is an original Languon-owned skill.

### Design briefs for backend-first delivery

`$design-brief` is a Languon-owned, explicit-only skill for creating or updating
a Magic Patterns prompt from implemented behavior. It outputs a self-contained
prompt plus a source-grounded UI checklist, separates UX suggestions from product
requirements, and preserves IDs across correction updates. It is not an automatic
post-delivery phase and does not call Magic Patterns or implement the UI.
No external upstream skill is incorporated into this package.

Invoke it after backend work when design is needed, with the active record and
design-system reference. By default it saves a prompt/checklist under
[docs/design-prompt](./design-prompt/README.md), with links to feature or other
work records, implementation evidence, and relevant ADRs. Explicit response-only
requests or alternate paths override that default. Follow the
[prompt cookbook](./agentic-prompts.md) for generation, updates,
design review, and frontend handoff. Use the existing integration/fidelity skills
for the subsequent supplied-design implementation.

Run `pnpm agent-skills:check` after every skill change. The validator checks all
repository skill frontmatter, directory/name agreement, required Codex UI
metadata, default prompts, size bounds, and explicit-only invocation policy.

## Product UI design and isolated stories

[`$ui-composition`](../.agents/skills/ui-composition/SKILL.md) includes
[product UI guidance](../.agents/skills/ui-composition/references/product-ui-quality.md)
for realistic content density, disclosure and first-use/returning behavior. For a supplied design, use [design fidelity](../.agents/skills/design-fidelity/SKILL.md) to inventory the selected source and compare rendered states. For
substantive hierarchy or interaction work, use the read-only
[`ui-designer`](../.codex/agents/ui-designer.toml) role for a bounded brief and
rendered critique. Small corrections retain the ordinary fast path. The role uses its configured visual model and inspects screenshots provided by the implementation agent.

Add/update colocated stories for shared web primitives and useful presentational
leaves such as chat items, dictionary cards/text and editor custom blocks. Use
the real component with typed fake props and controlled callbacks. Keep whole
chat/account/network orchestration in app tests. Existing Storybook theme/viewport
controls provide visual coverage; stories do not replace app integration proof.

This is a modified Languon adaptation reviewed 2026-11-11 from Impeccable at
[`c1e0e5492fbb524f5df84d635ecfae7dc438ec45`](https://github.com/pbakaus/impeccable/tree/c1e0e5492fbb524f5df84d635ecfae7dc438ec45/.agents/skills/impeccable)
and Vercel Web Interface Guidelines at
[`434b7f91364665f2f733b310ec54809bf8f37937`](https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md).
Selected planning, Operate-mode, critique and interaction concepts were rewritten
for project authority, runtime tokens, proportional verification and the safe
browser wrapper. Retained licenses:
[Apache2.0](../.agents/skills/ui-composition/licenses/impeccable-APACHE-2.0.txt),
[Impeccable notice](../.agents/skills/ui-composition/licenses/impeccable-NOTICE.txt),
and [Vercel MIT](../.agents/skills/ui-composition/licenses/vercel-MIT.txt).
Upstream binaries, hooks, live overlays and automatic updates are not installed.
This is not an unmodified Impeccable installation or its complete critique workflow.
See the [research](./surveys/product-ui-design-skills.md) for selection and limits.

## Code search

Use [`$efficient-code-search`](../.agents/skills/efficient-code-search/SKILL.md)
for implementation exploration and review. The skill selects scoped text search
for literals/paths, available LSP tools for semantic relationships and the pinned
`pnpm search:ast` command for syntax. It includes fallback when ripgrep or semantic
tools are unavailable; no additional MCP server or global CLI is required.
Serena availability depends on the agent environment, not this repository's
configuration. Restart the agent session to discover this new skill.

AST pattern syntax and CLI behavior follow the official
[ast-grep quick start](https://ast-grep.github.io/guide/quick-start.html) and
[pattern syntax](https://ast-grep.github.io/guide/pattern-syntax.html).
The workflow aims to reduce irrelevant context; comparative token/time savings
have not been measured. The existing testing and review requirements still apply.

## Locally adapted engineering skills

The following skills are Languon-owned adaptations. They were written locally
rather than installed from an external package, so upstream changes never alter
the repository automatically.

| Local skill                      | Purpose                                                                                             | Original reference and Languon adaptation                                                                                                                                                                                                                                                                                                                     |
| -------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$diagnosing-bugs`               | Build a tight evidence-led loop for unclear, intermittent, cross-boundary, or performance failures. | [Original `diagnosing-bugs`](https://github.com/mattpocock/skills/tree/068b6e0c62393147daf03530149cdce209c93da8/skills/engineering/diagnosing-bugs). The local version permits bounded source/evidence inspection when faithful reproduction is unavailable, respects diagnosis-only scope, and routes verification through Languon skills and durable state. |
| `$writing-for-agents`            | Create concise, discoverable, non-duplicative agent instructions.                                   | [Original `writing-for-agents`](https://github.com/mattpocock/skills/tree/068b6e0c62393147daf03530149cdce209c93da8/skills/productivity/writing-for-agents). The local version makes Languon's authority hierarchy, skill metadata, validation, and workflow boundaries explicit.                                                                              |
| `$domain-modeling`               | Reconcile product language with domain behavior, contracts, guides, and code.                       | [Original `domain-modeling`](https://github.com/mattpocock/skills/tree/068b6e0c62393147daf03530149cdce209c93da8/skills/engineering/domain-modeling). The local version keeps glossary creation lazy, distinguishes stable cross-feature language from feature-local terms, and uses Languon's existing ADR policy.                                            |
| `$codebase-design`               | Evaluate module depth, seam placement, caller burden, locality, and testability.                    | [Original `codebase-design`](https://github.com/mattpocock/skills/tree/068b6e0c62393147daf03530149cdce209c93da8/skills/engineering/codebase-design). The local version retains established DDD, FSD, HTTP, React, package, port, and adapter terminology instead of imposing a competing vocabulary.                                                          |
| `$prototype`                     | Answer one product, state-model, interaction, visual, or feasibility question with disposable code. | [Original `prototype`](https://github.com/mattpocock/skills/tree/068b6e0c62393147daf03530149cdce209c93da8/skills/engineering/prototype). The local version uses temporary, dependency-free artifacts by default and never creates unmanaged branches or commits.                                                                                              |
| `$codebase-design` (survey mode) | Survey a bounded subsystem for evidence-backed deepening opportunities.                             | [Original `improve-codebase-architecture`](https://github.com/mattpocock/skills/tree/068b6e0c62393147daf03530149cdce209c93da8/skills/engineering/improve-codebase-architecture). The local version is report-only, uses accepted ADRs and existing terminology, defaults to Markdown, and avoids CDN or GUI side effects.                                     |
| `$lightweight-delivery`          | Deliver focused developer, tooling, or existing-contract UX improvements with proportional proof.   | Local Languon workflow; it preserves correction and feature boundaries, uses one durable improvement record, and requires explicit authorization before feature-sized expansion.                                                                                                                                                                              |

The original references came from
[`mattpocock/skills`](https://github.com/mattpocock/skills), reviewed at commit
`068b6e0c62393147daf03530149cdce209c93da8` on 2026-08-16. That repository is a
design reference only; Languon does not install, execute, or automatically
update it. Review upstream diffs and reapply useful changes deliberately to the
local skills.

## Upstream license notice

The referenced skills are published under the MIT License. The notice below is
retained for the adapted material:

```text
MIT License

Copyright (c) 2026 Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Magic Patterns web integration

Use `$magic-patterns-css-integration` when implementing a Magic Patterns design
in the web app. This repository-owned skill translates prototype utilities into
colocated CSS Modules and canonical app tokens under ADR-0029. The installed
Magic Patterns plugin remains untouched; standalone prototype generation may
still use its own Tailwind environment. App fidelity and delivery checks remain
owned by the existing UI composition, frontend and verification skills.
