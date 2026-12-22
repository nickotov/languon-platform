# Web architecture instructions

## Architecture

Use pages-first Feature-Sliced Design. Allowed dependency direction is:

```text
app -> pages -> widgets -> features -> entities -> shared
```

A layer imports only from lower layers. Keep Next.js `src/app` route and layout
files thin: they own framework routing, metadata, and provider composition, then
render page slices from `src/fsd/pages`. Keep FSD layers under `src/fsd` because
Next.js reserves a top-level `src/pages` directory for its legacy router.

Expose slices through a public entry point when a slice gains multiple modules.
Do not deep-import another slice's internals. Put reusable business behavior in
`features` or `entities`, not route files or generic UI components.

Use `$frontend-development` whenever creating or restructuring components,
hooks, state, API clients, shared UI, or imports between FSD slices. Its
component folders, supported styling, native-element, and state-communication rules
are the frontend implementation standard.

For visual work, use the accepted semantic color/font tokens, shared primitives
and colocated CSS Modules under ADR-0029. Geometry uses canonical size/space/radius
tokens and semantic aliases. Preserve low-specificity explicit class selectors.
Do not ship Tailwind utilities or prototype configuration. For Magic Patterns
implementation read `.agents/skills/magic-patterns-css-integration/SKILL.md` from
the repository root; translate its complete responsive/state utility bundles
into owned CSS. Preserve accepted design values instead of approximating them.
`design/DESIGN_SYSTEM.md` and artifacts under `design/` are optional for ordinary
UI work. When implementing a supplied design, use [design fidelity](../../.agents/skills/design-fidelity/SKILL.md) to inventory requirements and verify the rendered result.

## State and rendering

- Prefer Server Components and server-side data access when interactivity is not
  required.
- Use TanStack Query for client-cached server state, Zustand for genuinely shared
  client state, and React state for local UI state.
- Validate remote data at the boundary with schemas from `@languon/contracts`.
- Keep loading, empty, error, retry, and accessibility behavior explicit.
- Avoid hydration-dependent behavior for essential content.

For new or revised inline expand/collapse controls, use the shared `CollapsiblePanel` for the controlled region. Animate both directions, respect reduced motion, and connect the trigger with `aria-expanded` and `aria-controls`. Verify opening adjacent items, closing and reopening in the actual consuming layout. For large lists use realistic item counts and short and tall content.

## Storybook

When adding or changing visible UI or an interaction, add or update colocated
Storybook stories in the same change. This applies to shared primitives and
presentational components in entities, features, widgets, and pages. Show the
normal state and each distinct state introduced or affected by the change,
such as loading, empty, error/retry, disabled, read-only, or narrow layout.
Use deterministic fake data and local handlers. For a route or data-connected
component, exercise its affected UI in a story for the presentational component
or composition that owns that state. Record a concrete reason in the active
work record if the changed UI cannot be isolated, and verify it in the app.
Build the catalog and open the affected stories with `$browser-verification`.
Use the [reference gallery and capture guide](../../docs/web-ui-references.md)
for the first visual pass. Open the generated images and check unmatched paths.

When a composition story covers a private component, open the named state and
verify the component's visible content or interaction. Register its source path
under `<story path>#<named export>` in [story-compositions.json](scripts/story-compositions.json).
Recheck the rendered state when either side changes. Run `pnpm styles:check`
and remove the component's resolved story exception when prompted.

Use `pnpm styles:check` for the 250-line component and hook budget. Extract a cohesive responsibility when a file exceeds it. The existing size inventory caps each oversized file. Remove its entry once the file is within the standard limit.

The web scaffolders create a component, CSS Module and colocated story. For a
new slice they also create the public entry point. Use kebab-case names in
`entities`, `features`, `widgets` or `pages`. Extend the generated story with
the states users can reach. Run `pnpm styles:check` to verify slice imports,
named event handlers, theme tokens and story coverage. The baseline records exact
revisions of legacy UI and its imported CSS Modules. Editing either requires a
covering story and removal of the baseline entry. Never refresh a fingerprint to
silence the check. Register a private sibling's owning story only when a named
state exercises it.

## Commands

```sh
pnpm dev:web
pnpm web:slice <layer> <slice>
pnpm web:component <layer> <existing-slice> <component>
pnpm --filter @languon/web storybook
pnpm --filter @languon/web storybook:build
node apps/web/scripts/verify-catalog.mjs apps/web/storybook-static
pnpm --filter @languon/web test
pnpm --filter @languon/web typecheck
pnpm --filter @languon/web build
```

For visible changes, follow the [rendered evidence gate](../../.agent/DELIVERY.md#5-run-final-gates-and-approve-evidence) and use [browser verification](../../.agents/skills/browser-verification/SKILL.md) for execution.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
