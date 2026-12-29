# Checkbox

One on/off choice that takes effect on submit.

## When to use
- **Use** for a single opt-in ("Send me updates", "I accept the terms") or, inside `CheckboxGroup`, for several independent choices.
- **Don't use** for a setting that applies at once; use Switch. Don't use for one choice out of several; use RadioGroup.

## API
`<Checkbox label description? checked? defaultChecked? onCheckedChange? value? name? required? disabled? invalid? …inputProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | | Visible label; names the checkbox (`aria-labelledby`) |
| `description` | `ReactNode` | | Hint under the label, linked with `aria-describedby` |
| `checked` | `boolean \| "indeterminate"` | | Controlled state |
| `defaultChecked` | `boolean \| "indeterminate"` | `false` | Uncontrolled start state |
| `onCheckedChange` | `(checked: boolean) => void` | | Clicking an indeterminate checkbox reports `true` |
| `value` | `string` | | Submitted value; the item key inside `CheckboxGroup` |
| `invalid` | `boolean` | | Sets `aria-invalid` and the invalid style. Defaults to the group or, outside a group, the surrounding `Field.Root`; an explicit value wins |

**Wrapper rule:** `className` and `style` go on the wrapper `<label>`; rest props (`name`, `required`, `disabled`, `id`, `onChange`, `aria-*`, …) and `ref` go on the `<input>`. The input gets a generated `id` unless you pass one, so `Form`'s `ErrorSummary` can link to it. The checkbox is named by its own `label` (`aria-labelledby`); an `aria-label` you pass replaces it. Inside `Field.Root` (and not in a `CheckboxGroup`, which ignores Field) it takes the field's id, `invalid`, `required` and `disabled`, and its `aria-describedby` lists your own ids, its `description`, then `Field.Description` and `Field.Error`, so a `Form` error is announced on it. Inside `CheckboxGroup`, a checkbox with a `value` takes `checked`, `name`, `disabled` and `required` (while none is checked) from the group, and every checkbox, select all included, takes the group's `invalid` as `aria-invalid` and lists your own ids, its `description`, then the group's `error` in `aria-describedby`. A form reset goes back to the state of the first render (what the browser restores) and fires `onCheckedChange`: uncontrolled, the checkbox follows (mixed included); controlled, the parent decides, and if it keeps its value the input is set back to match `checked`. A reset back to mixed reports `false`, because `onCheckedChange` only takes a boolean.

## Anatomy
`label.parley-checkbox[data-scope="checkbox"][data-part="root"][data-state="checked|unchecked|indeterminate"][data-disabled][data-invalid]` > `input[type="checkbox"][data-part="control"][data-state]`, `span[data-part="label"]`, `span[data-part="description"]` (when given)

## Keyboard
| Key | Action |
|---|---|
| Tab | Moves to the checkbox (each checkbox is its own Tab stop) |
| Space | Toggles (native) |

## Accessibility
- Native `<input type="checkbox">` drawn with `appearance: none` and a CSS mark; no image request.
- The whole row (box, label, description) is the `<label>`, so all of it toggles; the row is at least 24px tall (WCAG 2.5.8).
- `"indeterminate"` sets `input.indeterminate`, exposed natively as "mixed". The browser clears it on click; a controlled parent that keeps `"indeterminate"` gets it restored.
- Invalid style from `[aria-invalid="true"]` and `:user-invalid` (after interaction, not on load).
- `forced-colors`: the box is drawn with `CanvasText`, checked with `Highlight`, the mark with `HighlightText`.

## Screen readers
- "<label>, checkbox, not checked" (or "checked", "mixed"/"half checked"), then the description.
- Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-checkbox-size`, `--parley-checkbox-radius`, `--parley-checkbox-border`, `--parley-checkbox-bg-checked`, `--parley-checkbox-mark-color`, `--parley-checkbox-gap`

## Messages
None. All text comes from the consumer.

## Tests
- Name, role and description; Tab then Space toggles and fires `onCheckedChange`; the description text toggles too; row ≥ 24px.
- Controlled follows the prop; indeterminate is "mixed", a click reports `true`, and stays mixed if the parent keeps it.
- Uncontrolled `defaultChecked`; a form reset restores it (mixed included, reported as `false`); controlled, a reset reports the first value and the input follows `checked` when the parent keeps it; submits `name=value` only when checked; disabled ignores clicks; invalid sets `aria-invalid`.
- An own `aria-label` replaces `aria-labelledby`. Inside `Field.Root`: described by its description, `Field.Description` and `Field.Error`, invalid and required from the field; in a `Form`, a failed submit's error is its accessible description.
- Pass-through (wrapper rule); axe in unchecked, checked, indeterminate, disabled, invalid and with a description.
