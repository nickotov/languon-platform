# Correction — Remove decorative arrows from shared web tooltips

Status: Complete

Created: 2026-12-25

## Outcome and scope

The shared tooltip arrow was offset near the left viewport edge. Remove the decoration, its positioning logic and unused option from web tooltips. Preserve native manual popovers, fallback rendering and viewport-aware placement.

## Acceptance and plan

- AC-1 — Reproduce the Russian Dictionaries disclosure in Storybook. Confirm the label opens without an arrow and uses the native top layer in Chromium. Check focus, hover delay and Escape in the UI kit tests.

## Results

AC-1 passed. [Desktop capture](../../docs/web-ux-audit/sidebar/tooltip.png) shows the arrowless label. The new RussianDisclosureTooltip play check confirms the open native popover on supported desktop browsers. Eight captures passed at 1280 and 390 px, including the desktop-only trigger in the sidebar. UI kit, public contract and app shell tests passed 70 checks. Web typechecking, styling and scoped lint passed. Author review found no other callers of the removed option. No navigation steps or guide changes. Browser verification was limited to Chromium.
