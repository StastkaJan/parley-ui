# ToggleGroup

A toolbar of toggles that share one Tab stop: at most one on, or several. Built on the Zag `toggle-group` machine.

## When to use
- **Use** for a few related on/off options in a toolbar: text alignment (one), text style (several), view mode.
- **Don't use** inside a form; use RadioGroup or CheckboxGroup, which submit a value. Don't use to switch panels; use Tabs. For one independent option use Toggle.

## API
`<ToggleGroup.Root aria-label | aria-labelledby multiple? value? defaultValue? onValueChange? orientation? loopFocus? disabled? variant? size?>` > `<ToggleGroup.Item value disabled?>`

| Part | Props | Notes |
|---|---|---|
| `ToggleGroup.Root` | `aria-label` or `aria-labelledby` (required), `multiple?: boolean` (`false`), `value?: string[]`, `defaultValue?: string[]` (`[]`), `onValueChange?(value: string[])`, `orientation?: "horizontal" \| "vertical"` (`"horizontal"`), `loopFocus?: boolean` (`true`), `disabled?: boolean`, `variant?: "outline" \| "ghost"` (`"outline"`), `size?: "sm" \| "md" \| "lg"` (`"md"`) | `div`. A group without a name is a type error. `value` is controlled; `undefined` means uncontrolled. In single mode a second press on the on item turns it off (`[]`) |
| `ToggleGroup.Item` | `value: string`, `disabled?: boolean` | `<button type="button">`. Children are the label; an icon-only item needs `aria-label` |

Every part accepts `className`, rest props and `ref`; consumer event handlers are merged with the machine's. An `id` on the Root or an Item is passed to the machine too, so focus and arrow keys keep working with it. Arrow keys follow the `dir` from `ParleyProvider`.

## Anatomy
`div.parley-toggle-group[data-scope="toggle-group"][data-part="root"][data-orientation][role="toolbar"][aria-orientation]` > `button[data-scope="toggle-group"][data-part="item"][data-state="on|off"][aria-pressed][data-variant][data-size]`

Items share the Toggle styles (`toggle.css`).

## Keyboard
| Key | Action |
|---|---|
| Tab / Shift+Tab | Enters the group on the first item (or the item focused last), and leaves it; the group is one Tab stop |
| ArrowRight / ArrowLeft | Next / previous item (horizontal; swapped in RTL). Wraps unless `loopFocus={false}`. Disabled items are skipped |
| ArrowDown / ArrowUp | Next / previous item (vertical) |
| Home / End | First / last item |
| Space / Enter | Turns the focused item on or off |

Arrow keys move focus only; they don't change the value.

## Accessibility
- Both modes: `role="toolbar"` (APG Toolbar pattern, arrow-key roving between items) with `aria-orientation`, and `<button>` items with `aria-pressed`. Zag gives single mode radio roles; our wrapper replaces them, without a vendor patch.
- Why not radios in single mode (Radix and React Aria use them): the radio pattern requires one option checked and arrow keys that select. Here nothing may be on, arrow keys only move focus, and pressing the on item turns it off. Toggle buttons in a toolbar say what actually happens. If you need real radio semantics, use RadioGroup.
- Roving `tabindex` from the machine. A disabled group is not a Tab stop.
- Target height: `sm` 32px, `md` 40px, `lg` 48px. `:focus-visible` ring on each item; in `forced-colors` the on state uses `Highlight`.

## Screen readers
- Expected from the roles, both modes: "<group name>, toolbar", then "<label>, toggle button, pressed/not pressed". Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-toggle-group-gap`, plus every Toggle variable (`--parley-toggle-*`) on the items.

## Messages
None. The group name and item labels come from the consumer.

## Tests
- Unit: `toolbar` role and name, `aria-orientation`, `aria-pressed` items and no `radio` / `radiogroup` / `aria-checked` in either mode; keyboard script (Tab in, arrows with wrap, Home/End, Space/Enter, Tab out, re-entry); RTL; vertical and `loopFocus={false}`; disabled item and group (a disabled group is skipped by Tab); consumer ids on root and items; multiple; controlled and uncontrolled; pass-through; parts outside the root throw; axe single, multiple, ghost, disabled, focused.
- e2e (`e2e/toggle-group.spec.ts`, Chromium, Firefox, WebKit): the keyboard script, RTL and axe on the built stories.
