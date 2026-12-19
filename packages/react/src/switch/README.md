# Switch

An on/off setting that applies at once.

## When to use
- **Use** for a setting that takes effect immediately, without a submit: "Voice input", "Dark mode".
- **Don't use** for a choice applied on submit (Checkbox), or for a button that toggles a state in a toolbar (Toggle).

## API
`<Switch label description? checked? defaultChecked? onCheckedChange? size? disabled? invalid? …inputProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | | Visible label; names the switch (`aria-labelledby`) |
| `description` | `ReactNode` | | Hint under the label, linked with `aria-describedby` |
| `checked` | `boolean` | | Controlled state |
| `defaultChecked` | `boolean` | `false` | Uncontrolled start state |
| `onCheckedChange` | `(checked: boolean) => void` | | Called after a click or Space |
| `size` | `"sm" \| "md"` | `"md"` | Track height from `--parley-size-icon-md` / `-lg` |
| `disabled` | `boolean` | `false` | |
| `invalid` | `boolean` | | Sets `aria-invalid`, `data-invalid` and the invalid style (danger track border). Defaults to the surrounding `Field.Root` |

**Wrapper rule:** `className` and `style` go on the wrapper `<label>`; rest props (`name`, `value`, `id`, `onChange`, `aria-*`, …) and `ref` go on the `<input>`. The input gets a generated `id` unless you pass one or a `Field` gives one. The switch is named by its own `label` (`aria-labelledby`); an `aria-label` you pass replaces it. Inside `Field.Root` it takes the field's id, `invalid`, `required` and `disabled` (an own `disabled` wins), and its `aria-describedby` lists your own ids, its `description`, then `Field.Description` and `Field.Error`, so a `Form` error is announced on it. With a `name`, the form submits `name=value` (default `on`) only while the switch is on. A form reset goes back to the state of the first render (what the browser restores): uncontrolled, the switch follows and `onCheckedChange` fires; controlled, `onCheckedChange` fires and the parent decides; if it keeps its value, the input is set back to match `checked`.

## Anatomy
`label.parley-switch[data-scope="switch"][data-part="root"][data-state="checked|unchecked"][data-size][data-disabled][data-invalid]` > `input[type="checkbox"][role="switch"][data-part="control"][data-state]` (track drawn by `::before`, thumb by `::after`), `span[data-part="label"]`, `span[data-part="description"]` (when given)

## Keyboard
| Key | Action |
|---|---|
| Tab | Moves to the switch |
| Space | Toggles (native checkbox) |

Enter does not toggle: it is a native checkbox, and Enter submits its form instead.

## Accessibility
- A native `<input type="checkbox" role="switch">` (web.dev "Building a switch component"): form participation, `disabled` and label clicks come from the platform.
- The whole row is the `<label>`, at least 24px tall; the control itself is at least 24px tall in both sizes.
- The thumb sits at the start when off and the end when on (`margin-inline-start`, so RTL mirrors it). It moves only under `prefers-reduced-motion: no-preference`.
- `forced-colors`: the state stays visible without colour from the thumb position; the track is outlined with `CanvasText`, filled with `Highlight` when on.

## Screen readers
- "<label>, switch, off" / "on", then the description. Some older screen readers that don't know `role="switch"` fall back to "checkbox, checked".
- Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-switch-width`, `--parley-switch-height`, `--parley-switch-track-bg`, `--parley-switch-track-bg-checked`, `--parley-switch-thumb-bg`, `--parley-switch-thumb-size`, `--parley-switch-gap`

## Messages
None. All text comes from the consumer.

## Tests
- Role switch, name and description; Tab then Space toggles; the label text toggles; row ≥ 24px in both sizes.
- The thumb moves to the end when on, through a logical offset (same in RTL).
- Controlled follows the prop; uncontrolled `defaultChecked`; `FormData` has the value only when on; disabled ignores clicks; `invalid` sets `aria-invalid` and `data-invalid`, wins over an invalid `Field`, and falls back to it; a form reset restores `defaultChecked` and the next click still reports; controlled, a reset reports the first value and the input follows `checked` when the parent keeps it.
- An own `aria-label` replaces `aria-labelledby`. Inside `Field.Root`: described by its description, `Field.Description` and `Field.Error`; required, disabled and invalid from the field; in a `Form`, a failed submit's error is its accessible description.
- Pass-through (wrapper rule); axe off, on, small, disabled, invalid and with a description.
