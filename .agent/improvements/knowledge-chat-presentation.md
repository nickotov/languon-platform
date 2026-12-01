# Improvement — Knowledge chat presentation and material review

Status: Complete
Created: 2026-12-01

## Outcome and scope

Existing-contract Knowledge web UX improvement. The six supplied screenshots show a redundant review footer, hard-to-scan bilingual entries, technical source records, oversized error notices and lesson controls that compete with the material. Approved design direction: use the result title and one next action as the hierarchy. [Interactive design](evidence/knowledge-chat-presentation/preview.html).

## Acceptance and plan

- AC-1 — In review, distinguish both languages, keep related examples together, and expose available placement, mention and copy actions at compact widths. Derive insertion state from document contents. Keep document save state separate.
- AC-2 — In chat, show meaningful source titles, excerpts and learner-facing recovery. Keep arbitrary generated text, useful partial output, clarification, stop, continue, and retry affordances. Deduplicate known application-authored success boilerplate only when a result card represents it.
- AC-3 — Distinguish active, partial, ready, inserted, mixed and actionable failure states. Keep task counts when they explain usable output. Preserve quote confirmation, target replacement and revisions where applicable.
- AC-4 — Verify long localized titles, accessible names, keyboard and touch interactions, focus return and narrow layout using the production components after direction approval.

## Results


The user approved the [interactive preview](evidence/knowledge-chat-presentation/preview.html). The implementation uses the existing lesson, editor, chat and shared UI components. Generation, credits and publication retain their existing contracts.

- AC-1 — Proposal review leads with the material. Context-sensitive actions share a single toolbar. A document-presence badge replaces publication instructions for inserted lesson parts. Standalone proposals with only an application receipt show “Applied.” French terms and Russian translations are paired in review; practice retains answer reveal. [375px inserted review](evidence/knowledge-chat-presentation/mobile-vocabulary-in-document.png) · [100-entry desktop review](evidence/knowledge-chat-presentation/desktop-vocabulary-review.png)
- AC-2 — Messages present source titles, excerpts and translations, including retained chunks from longer texts. The active tool can report progress once. Recognized completion receipts yield to the result card while ordinary tutor prose remains intact. Errors keep their specific recovery actions and partial content. [Source citation](evidence/knowledge-chat-presentation/source-message-mobile.png) · [Retry notice](evidence/knowledge-chat-presentation/error-mobile.png)
- AC-3 — Partial results expose their usable count, insertion, review and continuation. Completed bundles expose their material kinds. Recovery actions wrap on narrow cards. [Partial 93-entry result](evidence/knowledge-chat-presentation/partial-vocabulary-mobile.png)
- AC-4 — The composer now has named, localized tools with focus/hover tooltips and a clear send action. Russian Storybook states were checked at 375×780 and 1280×800. [Mobile composer](evidence/knowledge-chat-presentation/composer-mobile.png) · [Desktop composer](evidence/knowledge-chat-presentation/composer-desktop.png)

Independent code review identified lost partial plain-text citations and redundant cursor placement for inserted or non-insertable material. Both have focused regression coverage. Independent visual review caught a clipped continuation button; the compact lifecycle card now shows its full label. Production browser journeys use isolated deterministic providers, PostgreSQL and Redis. The static Storybook catalog built successfully.

Final verification: the web suite passed 1,707 Vitest tests and three Node tests. Post-suite focused checks cover the Send/Stop tooltip transition. Thirteen distinct browser journeys passed across focused runs, including mixed and targeted proposals, 93-to-100 vocabulary recovery, narrow Stop/retry, 100-entry publication/reload and workbook authoring through reader practice. All 38 guide mappings passed. ESLint, web typecheck and the web style contract passed. [Completed lesson on a phone](evidence/knowledge-chat-presentation/completed-multipart-mobile.png) · [Dark-theme citation](evidence/knowledge-chat-presentation/source-message-dark.png).

Follow-up on speaker contrast: the light tutor canvas uses the neutral page canvas token. Learner bubbles have a stronger theme-aware indigo fill, a fine border and a darker mention accent. The Russian workspace story renders a wrapped question beside a tutor reply at 400×680. [Rendered conversation](evidence/knowledge-chat-presentation/conversation-bubbles-mobile.png).
