# Improvement — Document vocabulary and grammar styling

Status: Complete
Created: 2026-12-01

## Outcome and scope

Extend the existing learning block design with clearer card boundaries, typography and spacing. Disclosure and audio keep their established controls. The grammar layout uses the structure already supported by saved Markdown and handles saved prose. The generation prompt was outside this visual change.

## Acceptance and plan

- AC-1 — Verify the vocabulary layout and reveal behavior on wide and narrow blocks.
- AC-2 — Verify grammar formatting for saved prose and wrapped formulas.

## Results

- AC-1 — Vocabulary uses row-aligned cards on wide blocks and one column on narrow blocks. Translation and examples have separate visual emphasis after reveal. Verified with the 12-entry document variant in Chromium. [Wide view](evidence/document-vocabulary-grammar-polish/vocabulary-wide.png) · [375px view](evidence/document-vocabulary-grammar-polish/vocabulary-mobile.png)
- AC-2 — Grammar distinguishes formation, examples and corrections. Markdown paragraphs and a line-wrapped formula render without oversized blank gaps. Verified in the existing Grammar story. [375px view](evidence/document-vocabulary-grammar-polish/grammar-mobile.png)

The Storybook build, web typecheck, style contract and targeted ESLint passed. Both focused test suites passed, totaling 55 tests. No user-flow steps changed.

Vocabulary expansion follow-up. Document and review disclosures animate the details panel over 200 ms with the existing motion tokens. Closed details are inert and hidden from assistive technology. Reduced motion disables the animation. In the built Chromium story, Space toggled the document card and the example playback control followed the expanded state. Focused learning-block and document-group tests, the Storybook build and the style contract passed.

Repeated motion correction. The original easing and fade made movement hard to see, and the previous disclosure failed a Chromium transition-event check. The panel now animates a single grid track with decelerating motion, and the outer grid lets sibling cards grow independently. The repeated-disclosure Storybook check verifies a height transition on two consecutive cards, collapse, and reopening. The built story passed in a fresh Chromium session with both cards open and no console errors.

Editor verification supersedes the isolated disclosure-event check above. The real KnowledgeNoteForm fixture contains 100 terms plus surrounding document paragraphs. The previous implementation failed a frame-height assertion. Entry panels now measure their own content and animate height directly; unopened entries defer mounting details and example playback controls. Chromium sampled intermediate heights while opening adjacent entries and closing and reopening the first. Both ended expanded with a clean browser console.

Measured click-to-first-height-change in the 100-entry editor fixture with 166px and 499px panels. In a successful baseline run four toggles measured 25–31ms; a cold baseline run missed the assertion. The final Chromium run measured 9–13ms across four toggles. These are local samples. Offscreen document cards use content visibility with a remembered intrinsic size, the initial open mounts details in one render, and the animation starts on the current document timeline with a bounded distance-sensitive duration.

Shared disclosure follow-up. Vocabulary and exercise entries use the web shared `CollapsiblePanel`. Vocabulary details mount on first expansion, while exercise inputs keep their existing lifetime. LearningBlockView reuses validated inputs across renders and the editor node view reuses its positioned block list while the document is unchanged. The web agent instructions now require disclosure motion, reduced-motion handling and repeated-toggle verification in the consuming layout. The rebuilt Storybook editor scenarios exercised both question feedback and repeated short/tall vocabulary disclosures in Chromium. Web typecheck, style contract, focused lint and Storybook build passed.
