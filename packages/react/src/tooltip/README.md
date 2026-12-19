# Tooltip

A short text label for a control, shown on hover after a delay and at once on keyboard focus. Built on the Zag `tooltip` machine with `@floating-ui/dom` positioning.

## When to use
- **Use** for a brief hint on a control, such as the name and shortcut of an icon button.
- **Don't use** for interactive content or anything the user must read to finish a task: touch users never see a tooltip. Use Popover for interactive content and HoverCard for a link preview.

## API
`<Tooltip.Root>` > `<Tooltip.Trigger>`, `<Tooltip.Content>` > `<Tooltip.Arrow>`

| Part | Props | Notes |
|---|---|---|
| `Tooltip.Root` | `open?`, `defaultOpen?`, `onOpenChange?(open)`, `openDelay = 500`, `closeDelay = 100`, `placement = "top"`, `disabled = false` | Renders nothing. `placement` flips when there is no room |
| `Tooltip.Trigger` | Button props | A `<button type="button">`. An icon-only trigger still needs its own `aria-label`: the tooltip is its description, not its name |
| `Tooltip.Content` | div props | Portal + positioner + bubble, mounted while open or animating out. Text only |
| `Tooltip.Arrow` | div props | Optional, first child of Content |

## Anatomy
`[data-scope="tooltip"]` with `data-part` = `trigger`, `positioner` (`.parley-tooltip-positioner`), `content` (`.parley-tooltip[role="tooltip"][data-state][data-placement]`, `data-instant` when it replaces another open tooltip), `arrow` (`.parley-tooltip-arrow`), `arrow-tip`. The bubble scales from the trigger via `transform-origin: var(--transform-origin)`; it does not animate in when `data-instant` is set. The positioner is portaled to `document.body` and carries the nearest `ParleyProvider` theme as `data-parley-theme`, so a theme scope still applies.

## Keyboard
| Key | Action |
|---|---|
| Tab onto the trigger | Shows the tooltip at once (keyboard focus only, not a mouse click) |
| Escape | Hides it; focus stays on the trigger. Inside a Dialog, Drawer or Popover it closes only the tooltip; the next Escape closes the layer |
| Tab away | Hides it |

## Accessibility
- The content is `role="tooltip"`. While it is open the trigger has `aria-describedby` pointing at it; while it is closed the attribute is absent (Zag's choice, so a closed tooltip is not read).
- WCAG 1.4.13: dismissible with Escape without moving focus or the pointer; hoverable, since the pointer can move onto the bubble without it closing; persistent until hover or focus leaves or Escape is pressed.
- Only one tooltip is open at a time. Moving from one trigger to the next swaps the tooltip without a new delay.
- Pressing or clicking the trigger hides the tooltip; scrolling a parent of the trigger hides it too.
- Exit uses keyframes; `prefers-reduced-motion: reduce` removes the motion.

## Screen readers
- On focus: "<trigger name>, button, <tooltip text>". Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-tooltip-bg`, `--parley-tooltip-color`, `--parley-tooltip-radius`, `--parley-tooltip-padding`, `--parley-tooltip-max-width`

## Messages
None: the tooltip text is the consumer's content, and the machine has no built-in strings.

## Tests
- Hidden at start; hover shows it only after `openDelay`; `aria-describedby` only while open.
- Keyboard focus shows it at once; Escape hides it with focus kept on the trigger; Tab away hides it.
- Inside a Dialog and inside a Popover, Escape closes only the tooltip and a second Escape closes the layer (a window capture-phase listener while open, since Zag's tooltip Escape runs after the layer's).
- Moving the pointer from the trigger onto the content keeps it open past `closeDelay`; leaving the content hides it.
- Only one tooltip open at a time; `disabled` never shows it.
- Right-to-left: the portaled bubble has `direction: rtl` from the provider.
- Controlled and uncontrolled; pass-through with merged trigger handlers; parts outside the root throw; axe closed and open.
- E2E (`e2e/tooltip.spec.ts`): hover delay, focus, Escape, hoverable content and axe on the open state in Chromium, Firefox and WebKit.
