# Menu

A list of actions opened from a button (the "⋯" on a chat message: Copy / Regenerate / Delete). Not for site navigation (use links) and not for picking a value (use Select/Combobox).

## API
`<Menu open? defaultOpen? onOpenChange?>`
- `<MenuTrigger>`: renders a `Button` (accepts Button props, usually `iconOnly` + `aria-label`).
- `<MenuContent side?="bottom|top" align?="start|end">`: the popup.
- `<MenuItem onSelect?(event) disabled? variant?="default|danger" icon?>`: an action. `event.preventDefault()` in `onSelect` keeps the menu open.
- `<MenuSeparator />`, `<MenuLabel>` (non-focusable heading for a group).

## Behaviour
- `MenuContent` is `popover="auto"`: top layer, light dismiss (outside click, Esc) from the browser. Sync `open` from the `toggle` event.
- Positioned with `useAnchorPosition` against the trigger.
- Focus management: `useRovingFocus` (vertical, loop) over enabled items; `useTypeahead` on item text.
- Opening: click/Enter/Space → first item focused; ↓ → first; ↑ → last.
- Closing: selecting an item, Esc, Tab, outside click → **focus returns to the trigger** (except on outside click to another focusable element).

## Anatomy
`[data-slot="trigger"][aria-haspopup="menu"][aria-expanded][aria-controls]` · `div.parley-menu[popover][role="menu"][data-side]` > `[data-slot="item"][role="menuitem"][data-highlighted][data-variant]`, `[data-slot="separator"][role="separator"]`, `[data-slot="label"]`

## Keyboard
| Key | Action |
|---|---|
| Enter / Space / ↓ on trigger | Open, focus first item |
| ↑ on trigger | Open, focus last item |
| ↓ / ↑ | Next / previous item (wraps, skips disabled) |
| Home / End | First / last item |
| letter keys | Typeahead to the matching item |
| Enter / Space on item | Select, close, focus trigger |
| Esc | Close, focus trigger |
| Tab | Close, move focus on |

## Accessibility
- `role="menu"` / `menuitem`; disabled items use `aria-disabled="true"` and stay discoverable but are skipped by arrows.
- The danger variant is not colour-only (icon + text).

## CSS variables
`--parley-menu-bg`, `--parley-menu-radius`, `--parley-menu-padding`, `--parley-menu-shadow`, `--parley-menu-min-width`, `--parley-menu-item-highlight`, `--parley-menu-item-danger`

## Messages
None (item text is children; the trigger's label is a prop).

## Tests
- The full keyboard table: open with Enter/↓/↑, arrows wrap, Home/End, disabled skipped, typeahead (incl. "č"), Enter selects and closes, focus returns to the trigger, Esc returns focus.
- `preventDefault` in `onSelect` keeps it open; `aria-expanded` syncs; axe while open.

## E2E
`e2e/menu.spec.ts`: real popover light dismiss and positioning.
