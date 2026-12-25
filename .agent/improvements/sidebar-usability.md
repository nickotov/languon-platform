# Improvement — Keep sidebar shortcuts stable and readable

Status: Complete

Created: 2026-12-25

## Outcome and scope

Existing-contract web improvement. Extend the approved ApplicationChrome, ResourceSection, Menu and rail patterns. Keep server recents, permissions and global search current. Compare nested and flat shortcuts with similar titles and Russian copy. No new persistence.

## Acceptance and plan

- AC-1 — Preserve the selected row position and scroll across successful opens. Test reorder, removal, pin, owner and filter boundaries plus the mapped sidebar Chromium journeys.
- AC-2 — Compare realistic desktop and mobile stories before integration. Keep creation, keyboard navigation, drawer and rail usable. Verify with a designer and the existing accessibility checks.
- AC-3 — Record lessons for future UI work. Revert the guidance change independently if it duplicates existing checks.

Budget 5–15 minutes for local Node 24, pnpm, disposable test services, web checks and screenshots. See [sidebar navigation](../../docs/user-flows/sidebar-navigation.md).

## Results

### AC-1 · Stable navigation

The shell remembers up to five IDs per section for the signed-in user. Query responses still determine membership, titles and pin status. Pinning, changing membership and a full reload can change positions. Search keeps its server ordering. The prior route cache could remove an open menu on return, so inactive shortcut queries expire and a route change retains the current list only for the same owner and section.

The sidebar Playwright suite on disposable PostgreSQL and Redis verified a scrolled fifth shortcut remained selected in place after a real open updated recents. It also checked pinning in a second browser context, account isolation, rail flyouts, keyboard focus, tablet and phone drawers. The toolbar case now creates a card before exercising Train. The Texts fixture has no speech route, so the test supplies disabled speech availability. No provider calls or changes to local users.

### AC-2 · Layout and review

[Russian desktop](../../docs/web-ux-audit/sidebar/desktop.png) · [Phone drawer](../../docs/web-ux-audit/sidebar/drawer.png) · [Dark desktop](../../docs/web-ux-audit/sidebar/dark.png)

Compared icon-led nesting and flatter labels. Chose the quieter chevrons with aligned child indentation and an explicit empty-state action after designer review. The 240 px desktop width leaves space for the editor and Tutor. Titles use two lines and a desktop tooltip. The matching synthetic titles in the original screenshot come from [smoke fixtures](../../scripts/ai-smoke/scenarios.mjs). No learner titles were changed.

Both independent findings were corrected and reviewed. Parent sections indicate nested routes without an active child. Shared lazy disclosure keeps the controlled region addressable and inert while closed. Ten Storybook renders passed across 1280 and 390 px, including light, dark, empty and search states. Physical devices and screen readers remain untested.

### Checks

Both mapped Playwright journeys passed. The scrolled test also verifies that the settled page heading clears the sidebar. Capture the viewport after finishing transitions, since a full-page screenshot mid-transition showed misleading overlap. The app-shell and library-navigation suites passed 44 tests. Web typechecking including tests, changed-file ESLint, styling, user-flow, agent skill and record validation passed. The scope was the affected journeys and tests. The full monorepo suite was not run.

### AC-3 · Agent workflow

A captured story initially showed a failed list despite an automated pass. Visual inspection caught the invalid fixture. A static image also cannot prove scroll stability. The [UI review checklist](../../.agents/skills/ui-composition/references/review-checklist.md#repeated-navigation-and-lists) now checks similar titles in realistic layouts and a lower-row open after the data refresh. Keep this guidance scoped to lists. Remove that section independently if it duplicates a later general check.

### Typography follow-up

Storybook now loads Inter Variable like the app. The earlier preview imported Manrope and could fall back to a system font. Section labels and the account name use medium weight. Resource titles use regular 13 px on desktop and retain 14 px in the drawer. Identical metadata is hidden for matching titles. The [resource tooltip](../../docs/web-ux-audit/sidebar/resource-tooltip.png) clears the row menu. The RussianResourceTooltip story asserts its left edge is beyond the sidebar at desktop width. Ten refreshed captures and 70 focused tests passed.
