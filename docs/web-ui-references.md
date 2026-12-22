---
type: reference
title: Web UI references and screenshot review
source_paths:
    - apps/web/scripts/verify-catalog.mjs
    - apps/web/scripts/story-selection.mjs
    - apps/web/scripts/story-compositions.json
    - .agent/DESIGN_HANDOFF.md
---

# Web UI references and screenshot review

Pick the nearest **user decision**, open its real story and compare it with
the proposed surface. The links below use the local catalog started by
`pnpm --filter @languon/web storybook`. Each approval covers the named design
choice. Current stories can evolve. A new task or different hierarchy still
needs [design direction](../.agent/DESIGN_HANDOFF.md).

## Reference gallery

| Decision                         | Open a live example                                                                                                                                                                                                              | What to reuse and where approval came from                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Review many proposed changes     | [50 dictionary entries](http://localhost:6006/?path=/story/dictionary-chat-snippet--fifty-cards) · [Returning to a compact result](http://localhost:6006/?path=/story/dictionary-chat-snippet--compact)                          | [Approved snippet disclosure](../.agent/improvements/product-ui-design-quality.md). Keep selection independent from expansion. Show the selected count and consequences near the action. Check the last row as well as the first.                                                                                                                                                                                           |
| Compare bilingual entries        | [Vocabulary with one example open](http://localhost:6006/?path=/story/learning-reusable-blocks--vocabulary-review)                                                                                                               | [Approved Knowledge preview](../.agent/improvements/knowledge-chat-presentation.md). Show the pair together, group the supporting example beneath it and let the learner compare adjacent entries. [Desktop capture](../.agent/improvements/evidence/knowledge-chat-presentation/desktop-vocabulary-review.png) · [Phone capture](../.agent/improvements/evidence/knowledge-chat-presentation/vocabulary-review-mobile.png) |
| Work through long questions      | [French reading](http://localhost:6006/?path=/story/learning-exercise-set--french-reading)                                                                                                                                       | [Approved exercise redesign](../.agent/improvements/knowledge-exercise-presentation.md). Keep the prompt in place, use one set heading and group feedback with its question. Expand adjacent questions before judging fit.                                                                                                                                                                                                  |
| Ask the tutor or recover a reply | [Conversation](http://localhost:6006/?path=/story/widgets-contextual-assistant-generated-block-references--vocabulary-conversation) · [Retry](http://localhost:6006/?path=/story/widgets-contextual-assistant-errors--retryable) | [Accepted chat surface](../.agent/improvements/assistant-chat-surface.md) and [later approved hierarchy](../.agent/improvements/knowledge-chat-presentation.md). Separate speaker, context and composer. Keep recovery beside the failure. [Phone capture](../.agent/improvements/evidence/knowledge-chat-presentation/conversation-retry-mobile.png)                                                                       |

Historical images show the recorded version. Before promoting a new example,
link an explicit design decision and describe its limits. Use the live kit for
current tokens, controls and interaction.

## Capture the first visual pass

Run from the root with web dependencies and Playwright Chromium available.
The first command builds the catalog and selects local changes since HEAD,
including staged and untracked source. Choose the second instead to include
commits since a known base. Supply exact IDs to focus on specific states.

```sh
pnpm --filter @languon/web storybook:capture
pnpm --filter @languon/web storybook:capture --base main
pnpm --filter @languon/web storybook:capture dictionary-chat-snippet--compact dictionary-chat-snippet--fifty-cards
```

For an already current build, reuse it with
`pnpm --filter @languon/web exec node scripts/verify-catalog.mjs storybook-static --capture learning-exercise-set--french-reading`.
Rebuild after source changes. The existing CI invocation without `--capture`
still runs its six regression stories.

Selection uses web `src/` paths, story exports, direct components, colocated
views, registered private compositions and their directly imported relative
CSS Modules. Inspect unmatched paths. Explicitly select consumers for shared
tokens, other transitive dependencies, removed states and changes outside
`src/`. A clean diff, missing story or failed report exits nonzero. Inspect
failures even when PNGs were written.

Open the printed PNG files under ignored `apps/web/test-results/stories-*`.
Each image shows the visible viewport at 1280×800 or 390×844 after the story
runs. A story may constrain its own width or set its own language. Inspect
the actual rendered state. Use [browser verification](../.agents/skills/browser-verification/SKILL.md)
for scrolling, keyboard, themes, overlays and the integrated journey. Share
only sanitized evidence. Follow the [delivery gate](../.agent/DELIVERY.md#5-run-final-gates-and-approve-evidence)
for independent critique and repair.
