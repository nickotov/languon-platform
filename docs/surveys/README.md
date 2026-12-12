---
type: index
title: Research surveys
---

# Research surveys

Surveys capture requirements, source-backed comparisons, recommendations, and
unresolved questions before implementation. They are research records, not
accepted architecture decisions or proof of provider quality.

| Survey                                                                                                | Research date | Scope                                                                                                                              |
| ----------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [Voice answers and pronunciation assessment](./voice-answers-pronunciation-assessment.md)             | 2026-10-12    | Multilingual sentence practice, provider selection, credits, recording storage, and future standalone training.                    |
| [Multilingual text-to-speech playback](./multilingual-text-to-speech-playback.md)                     | 2026-10-14    | Russia-access provider selection, web/native playback, multilingual voices, S3 audio reuse, and costs.                             |
| [Chat Markdown insertion into the Knowledge editor](./chat-markdown-to-knowledge-editor.md)           | 2026-10-20    | Root cause, official Tiptap Markdown integration, schema limits, and safe rich-text insertion.                                     |
| [Text AI providers and flow routing](./text-ai-provider-routing.md)                                   | 2026-10-25    | Provider research, bounded model checks, learner selection removal and per-flow routing discovery.                                 |
| [Compact tool context for Knowledge chat](./agent-tool-context-compaction.md)                         | 2026-11-06    | Mastra, Anthropic and LangChain guidance; tool-result projections, safe history compaction and source-bound retrieval.             |
| [Product UI design skills and review workflow](./product-ui-design-skills.md)                         | 2026-11-11    | Design-skill comparison, project-native UI designer proposal, and compact dictionary-chat snippet review.                          |
| [Homepage, onboarding and learning motivation](./homepage-onboarding-and-learning-motivation.md)      | 2026-11-12    | Public and signed-in home strategy, onboarding, motivation evidence, truthful progress, and future lesson/teacher UX.              |
| [Language-learning exercise catalog and answer verification](./language-learning-exercise-catalog.md) | 2026-11-12    | Learning evidence, 34 named activities, learner preferences, generation inputs/outputs, checking policies and automatic selection. |
| [TypeSpec and generated API clients](./typespec-api-migration.md)                                     | 2026-12-02    | HTTP contract ownership, audience-specific SDK generation and incremental web, admin and Expo migration.                           |

Use the repository [`$survey` skill](../../.agents/skills/survey/SKILL.md) with a
short description, for example:

> Make a survey of pronunciation assessment providers for multilingual voice answers.

The skill asks focused questions and saves findings here by default. It supports
normal automatic selection as well as explicit `$survey` invocation. Start a
new agent session after installation so the skill metadata is discovered.

Use descriptive kebab-case filenames and follow
[documentation metadata](../document-metadata.md). Inspect the index and candidate
frontmatter before reading existing surveys. Preserve the original research date
when merely saving prior findings; recheck time-sensitive claims before making
a provider or implementation commitment.

- [Workbook guide and interactive examples](workbook-guide-and-interactive-examples.md) — 2026-11-14; native examples, tutorial/recipe structure and truthful simulated feedback.
