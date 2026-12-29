# RadioGroup

Pick exactly one of a few visible options.

## When to use
- **Use** for 2–6 mutually exclusive options the user should see side by side ("Response style: Short / Balanced / Detailed").
- **Don't use** for more options (NativeSelect, Select or Combobox), for independent choices (CheckboxGroup), or for a single on/off (Checkbox, Switch).

## API
`<RadioGroup.Root legend description? error? value? defaultValue? onValueChange? name? orientation? disabled? required? invalid? …fieldsetProps>{<RadioGroup.Item value label description? disabled? …inputProps />…}</RadioGroup.Root>`

**`RadioGroup.Root`**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `legend` | `ReactNode` | | Rendered as the `<legend>`; names the group |
| `description` | `ReactNode` | | Hint for the whole group, under the legend |
| `error` | `ReactNode` | | Error text for the whole group, under the description. Rendered only while the group is invalid. Inside `Form` it replaces the validation message |
| `value` | `string \| null` | | Controlled; `null` means nothing selected |
| `defaultValue` | `string \| null` | `null` | Uncontrolled start value; `null` starts with nothing selected |
| `onValueChange` | `(value: string \| null) => void` | | Called with the newly selected value, or `null` when a form reset clears the selection |
| `name` | `string` | generated (`useId`) | Shared by every radio; the form submits `name=value` |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Layout only; arrow keys work both ways |
| `disabled` | `boolean` | `false` | Native `fieldset disabled` |
| `required` | `boolean` | `false` | Native `required` on every radio: the form won't submit with nothing selected |
| `invalid` | `boolean` | | `aria-invalid` on the radiogroup, the invalid style (`data-invalid`) and `error`. Inside `Form` a failed submit sets it until an option is chosen; an explicit value wins |

Rest props, `className` and `ref` go on the `<fieldset>`. A form reset goes back to the value of the first render (what the browser restores) and fires `onValueChange`, with `null` if nothing was selected: uncontrolled, the group follows; controlled, the parent decides, and if it keeps its value the radios are set back to match `value`.

**Description and error:** the fieldset's `aria-describedby` lists your own ids, then `description`, then `error`, without duplicates. Radios are not described by them, so they are read once, when focus enters the group. A `Field.Root` around the group is ignored: a Field is for one control.

**Inside `Form`:** the group registers with `Form` by its `name` (the generated one too). When a `required` group is submitted with nothing picked, `Form` marks it invalid and shows the validation message as its error ("Response style is required", named by the legend), unless you pass your own `error`. `ErrorSummary` lists one entry for the group, linked to its first enabled radio. Picking an option clears it.

**`RadioGroup.Item`**

| Prop | Type | Notes |
|---|---|---|
| `value` | `string` | The value this option selects |
| `label` | `ReactNode` | Visible label; names the radio |
| `description` | `ReactNode` | Hint under the label, linked with `aria-describedby` |
| `disabled` | `boolean` | Disables this option only |

**Wrapper rule:** the Item's `className` and `style` go on its `<label>`; rest props (`aria-*`, `id`, `onChange`, …) and `ref` go on the `<input type="radio">`. Each radio is named by its own `label` (`aria-labelledby`); an `aria-label` you pass replaces it. The radio gets a generated `id` unless you pass one, so `ErrorSummary` can link to it.

## Anatomy
`fieldset.parley-radio-group[data-scope="radio-group"][data-part="root"][role="radiogroup"][data-orientation][data-disabled][data-invalid][aria-invalid]` > `legend[data-part="legend"]`, `p[data-part="group-description"]`, `p[data-part="group-error"]`, `div[data-part="items"]` > `label.parley-radio[data-part="item"][data-state="checked|unchecked"][data-disabled][data-invalid]` > `input[type="radio"][data-part="control"][data-state]`, `span[data-part="label"]`, `span[data-part="description"]`

## Keyboard
Native radios; we don't re-implement any of it.

| Key | Action |
|---|---|
| Tab / Shift+Tab | Into the group at the checked radio (the first one when none is checked), and out. The group is one Tab stop. |
| ↓ / → | Next enabled option: moves focus and selects it |
| ↑ / ← | Previous enabled option: moves focus and selects it |
| Space | Selects the focused radio (when none is checked yet) |

Browser differences (probed with Playwright, 2026-12-18): Chromium and Firefox wrap from the last option to the first and, in RTL, map ← / → to the visual direction (← = next). WebKit stops at the ends and keeps ← = previous in RTL. The e2e spec asserts only what all three share. Safari on macOS reaches radios with Tab only when "Press Tab to highlight each item" is on (a system setting); Playwright WebKit reaches them.

## Accessibility
- A `<fieldset role="radiogroup">` named by its `<legend>` (also through `aria-labelledby`, so the name survives the role override in every browser); each radio is a native `<input type="radio">` inside a `<label>`, so the whole row (and the description) selects it. Rows are at least 24px tall.
- Errors follow the GOV.UK radios pattern: the error text is linked to the fieldset with `aria-describedby`, so it is read when focus enters the group. `aria-invalid` goes on the radiogroup, where ARIA allows it (not on `radio` or `group`); that is why the fieldset has `role="radiogroup"` (jsx-a11y's `no-noninteractive-element-to-interactive-role` is configured to allow it on `fieldset`). The invalid style also shows on `:user-invalid` (after interaction).
- `forced-colors`: the ring and dot use `CanvasText`, the checked radio `Highlight`.

## Screen readers
- Entering: "Response style, radio group", the description and the error, then "Balanced, radio button, checked, 2 of 3" and the description.
- Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-radio-group-item-size`, `--parley-radio-group-item-border`, `--parley-radio-group-item-dot-color`, `--parley-radio-group-item-gap`, `--parley-radio-group-gap`

## Messages
None. All text comes from the consumer.

## Tests
- Unit: group named by the legend, shared generated `name`; Tab enters at the checked radio (or the first), ↓ / ↑ move and select, Tab and Shift+Tab leave and return; Space selects; controlled and uncontrolled; controlled `value={null}` clears the selection; label and description click; disabled option and group; `required` fails `checkValidity()`; `FormData`; form reset restores `defaultValue` and reports it (`null` included); controlled reset reports the first value and the radios follow `value` when the parent keeps it; a radio with value `""` is not selected by default; `description` and `error` describe the radiogroup after its own ids, without duplicates, the error only while invalid, `aria-invalid` on the radiogroup only while invalid, radios not described by them; a surrounding `Field.Root` is ignored; with `Form` a required group submitted empty shows its error, the summary links to its first enabled radio, picking clears it; pass-through; Item outside Root throws; axe unchecked, checked, horizontal, invalid, disabled.
- e2e (`e2e/radio-group.spec.ts`, Chromium, Firefox, WebKit): Tab in at the checked radio, ↓ ↑ → move and select, Tab out and Shift+Tab back; Tab in at the first radio with none checked, Space selects; arrows skip a disabled option; axe in five stories.
