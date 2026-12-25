---
type: report
title: Web usability audit
date: 2026-12-22
source_paths:
    - apps/web/src
    - apps/web/scripts/verify-catalog.mjs
---

# Web usability audit

[Implementation and verification record](../.agent/improvements/web-learner-usability.md) · [Updated screenshots](web-ux-audit/after/)

**Original priority — fix the Credits screen first.** After a paid generation, one screen showed an exact balance, said the balance was unavailable and claimed there was no activity. The history sections have no activity data to support that claim. The smallest useful change is to remove the conflicting summary and describe history as unavailable.

The next priority is helping learners judge AI output before accepting it. Across three different tools the decision button is easy to find while the proposed change, partial failure or insertion destination is hard to see.

| After a paid run                                                      | Before updating a saved card                                                                                     | After choosing a position                                            |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| ![Credits unavailable above a live balance](web-ux-audit/credits.png) | ![Acceptance visible before proposed values](web-ux-audit/dictionary-generation-review--editable-review-390.png) | ![Editor with no placement instructions](web-ux-audit/placement.png) |

## Scope and confidence

Baseline `f63de590` on local development services. Findings are observations and recommendations. No product behavior changed. **Live** means exercised in the app. **Story** means a rendered fixture. The effect on learners is an assessment, with no user study or abandonment metrics.

- **Live** at 1440 × 900 and 390 × 844, plus a 320 × 740 settings check. Created a synthetic learner, verified signup, explored navigation, opened a blank note, created an English–Spanish dictionary and rated a card. Separately inspected a paid synthetic learner's generated proposal, placed it, saved and opened Practice. Both sessions signed out.
- **Story** at 1280 × 800 and 390 × 844. All 24 renders across 12 states passed catalog accessibility checks. An independent visual review of selected states also identified buried card changes, hidden failures and unclear exercise recovery. Automated checks missed these issues.
- **Limits**. Browser viewports simulate screen size. Real keyboards, assistive technology, dark mode and full translated layouts still need testing. Only Knowledge generation used a paid provider. The guarded runner created the response, so the browser review starts with a completed proposal. Dictionary generation, paused lessons and interrupted sentence checking used fixtures. No conclusion about provider reliability or ledger reconciliation follows from this sample.

## Recommended order

High means misleading information, a difficult decision or an obstacle to starting or completing a core task. Medium means extra effort on a working path. Small changes fit a single component or copy update. Medium changes coordinate states, focus or layout across components. Each item can ship independently.

### 1. Make account information trustworthy

**A1 · High · Small · Live.** Open [Credits after generation](web-ux-audit/credits.png). The summary says “Not available yet” while the panel reports 195.49 and an exact 195.491. Rounding is consistent. Both usage and transactions repeat an empty-state claim beside “Coming soon”. The [summary](../apps/web/src/fsd/pages/profile/ui/profile-page/ui/authenticated-profile/authenticated-profile.tsx#L157) always renders a placeholder. The [Credits tab](../apps/web/src/fsd/pages/profile/ui/profile-page/ui/billing-tabs/credits-tab/credits-tab.tsx#L14) combines a live balance with static descriptions.

Keep one balance, its precision and Refresh. Say “Usage and transaction history aren’t available yet” once. Verify positive, zero, loading and failed refresh states. Only show “no transactions” if a successful history query actually returns none. This fix needs no new endpoint. See the [profile guide](user-flows/magic-profile-page.md).

**A2 · High · Small · Live.** In the same capture the selected Credits tab is completely outside the visible strip. At 320 px even Billing is partly hidden. Use a compact two-row layout or reveal the selected tab on focus, click and direct navigation. Check all four tabs at 320 and 390 px with keyboard and touch. The visible selection must match the panel.

**A3 · Medium · Small · Live.** [Billing at 320 px](web-ux-audit/billing.png) repeats unavailable content. At 390 px Compare plans squeezes the adjacent copy into a narrow column. It opens a coming-soon message. Keep the planned capability clear before interaction, remove repeated descriptions and stack actions when room runs out. Preserve the existing placeholder contract.

### 2. Show what accepting AI output will do

**D1 · High · Medium · Story.** Regenerate a saved card on [phone](web-ux-audit/dictionary-generation-review--editable-review-390.png) or [desktop](web-ux-audit/dictionary-generation-review--editable-review-1280.png). Three notices and an optional instruction take the space above the first proposed value. “Accept and update card” remains prominent throughout. Lead with the current and proposed source, then changed fields. Keep warnings beside affected fields, shorten the saved-state assurance and put optional instructions under Regenerate. At both widths the first change should be readable on opening. Verify editing, discard, keyboard focus and reopening a retained proposal.

**D2 · High · Medium · Story.** In a partially failed batch, [phone](web-ux-audit/features-dictionary-batch-generation--partial-failure-390.png) and [desktop](web-ux-audit/features-dictionary-batch-generation--partial-failure-1280.png) lead with two selection counts. The [failed rows and retry controls](../apps/web/src/fsd/features/dictionary-batch-generation/ui/dictionary-batch-generation-panel/dictionary-batch-generation-panel.tsx#L321) follow the editable candidates. A learner could add the successful cards without noticing omissions. Show selected and failed counts together with a jump to failures. Give Discard less emphasis than Add. Verify that retry preserves edited successful rows and that selecting fewer rows updates only the selected count.

**K1 · High · Medium · Live.** From the [50-entry review](web-ux-audit/review.png), “Choose a position” opens the [ordinary document](web-ux-audit/placement.png). I had to place the caret, return to Tutor and find a different icon for Insert at cursor. [The handler](../apps/web/src/fsd/features/knowledge-notes/ui/content-proposals/lesson-proposal-review/lesson-proposal-review.tsx#L76) switches context without showing the next step. Keep Insert at end as the shortcut. During placement show a brief instruction, Insert here and Cancel. Restore focus on cancellation. Check placement between two paragraphs, no duplicate insertion and persistence after save and reload. [In document and Unsaved edits](web-ux-audit/inserted.png) can both be true. Explain that saving makes the change available for practice.

**K2 · High · Small · Live.** The accessibility tree presented repeated “Expand” controls for different words. The [disclosure label](../apps/web/src/fsd/entities/learning-blocks/ui/vocabulary-block/vocabulary-block.tsx#L92) overrides the visible term. Include the term in the accessible name and keep `aria-expanded`. Check first and last terms by name, use the keyboard to reveal a translation and confirm focus stays on that word.

**D3 · Medium · Small · Story.** [Document import](web-ux-audit/features-dictionary-document-generation--review-390.png) shows “Add 1 cards”. Use localized count forms and check zero, one and several selections. Align the meaning and appearance of exclude, remove and discard across both import panels before extracting shared code.

### 3. Put learning within reach

**H1 · High · Medium · Live.** [Signup](web-ux-audit/signup.png) has clear guidance. Immediately afterwards [Home](web-ux-audit/welcome.png) says “Welcome back” and both visible choices begin optional personalization. Learning is available through the menu. Give a new learner a direct path to the existing Workbook guide, then offer personalization as secondary. Keep the [interview’s time, privacy and credit disclosures](web-ux-audit/pages-portrait-introduction--introduction-390.png) before consent. Verify a new learner can reach learning without starting an interview and a returning learner keeps their shortcuts.

**P1 · Medium · Medium · Live.** On [a saved vocabulary lesson](web-ux-audit/practice.png), the first word begins around 730 px down. Progress management, reset, empty counters and metadata occupy most of the opening screen. Lead with the material and compact the progress controls. Keep privacy information available. Check a vocabulary-only note and a mixed exercise set. [The final entry](web-ux-audit/last-word.png) expanded successfully. Leave enough clearance for the floating Tutor control near row actions.

**P2 · Medium · Medium · Live.** [Flashcard setup](web-ux-audit/setup.png) offers example fields for a card without examples. The [documented fallback](user-flows/flashcard-training-web.md#L73) worked. Preview the actual front and back before Start. In [manual selection](web-ux-audit/manual.png) the first selectable card is below the fold while Start is disabled. Put the list directly after the selection control and explain what enables Start.

**P3 · Medium · Small · Live.** After one Known rating, [results](web-ux-audit/round.png) explain misses despite zero misses, say “1 entries” and “1 reviews across 1 rounds”, and place Finish below the first viewport. Show the next action near the outcome, condition the advice on misses and pluralize counts. Preserve the distinction between self-assessment and accuracy. Verify an all-known round and a mixed round.

**P4 · Investigate first · Small · Story only.** [Interrupted sentence check](web-ux-audit/features-sentence-training-practice-session--uncertain-request-390.png) asks for recovery while all submission actions are disabled. The [fixture](../apps/web/src/fsd/features/sentence-training/ui/sentence-practice-session/sentence-practice-session.stories.tsx#L44) sets only `uncertain`. The [session model](../apps/web/src/fsd/features/sentence-training/model/sentence-session.ts#L224) also sets an error and retry eligibility. Reproduce a lost response with a deterministic provider and render the resulting state. Escalate to high if no recovery path exists. Verify recovery cannot submit a second paid request.

### 4. Simplify creation and navigation

**C1 · Medium · Medium · Live.** The [blank editor](web-ux-audit/editor.png) presents a writing prompt, templates, block and library actions under several toolbars. The [empty dictionary](web-ux-audit/dictionary.png) repeats the first-card action beside empty filters and training controls. [Add card](web-ux-audit/add-card.png) repeats how to enable AI assistance. Give each empty surface one obvious first action. Defer tools that need content and keep manual entry available without AI. Verify the transition from zero to one item and back.

**N1 · Medium · Small · Live and story.** Search opens with the keyboard and Escape closes it. Compare [desktop](web-ux-audit/widgets-navigation-application-shell--resource-search-1280.png), [phone](web-ux-audit/widgets-navigation-application-shell--resource-search-390.png) and a [live long title](web-ux-audit/search.png). The full accessible name survives truncation. Visually, similar titles lose their distinguishing endings and phone results lose context. Allow two lines and retain a short type or language cue. Test two resources with identical prefixes, keyboard selection and focus restoration. In empty desktop sidebar groups, replace truncated empty text and zero-count links with one Create action.

## How to resume

Start with A1 and A2 in settings. Next handle D1, D2 and K1 as separate reviews. K2 is a small independent accessibility fix. Run the P4 investigation before changing retry behavior. Use the existing [partial lesson](web-ux-audit/features-lesson-generation-run--partial-vocabulary-390.png) as a reference for keeping counts, a stopping reason and continuation together. Distinguish paused from actively preparing.

For each change capture the same initial viewport before and after, then operate the primary action and one recovery path in the app. Check what is visible before scrolling, what the action changes, and where focus lands. Keep only screenshots that explain a decision. A new browser integration is unnecessary for these checks.

The original static catalog check used the following story IDs. Rebuild Storybook first if the UI changed.

```sh
pnpm --filter @languon/web exec node scripts/verify-catalog.mjs storybook-static --capture \
  features-knowledge-complete-mixed-proposal--completed-lesson-panel \
  features-lesson-generation-run--partial-vocabulary \
  features-dictionary-batch-generation--partial-failure \
  features-dictionary-document-generation--review \
  dictionary-generation-review--editable-review \
  features-flashcard-training-setup--manual-selection \
  features-sentence-training-practice-session--uncertain-request \
  learning-exercise-set--french-reading \
  widgets-navigation-application-shell--resource-search \
  pages-profile-settings--security \
  pages-profile-settings--billing \
  pages-portrait-introduction--introduction
```

Local prerequisite checks passed before the run, all 15 AI smoke tooling tests passed, and the final development doctor passed. One guarded `shopping-vocabulary` run for task `web-ux-audit` via `openrouter/openai/gpt-6-luna` persisted 50 English–Russian entries. The provider expense was USD 0.001901 and the learner charge was 1.901 credits. The USD 0.10 reservation was a ceiling. Synthetic records and billing evidence were retained. Reuse that saved lesson or a fixture for layout checks. No further paid call is needed to reproduce the presentation.
