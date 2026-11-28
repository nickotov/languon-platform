---
name: frontend-development
description: Build and refactor Languon Next.js web or Vite/Refine admin frontend code using app-specific FSD boundaries, component folders, supported styling, hooks/lib/model/api separation, shared UI, and state/event patterns. Use for changes under apps/web or apps/admin that modify components, isolated component stories, hooks, frontend state, API clients, shared UI, page composition, or slice imports. Do not use for backend-only, native mobile-only, or style-only review tasks.
---

# Frontend development

## Establish ownership

Start at the changed interaction or data consumer. Follow the owning
[web](../../../apps/web/AGENTS.md) or [admin](../../../apps/admin/AGENTS.md)
instructions for routing, layers, styling and verification. Use the slice's
public entry point across boundaries and relative imports within the slice.
Expose an `index.ts` when a slice has several modules. Keep references within
the owning app and import across FSD layers only in the permitted direction.

For visual work, inspect the runtime kit, stories and comparable screens.
Apply `$ui-composition` for hierarchy and `$design-fidelity` for a supplied design. For
Magic Patterns web sources, use `$magic-patterns-css-integration`. Root design
handoff rules govern approval, external writes and untrusted design input.

## Place code by responsibility

Create only the segments needed for this change:

- `ui/component-name/component-name.tsx` owns rendering, accessibility and
  event wiring. Keep private parts with their component, using its own `ui/`
  subfolder for a complex group. Promote a reusable part to a public boundary
  when it gains an independent consumer.
- `hooks/use-*.ts` owns cohesive stateful interactions. Expose the state and
  actions a consumer needs while keeping implementation details private.
- `lib/` owns pure helpers and non-React adapters. `api/` owns remote calls,
  queries and response mapping. Use schema-derived remote contract types and
  put local component or slice types in `types.ts`.
- `model/` owns a store, state machine, provider contract or selectors.
  Prefer local React state and direct props for local interactions, context
  for cohesive subtree actions, Zustand for shared client state, and TanStack
  Query for cached server state. For decoupled notifications use a typed bus
  in `shared/lib/events` with an event-to-payload map, typed `emit` and
  `subscribe`, and hook cleanup through the returned unsubscribe function.
  Keep request/response flows and state ownership explicit.

## Keep components readable

Apply the [readability standards](../../../docs/code-readability.md). Check
responsibilities as the component grows. For each touched component or hook
over 250 formatted lines, extract cohesive parts or record why keeping them
together is clearer. Preserve logical spacing between derivations, hooks,
handlers and the return. Splitting by line count or moving the same orchestration
into one large hook does little to help the reader.

- Define named event handlers outside JSX. Bind row-specific behavior in the
  row or its hook. Keep arrow callbacks, `.bind` and handler factories out of
  event props. Use narrow, typed inputs for extracted sections.
- Name compound conditions that express domain or lifecycle decisions. Use
  boolean render conditions, plain branches for competing states, and early
  returns in typed helpers for complex optional props. Build conditional menu
  or field arrays with explicit branches. Keep simple binary expressions local.
- For a performance claim, trace the interaction, state owner, subscriptions
  and repeated work. Compare render counts or timings for the same data and
  interaction. Memoize when identity matters to a consumer or subscription,
  or when a computation is expensive. Preserve hook dependencies.
- For an explicitly requested app-wide audit, enumerate component, hook and
  style files in stable order. Include affected stories/routes/providers and
  record inspected paths and dispositions in the active record.

## Compose and style the view

Start with semantic controls. Web primitives use native form elements,
`<dialog>` for modal dialogs, popovers for suitable non-modal interactions,
and `<details>` for ordinary disclosure. Extend native behavior when the task
needs additional focus, dismissal, keyboard or accessible-name handling.
Admin uses established Ant Design controls and app-local theme mappings.

Place web primitives in `src/fsd/shared/ui/<component-name>/`, and shared
admin controls in `src/shared/ui`. Use small APIs built on composition and
native attributes. Shared UI stays independent of business state. For changed
web primitives and presentational leaves, follow the web Storybook rules.
Use the real view, typed fake props, controlled callbacks and realistic data.
Keep admin catalog setup separately scoped.

Web components own colocated CSS Modules. Use ADR-0029 tokens for colors, fonts
and geometry. Give styled JSX elements explicit classes, reserve descendant
tag selectors for externally generated markup, and use low or zero specificity
for context. Keep static styles in CSS and runtime geometry inline when needed.
Separate rule blocks with a blank line, including inside media queries. Share
styles through an explicit common module at the nearest owning boundary.
Check that class names and theme variables resolve in the affected theme.

## Verify the affected boundary

Run lint in the affected workspace (`pnpm --filter @languon/web lint` or
`pnpm --filter @languon/admin lint`), its typecheck, and relevant behavior
tests. For web styling or component structure also run `pnpm styles:check`.
Add coverage where a changed behavior lacks a reliable assertion. Use the
owning app's story and real-browser gates for visible changes, including the
affected feedback, focus, responsive and recovery states.
