# Progress

Shows how far a task has got, or that it is running when the amount is unknown. A styled native `<progress>`.

## When to use
- **Use** for a task with a known or unknown length that the user waits for: an upload, an export, a sync.
- **Don't use** for a measurement within a known range (disk usage, password strength); use Meter. For a short wait with no amount, Spinner is enough.

## API
`<Progress value? max? label? showValue? formatValue? …progressProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number \| null` | | `null` or `undefined` is indeterminate |
| `max` | `number` | `100` | |
| `label` | `ReactNode` | | Visible `<label for>`. Inside `Field.Root`, use `Field.Label` instead; `aria-label` also works |
| `showValue` | `boolean` | `false` | Shows the value after the label: a percent from `Intl.NumberFormat` in the provider locale (`0%`, `data-state="loading"` and an empty native bar when `max` is 0) |
| `formatValue` | `(value, max) => string` | | Replaces the shown text and sets `aria-valuetext`, e.g. "3 of 10 files" |

**Wrapper rule:** `className` and `style` go on the wrapper `div`; rest props (`aria-*`, `id`, …) and `ref` go on the `<progress>`. Inside `Field.Root` it takes the field's id and description; an own `aria-describedby` comes first and keeps the field's description.

## Anatomy
`div.parley-progress[data-scope="progress"][data-part="root"][data-state="loading|complete|indeterminate"]` > `label[data-part="label"]`, `span[data-part="value-text"]`, `progress[data-part="track"][data-state]`

## Keyboard
None. It is not focusable.

## Accessibility
- Native `role="progressbar"` with the value and max; indeterminate has no value.
- The fill has 3:1 contrast against the track (`--parley-color-primary` on `--parley-color-border`).
- The indeterminate bar slides only under `prefers-reduced-motion: no-preference`; otherwise it is a still, lighter fill.
- `forced-colors`: a `CanvasText` border with a `Highlight` fill.
- It is not a live region. Announce the end of a task separately (Toast, or text in a `role="status"` region).
- In development, a console warning flags a progress with no accessible name (no `label`, `Field.Label`, outside `<label>`, `aria-label`, `aria-labelledby` or `title`).

## Screen readers
- "<label>, progress bar, 30%" (or the `formatValue` text). Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-progress-height`, `--parley-progress-track-bg`, `--parley-progress-fill-bg`, `--parley-progress-radius`

## Messages
None. The label comes from the consumer; the percent comes from `Intl`.

## Tests
- Unit: role, name, value and max; indeterminate and complete states, and back to indeterminate; locale percent and clamping; `max={0}` shows 0 %, not NaN, with `data-state="loading"` and an empty native bar, also with a value; `formatValue` and `aria-valuetext`; Field label and description, own id still named; the dev warning without a name; reduced motion; pass-through; axe in every state.
