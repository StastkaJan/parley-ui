# RadioGroup

Pick exactly one of a few visible options.

## When to use
- **Use** for 2–6 mutually exclusive options the user should see side by side ("Response style: Short / Balanced / Detailed").
- **Don't use** for more options (NativeSelect, Select or Combobox), for independent choices (CheckboxGroup), or for a single on/off (Checkbox, Switch).

## API
`<RadioGroup.Root legend value? defaultValue? onValueChange? name? orientation? disabled? required? invalid? …fieldsetProps>{<RadioGroup.Item value label description? disabled? …inputProps />…}</RadioGroup.Root>`

**`RadioGroup.Root`**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `legend` | `ReactNode` | | Rendered as the `<legend>`; names the group |
| `value` | `string \| null` | | Controlled; `null` means nothing selected |
| `defaultValue` | `string \| null` | `null` | Uncontrolled start value; `null` starts with nothing selected |
| `onValueChange` | `(value: string \| null) => void` | | Called with the newly selected value, or `null` when a form reset clears the selection |
| `name` | `string` | generated (`useId`) | Shared by every radio; the form submits `name=value` |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Layout only; arrow keys work both ways |
| `disabled` | `boolean` | | Native `fieldset disabled`. Defaults to the surrounding `Field.Root` |
| `required` | `boolean` | | Native `required` on every radio: the form won't submit with nothing selected. Defaults to the surrounding `Field.Root` |
| `invalid` | `boolean` | | The invalid style (`data-invalid`). Defaults to the surrounding `Field.Root`; an explicit value wins |

Rest props, `className` and `ref` go on the `<fieldset>`. A form reset goes back to the value of the first render (what the browser restores) and fires `onValueChange`, with `null` if nothing was selected: uncontrolled, the group follows; controlled, the parent decides, and if it keeps its value the radios are set back to match `value`.

**Inside `Field.Root`:** the group carries the field: the legend names it, and the fieldset's `aria-describedby` lists your own ids, then `Field.Description` and `Field.Error`, without duplicates. `invalid`, `disabled` and `required` fall back to the field; an explicit prop wins. Radios take no field id, description or label, so ids stay unique and the description is read once. Use `legend` for the name, not `Field.Label`. Outside a `Field`, link the error text with `aria-describedby` on the Root. Inside `Form`, a failed native check on the radios (`required` with nothing picked) still blocks the submit and focuses the first radio, but it is not shown yet: no `Field.Error`, no invalid mark on the group, no `ErrorSummary` entry. Set `invalid` and render `Field.Error` yourself.

**`RadioGroup.Item`**

| Prop | Type | Notes |
|---|---|---|
| `value` | `string` | The value this option selects |
| `label` | `ReactNode` | Visible label; names the radio |
| `description` | `ReactNode` | Hint under the label, linked with `aria-describedby` |
| `disabled` | `boolean` | Disables this option only |

**Wrapper rule:** the Item's `className` and `style` go on its `<label>`; rest props (`aria-*`, `id`, `onChange`, …) and `ref` go on the `<input type="radio">`. Each radio is named by its own `label` (`aria-labelledby`); an `aria-label` you pass replaces it.

## Anatomy
`fieldset.parley-radio-group[data-scope="radio-group"][data-part="root"][data-orientation][data-disabled][data-invalid]` > `legend[data-part="legend"]`, `div[data-part="items"]` > `label.parley-radio[data-part="item"][data-state="checked|unchecked"][data-disabled][data-invalid]` > `input[type="radio"][data-part="control"][data-state]`, `span[data-part="label"]`, `span[data-part="description"]`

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
- `<fieldset>` + `<legend>` give the group role and name; each radio is a native `<input type="radio">` inside a `<label>`, so the whole row (and the description) selects it. Rows are at least 24px tall.
- Errors follow the GOV.UK radios pattern: the error text is linked to the `<fieldset>` with `aria-describedby`, so it is read when focus enters the group. `invalid` only styles; there is no `aria-invalid`, because ARIA 1.2 does not support it on `radio` or `group` (and `role="radiogroup"` on a `<fieldset>` fails the jsx-a11y lint). The invalid style also shows on `:user-invalid` (after interaction).
- `forced-colors`: the ring and dot use `CanvasText`, the checked radio `Highlight`.

## Screen readers
- Entering: "Response style, group", then "Balanced, radio button, checked, 2 of 3" and the description.
- Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-radio-group-item-size`, `--parley-radio-group-item-border`, `--parley-radio-group-item-dot-color`, `--parley-radio-group-item-gap`, `--parley-radio-group-gap`

## Messages
None. All text comes from the consumer.

## Tests
- Unit: group named by the legend, shared generated `name`; Tab enters at the checked radio (or the first), ↓ / ↑ move and select, Tab and Shift+Tab leave and return; Space selects; controlled and uncontrolled; controlled `value={null}` clears the selection; label and description click; disabled option and group; `required` fails `checkValidity()`; `FormData`; form reset restores `defaultValue` and reports it (`null` included); controlled reset reports the first value and the radios follow `value` when the parent keeps it; a radio with value `""` is not selected by default; inside `Field.Root` the fieldset is described by `Field.Description` and `Field.Error` after its own ids, without duplicates, `invalid`, `disabled` and `required` fall back to the field and explicit props win, radios take no field id; pass-through; Item outside Root throws; axe unchecked, checked, horizontal, invalid, disabled.
- e2e (`e2e/radio-group.spec.ts`, Chromium, Firefox, WebKit): Tab in at the checked radio, ↓ ↑ → move and select, Tab out and Shift+Tab back; Tab in at the first radio with none checked, Space selects; arrows skip a disabled option; axe in five stories.
