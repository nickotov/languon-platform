# Screen Review Checklist

Run this after rendering. Record concrete failures, not generic approval.

## Blockers

- Can the primary task be completed?
- Can overlays, menus, and focused states be exited?
- Are primary actions reachable with the mobile keyboard open?
- Is essential content available at every supported viewport?
- Can destructive or irreversible actions occur accidentally?
- Do errors prevent silent data loss?

## Hierarchy and structure

- Is the purpose and primary action understandable within a few seconds?
- Does each section represent one coherent task or information group?
- Is required content visible and optional complexity appropriately disclosed?
- Are cards, overlays, tabs, steps, and routes used for the correct interaction
  model?
- Does the visual order match the task order?

## Components and forms

- Does every important field match its data type and expected length?
- Are label, control, help, and error semantically and visually connected?
- Are primary, secondary, and destructive actions distinguishable?
- Are validation errors visible, actionable, and stable?
- Are long text and translated labels handled without breaking layout?

## Rhythm and density

- Is edge padding free of doubled space or compensating first-child offsets?
- For a reported crowding issue, name the adjacent elements, their immediate
  layout parent, and the comparison screen or primitive. Check the gap within
  that group and the gap to the next group at narrow and desktop widths with
  representative text. A wrapper can absorb the outer grid gap while leaving
  its own heading, help, or controls flush together.
- Are repeated patterns spaced consistently?
- Is content width intentional?
- Is density appropriate for the task rather than merely compact?
- Are related items closer than unrelated sections?

## Responsive behavior

- Does layout switch before controls become cramped?
- Is task and information order preserved across breakpoints?
- Are safe areas, sticky regions, keyboard behavior, and scrolling correct?
- Does desktop space improve scanning without separating related controls?
- Are touch targets and desktop focus targets usable?

## Repeated navigation and lists

- Render several realistic titles with the same opening words in the narrowest
  supported layout. Can the user tell them apart with a pin, active state and
  row actions present? Check the actual screenshot even when automation passes.
- In the running app, scroll down and open a lower row. Wait for navigation and
  data refresh, then check selection, scroll and keyboard focus on return.
  Keep stable shortcuts in place when activity updates a separate recent list.
  For intentionally sorted feeds, verify the expected movement instead.

## States

For disclosure and similar simple state changes, verify brief purposeful opening
and closing motion using existing tokens, responsive controls throughout, and an
instant reduced-motion alternative. Hidden content must immediately leave the
keyboard/accessibility interaction order even while its exit remains visible.

- Loading
- Empty
- Error
- Validation
- Disabled
- Long content
- Overflow
- Destructive confirmation
- Slow or partial data
- Permission-restricted state

Verify only states relevant to the feature.

## Accessibility

- Correct landmarks and heading order
- Programmatic labels and descriptions
- Logical focus order
- Visible focus
- Accessible overlay names
- Focus trapping and restoration
- Escape and close behavior
- Non-color status and error indicators
- Sufficient contrast
- Reduced-motion behavior where animation is meaningful
