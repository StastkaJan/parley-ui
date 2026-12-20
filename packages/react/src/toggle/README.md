# Toggle

A button that switches between on and off.

## When to use
- **Use** for an on/off option that applies right away and lives in a toolbar: bold, mute, show grid.
- **Don't use** for a setting in a form (use Switch or Checkbox), for one choice out of several (use ToggleGroup), or for an action (use Button).

## API
`<Toggle pressed? defaultPressed? onPressedChange? variant? size? …buttonProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `pressed` | `boolean` | | Controlled state. `undefined` means uncontrolled |
| `defaultPressed` | `boolean` | `false` | Starting state when uncontrolled |
| `onPressedChange` | `(pressed: boolean) => void` | | Called with the new state |
| `variant` | `"outline" \| "ghost"` | `"outline"` | Visual weight |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Height from `--parley-size-control-*` |

Rest props, `className` and `ref` go to the `<button>`. `onClick` runs before the state changes; calling `event.preventDefault()` in it keeps the state. Children are the label and any icon; an icon-only toggle needs `aria-label`. Keep the label the same in both states: the state is announced from `aria-pressed`.

## Anatomy
`button.parley-toggle[data-scope="toggle"][data-part="root"][data-state="on|off"][data-variant][data-size][aria-pressed]`

## Keyboard
| Key | Action |
|---|---|
| Space / Enter | Toggle (native) |

## Accessibility
- Native `<button type="button">` with `aria-pressed`; CSS styles the on state from `data-state`, set from the same value.
- Target height: `sm` 32px, `md` 40px, `lg` 48px; never below 24×24 (WCAG 2.5.8).
- `:focus-visible` ring from `--parley-ring-*`. In `forced-colors` the on state uses `Highlight`, because otherwise it is shown only by colour.

## Screen readers
- Announced as "<label>, toggle button, not pressed" / "pressed" (wording varies by screen reader). Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-toggle-bg`, `--parley-toggle-color`, `--parley-toggle-border`, `--parley-toggle-bg-pressed`, `--parley-toggle-color-pressed`, `--parley-toggle-border-pressed`, `--parley-toggle-height`, `--parley-toggle-padding-inline`, `--parley-toggle-radius`, `--parley-toggle-gap`. Hover and active shades are mixed from the background with `color-mix(in oklch, …)`.

## Messages
None. All text comes from the consumer.

## Tests
- Name, role and `aria-pressed`; Tab, Space and Enter flip the state and keep focus.
- Uncontrolled (`defaultPressed`) and controlled; disabled does not toggle; `preventDefault()` in `onClick` does not toggle.
- Pass-through of `className`, rest props, `onClick` and `ref`; axe off, on, disabled, every variant and size.
