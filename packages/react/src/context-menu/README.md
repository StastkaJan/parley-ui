# ContextMenu

A menu of actions on an area, opened at the pointer by right-click, long press (touch) or the keyboard context-menu key. Built on the same Zag `menu` machine as Menu, positioned at the pointer.

## When to use
- **Use** for shortcuts on an object people already see: a canvas, a file tile, a table row. Every action must also be reachable some other way (a visible button or a Menu), because a context menu is hidden.
- **Don't use** as the only way to reach an action, for site navigation, or for a menu opened from a button (Menu).

## API
`<ContextMenu.Root>` > `<ContextMenu.Trigger>`, `<ContextMenu.Content>` > the Menu parts: `Item`, `Separator`, `Group`, `GroupLabel`, `CheckboxItem`, `RadioGroup`, `RadioItem`, and a nested `<ContextMenu.Root>` > `<ContextMenu.TriggerItem>`, `<ContextMenu.Content>` for a submenu

| Part | Props | Notes |
|---|---|---|
| `ContextMenu.Root` | Same as `Menu.Root` | It is `Menu.Root`; `placement` is relative to the pointer |
| `ContextMenu.Trigger` | div props | The area that opens the menu. Not focusable by itself |
| `ContextMenu.Content` and the item parts | Same as Menu's | Same components as `Menu.*`; see Menu's README |

To let keyboard users open it, make the area focusable (`tabIndex={0}`) with a role and a name (`role="group"` + `aria-labelledby`), or put focusable elements inside it.

## Anatomy
`[data-scope="menu"][data-part="context-trigger"]` (`.parley-context-menu-trigger[data-state]`), then Menu's anatomy for the content. The trigger area blocks text selection and the iOS callout so a long press can open the menu.

## Keyboard
| Key | Action |
|---|---|
| Shift+F10 or the Menu key, with focus in the area | Open at the focused element. The browser fires `contextmenu` (Windows and Linux; not Safari on macOS, where VoiceOver uses VO+Shift+M) |
| Inside the menu | Menu's keyboard table: arrows, Home / End, typeahead, Enter / Space, submenus |
| Escape / Tab | Close; focus returns to the element that had it before opening |

## Accessibility
- The menu is `role="menu"`, named by the trigger area (`aria-labelledby`), and non-modal.
- Right-click on the area replaces the browser's own context menu there, so keep the area small and don't wrap text fields.
- Long press opens after 700 ms on touch and pen; moving the finger cancels it.

## Screen readers
- Expected from the roles: on open the menu named by the area, then the highlighted item. Known AT issues: not tested with a screen reader yet.

## CSS variables
Menu's variables, plus the focus ring on the area from the global ring tokens.

## Messages
None: item text is children and the menu is named by the area.

## Tests
- Right-click opens a menu named by the area, just below the pointer, with focus inside; arrows, Enter selects and returns focus; Shift+F10 opens (real key in Chromium); Escape returns focus; submenu; long press on touch; outside click; controlled; pass-through and merged handlers; parts outside the root throw; axe closed and open.
- E2E (`e2e/menu.spec.ts`): right-click in Chromium, Firefox and WebKit; Shift+F10 in Chromium only (Playwright does not make Firefox or WebKit fire `contextmenu` from the keyboard); axe open.
