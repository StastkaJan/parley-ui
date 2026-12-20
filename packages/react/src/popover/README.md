# Popover

Non-modal floating content anchored to a trigger: a small form, filters, details. Built on the Zag `popover` machine with `@floating-ui/dom` positioning.

## When to use
- **Use** for interactive content related to one control that the user can leave at any time.
- **Don't use** for plain hints on hover (Tooltip), lists of actions (Menu), or blocking tasks (Dialog).

## API
`<Popover.Root>` > `<Popover.Trigger>`, `<Popover.Anchor>`, `<Popover.Content>` > `<Popover.Arrow>`, `<Popover.Title>`, `<Popover.Description>`, `<Popover.CloseButton>`

| Part | Props | Notes |
|---|---|---|
| `Popover.Root` | `open?`, `defaultOpen?`, `onOpenChange?(open)`, `modal = false`, `placement = "bottom"`, `gutter = 8`, `autoFocus = true`, `closeOnEscape = true`, `closeOnInteractOutside = true`, `messages?` | Renders nothing. `placement` flips when there is no room |
| `Popover.Trigger` | Button props | `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls` |
| `Popover.Anchor` | div props | Optional: position against this instead of the trigger |
| `Popover.Content` | div props | Portal + positioner + panel, mounted while open or animating out |
| `Popover.Arrow` | div props | Optional, first child of Content |
| `Popover.Title`, `Popover.Description` | h2 / p props | Name and description. Without a Title (or an `aria-label` on Content) the popover is named by its trigger |
| `Popover.CloseButton` | button props | Corner "×", named from `popover.close` |

## Anatomy
`[data-scope="popover"]` with `data-part` = `trigger`, `anchor`, `positioner` (`.parley-popover-positioner`), `content` (`.parley-popover[data-state][data-placement]`), `arrow`, `arrow-tip`, `title`, `description`, `close-trigger`. The content scales from the trigger via `transform-origin: var(--transform-origin)`. The positioner is portaled to `document.body` and carries the nearest `ParleyProvider` theme as `data-parley-theme`, so a theme scope still applies.

## Keyboard
| Key | Action |
|---|---|
| Enter / Space on the trigger | Toggle; on open focus moves into the content |
| Tab | Moves through the content; leaving it closes the popover |
| Escape | Close; focus returns to the trigger |

## Accessibility
- `role="dialog"` without `aria-modal`; the page stays reachable (not inert) unless `modal`.
- Always named: `aria-labelledby` points at the Title, or at the trigger when there is no Title and no `aria-label` on Content. `Popover.Title` registers itself before paint, so focus never enters while the name is still the trigger's.
- Shares the layer stack with Dialog and Menu: Escape closes the topmost layer only.
- Known limit: the content does not cap its own height, because `overflow` would clip the arrow. For tall content, put a scrolling element inside and give it `max-block-size: var(--available-height)` (set by the positioner).

## Screen readers
- On open: "<title>, dialog, <description>". Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-popover-width`, `--parley-popover-padding`, `--parley-popover-radius`, `--parley-popover-bg`

## Messages
| Key | en | Use |
|---|---|---|
| `popover.close` | `Close` | Name of `Popover.CloseButton` (fed to the machine's `translations`) |

## Tests
- Opens below the trigger with focus inside, name, description; Escape returns focus; Tab out closes; outside click closes; outside stays reachable.
- Inside a Dialog, Escape closes the popover first, then the dialog.
- On the first open, focus enters content already labelled by its Title.
- Without a Title it is named by the trigger (axe `aria-dialog-name` enabled for that test); an `aria-label` on Content wins.
- `modal` makes the outside inert; `closeOnEscape={false}` and `closeOnInteractOutside={false}` keep it open; `autoFocus={false}` leaves focus on the trigger; `gutter` changes the gap by its value; right-to-left content has `direction: rtl`.
- Controlled; pass-through; messages; parts outside the root throw; axe closed and open.
