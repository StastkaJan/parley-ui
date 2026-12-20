# Meter

A measurement within a known range, like disk usage or battery level. A styled native `<meter>` whose colour follows `low`, `high` and `optimum`.

## When to use
- **Use** for a value that sits on a fixed scale and may be good or bad: storage used, password strength, battery.
- **Don't use** for the progress of a task; use Progress. Don't use for a value the user sets; use Slider or NumberField.

## API
`<Meter label? value min? max? low? high? optimum? showValue? formatValue? …meterProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | | Visible `<label for>`. Inside `Field.Root`, use `Field.Label` instead; `aria-label` also works |
| `value` | `number` | | Required |
| `min`, `max` | `number` | `0`, `100` | |
| `low`, `high`, `optimum` | `number` | | Passed to `<meter>`. Without any of them the bar is neutral (`--parley-color-primary`) |
| `showValue` | `boolean` | `false` | Shows the value after the label: a percent of the range from `Intl.NumberFormat` in the provider locale |
| `formatValue` | `(value, min, max) => string` | | Replaces the shown text and sets `aria-valuetext`, e.g. "7 of 10 GB" |

**Wrapper rule:** `className` and `style` go on the wrapper `div`; rest props (`aria-*`, `id`, …) and `ref` go on the `<meter>`. Inside `Field.Root` it takes the field's id and description; an own `aria-describedby` comes first and keeps the field's description.

**Tone.** The HTML gauge regions decide the tone, computed in JS the way Chromium does (`meterTone`): the optimum region is `success`, the suboptimal region `warning`, the even-less-good region `danger`. If `optimum` lies between `low` and `high`, the middle is optimum and both ends are suboptimal. If `optimum` is below `low`, values up to `low` are optimum, up to `high` suboptimal, above `high` even less good; mirrored when `optimum` is above `high`.

## Anatomy
`div.parley-meter[data-scope="meter"][data-part="root"][data-tone="success|warning|danger"]` > `label[data-part="label"]`, `span[data-part="value-text"]`, `meter[data-part="track"][data-tone]`

## Keyboard
None. It is not focusable.

## Accessibility
- Native `role="meter"` with value, min and max, named by its label.
- Colour is not the only cue: show the value (`showValue`) or describe the state in nearby text when the tone matters.
- `forced-colors`: a `CanvasText` border with a `Highlight` fill.
- In development, a console warning flags a meter with no accessible name (no `label`, `Field.Label`, outside `<label>`, `aria-label`, `aria-labelledby` or `title`).

## Screen readers
- "<label>, meter, 30" (or the `formatValue` text). Support for `role="meter"` varies; older screen readers say "progress bar". Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-meter-height`, `--parley-meter-track-bg`, `--parley-meter-fill-bg`, `--parley-meter-fill-bg-success`, `--parley-meter-fill-bg-warning`, `--parley-meter-fill-bg-danger`, `--parley-meter-radius`

## Messages
None. The label comes from the consumer; the percent comes from `Intl`.

## Tests
- Unit: role, name, value, min and max; Field label and description, own description first, own id still named; the dev warning without a name; tone on the root and the meter; `meterTone` for every region and each boundary, clamping and an empty range; locale percent; `formatValue` and `aria-valuetext`; pass-through; axe for neutral and every tone.
