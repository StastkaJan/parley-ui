# Menu

A menu button that opens a list of actions (WAI-ARIA APG menu button pattern), or a context menu opened at the pointer by right-click, long press or the keyboard context-menu key (`Menu.ContextTrigger`). Built on the Zag `menu` machine with `@floating-ui/dom` positioning.

## When to use
- **Use** for a short list of commands on one object: the "⋯" on a message (Copy / Edit / Delete), a toolbar "File" menu, view options with checkbox and radio items.
- **Don't use** for site navigation (use links in a `<nav>`; `role="menu"` there breaks screen-reader browse mode), for picking a form value (Select, Combobox, RadioGroup), or for rich interactive content (Popover).
- **Use `Menu.ContextTrigger`** for shortcuts on an object people already see: a canvas, a file tile, a table row. Every action must also be reachable some other way (a visible button or a `Menu.Trigger` menu), because a context menu is hidden.

## API
`<Menu.Root>` > `<Menu.Trigger>` or `<Menu.ContextTrigger>`, `<Menu.Content>` > `<Menu.Item>`, `<Menu.Separator>`, `<Menu.Group>` > `<Menu.GroupLabel>`, `<Menu.CheckboxItem>`, `<Menu.RadioGroup>` > `<Menu.RadioItem>`, and a nested `<Menu.Root>` > `<Menu.TriggerItem>`, `<Menu.Content>` for a submenu

| Part | Props | Notes |
|---|---|---|
| `Menu.Root` | `open?`, `defaultOpen?`, `onOpenChange?(open)`, `placement = "bottom-start"`, `loopFocus = false`, `closeOnSelect = true`, `onSelect?(value)` | Renders nothing. `placement` flips when there is no room. Inside `Menu.Content` it becomes a submenu |
| `Menu.Trigger` | Button props | `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` |
| `Menu.ContextTrigger` | div props | The area that opens the menu at the pointer. Not focusable by itself. No `aria-haspopup` or `aria-expanded`: it is an area, not a menu button. `placement` is relative to the pointer |
| `Menu.Content` | div props | Portal + positioner + `role="menu"`, mounted while open or animating out |
| `Menu.Item` | `value`, `disabled?`, `tone?: "neutral" \| "danger"` (`"neutral"`), `onSelect?()` + div props | `role="menuitem"`. `value` is unique inside its menu |
| `Menu.CheckboxItem` | `value`, `checked?`, `defaultChecked?`, `onCheckedChange?(checked)`, `disabled?` + div props | `role="menuitemcheckbox"` with `aria-checked` |
| `Menu.RadioGroup` | `value?`, `defaultValue?`, `onValueChange?(value)` + div props | `role="group"`; label it with `Menu.GroupLabel` |
| `Menu.RadioItem` | `value`, `disabled?` + div props | `role="menuitemradio"` with `aria-checked` |
| `Menu.Group`, `Menu.GroupLabel` | div props | `role="group"` named by its label. A group needs a label |
| `Menu.Separator` | div props | `role="separator"` |
| `Menu.TriggerItem` | div props | First child of a nested `Menu.Root`: the item that opens the submenu (`aria-haspopup="menu"`) |

Controlled and uncontrolled work for `open`, `checked` and the radio `value`. Every part accepts `className`, rest props and `ref`; handlers merge with the machine's. One `Menu.Root` has one trigger kind: `Menu.Trigger` or `Menu.ContextTrigger`, not both.

To let keyboard users open a `Menu.ContextTrigger`, make the area focusable (`tabIndex={0}`) with a role and a name (`role="group"` + `aria-labelledby`), or put focusable elements inside it. The menu is then named by the area. Checkbox and radio items never close the menu (Space, Enter or click), so several options can be set in one go; `closeOnSelect` applies to `Menu.Item` only.

## Anatomy
`[data-scope="menu"]` with `data-part` = `trigger`, `positioner` (`.parley-menu-positioner`), `content` (`.parley-menu[data-state][data-placement]`), `item` (`.parley-menu-item[data-highlighted][data-disabled][data-tone]`, option items add `data-type` and `data-state="checked|unchecked"`), `item-indicator`, `trigger-item`, `item-group`, `item-group-label`, `separator`, `context-trigger` (`.parley-menu-context-trigger[data-state]`; it blocks text selection and the iOS callout so a long press can open the menu). The content scales from the trigger via `transform-origin: var(--transform-origin)`. Each positioner (submenus too) is portaled to `document.body` and carries the nearest `ParleyProvider` theme as `data-parley-theme`, so a theme scope still applies.

## Keyboard
Focus stays on the menu; the highlighted item is announced through `aria-activedescendant`.

| Key | Action |
|---|---|
| Enter / Space / ArrowDown on the trigger | Open; highlight the first item |
| ArrowUp on the trigger | Open; highlight the last item |
| ArrowDown / ArrowUp | Next / previous item, skipping disabled ones; stops at the ends unless `loopFocus` |
| Home / End | First / last item |
| Letter keys | Typeahead: highlight the next item starting with the typed letters |
| Enter / Space | Choose the highlighted item; closes the menu (unless `closeOnSelect={false}`) and returns focus to the trigger. On a checkbox or radio item: toggle it, the menu stays open |
| ArrowRight (ArrowLeft in RTL) on a trigger item, or Enter | Open the submenu on its first item |
| ArrowLeft (ArrowRight in RTL) in a submenu | Close the submenu; focus returns to its parent menu |
| Escape | Close the menu; focus returns to the trigger. In a submenu, Escape closes the whole menu (APG deviation, see below) |
| Tab | Close the whole menu; focus returns to the trigger |
| Shift+F10 or the Menu key, with focus in a `Menu.ContextTrigger` area | Open at the focused element. The browser fires `contextmenu` (Windows and Linux; not Safari on macOS, where VoiceOver uses VO+Shift+M). Escape / Tab return focus to the element that had it |

## Accessibility
- `role="menu"` named by the trigger, items `menuitem`, `menuitemcheckbox`, `menuitemradio`; disabled items keep `aria-disabled="true"` so they stay discoverable.
- Non-modal: the page is not inert. A click outside closes the menu.
- Shares the layer stack with Dialog and Popover: inside a Dialog, Escape closes the menu first, then the dialog.
- The `danger` tone is colour plus the item's own text ("Delete"); never rely on colour alone.
- APG deviation, kept: Escape in a submenu closes the whole menu and returns focus to the trigger (Zag behaviour). APG closes only the submenu and returns focus to its trigger item; ArrowLeft (ArrowRight in RTL) does that here.
- Tab differs from Zag's default, which keeps Tab inside the menu: we close the menu (APG), and focus goes back to the trigger rather than to the next element.
- `Menu.ContextTrigger`: right-click on the area replaces the browser's own context menu there, so keep the area small and don't wrap text fields. Long press opens after 700 ms on touch and pen; moving the finger cancels it.
- Exit uses keyframes; `prefers-reduced-motion: reduce` removes the motion. In forced-colours mode the highlighted item uses `Highlight` / `HighlightText`.

## Screen readers
- Expected from the roles: the trigger as a collapsed menu button; on open the menu with its name, then the highlighted item; checkbox and radio items with their checked state. Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-menu-min-width`, `--parley-menu-padding`, `--parley-menu-radius`, `--parley-menu-bg`, `--parley-menu-shadow`, `--parley-menu-item-bg-highlighted` (background of a highlighted item; a 14 % tint of it marks a trigger whose submenu is open), `--parley-menu-item-color-danger` (text of a danger item), `--parley-menu-item-bg-danger` (the same two backgrounds for a danger item). The focus ring on a `Menu.ContextTrigger` area uses the global ring tokens.

## Messages
None: item text is children and the menu is named by its trigger. The machine has no built-in text.

## Tests
- Menu button role and name; `aria-expanded` / `aria-controls`; items and separator.
- The full keyboard table: Enter / Space / ArrowDown / ArrowUp open, arrows skip disabled and stop at the ends, `loopFocus` wraps, Home / End, typeahead, Enter / Space select and return focus, Escape, Tab.
- Submenu: ArrowRight / Enter open, ArrowLeft closes, RTL flips the arrows, selecting inside closes all, Tab closes all.
- Checkbox and radio items (controlled and uncontrolled); Space, Enter and clicks toggle them and keep the menu open under the default `closeOnSelect`; clicks, disabled items, outside click, `closeOnSelect={false}`.
- Controlled (also stays closed when the state is not updated); inside a Dialog, Escape closes the menu first; pass-through incl. a `ref` on Content that keeps the exit animation; parts outside the root throw; axe closed, open and with an open submenu.
- `Menu.ContextTrigger`: right-click opens a menu named by the area, just below the pointer, with focus inside; no `aria-haspopup` / `aria-expanded` on the area; arrows, Enter selects and returns focus; Shift+F10 opens (real key in Chromium); Escape and Tab return focus; submenu; long press on touch; outside click; controlled; pass-through; outside the root throws; axe closed and open.
- E2E (`e2e/menu.spec.ts`): keyboard, typeahead, submenu, outside click, Menu in a Dialog, axe open, in Chromium, Firefox and WebKit; `Menu.ContextTrigger` right-click in all three, Shift+F10 in Chromium only (Playwright does not make Firefox or WebKit fire `contextmenu` from the keyboard).
