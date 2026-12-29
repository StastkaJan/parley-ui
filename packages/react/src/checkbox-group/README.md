# CheckboxGroup

Several related on/off choices under one legend, optionally with a "select all" parent.

## When to use
- **Use** for a short list of independent choices that belong together ("Notify me about", "Toppings").
- **Don't use** when only one option may be picked; use RadioGroup. For a long list, consider a searchable Combobox.

## API
`<CheckboxGroup legend description? error? value? defaultValue? onValueChange? name? disabled? required? invalid? selectAll? …fieldsetProps>{<Checkbox value="…" label="…" />…}</CheckboxGroup>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `legend` | `ReactNode` | | Rendered as the `<legend>`; names the group |
| `description` | `ReactNode` | | Hint for the whole group, under the legend; describes the fieldset |
| `error` | `ReactNode` | | Error text for the whole group, under the description. Rendered only while the group is invalid; describes the fieldset and every item. Inside `Form` it replaces the validation message |
| `value` | `string[]` | | Controlled list of checked values |
| `defaultValue` | `string[]` | `[]` | Uncontrolled start list |
| `onValueChange` | `(value: string[]) => void` | | Called after any item or "select all" changes |
| `name` | `string` | | Given to every item, so the form submits `FormData.getAll(name)`. `Form` shows the group's validation error only for a named group |
| `disabled` | `boolean` | `false` | Native `fieldset disabled`: every item and "select all" |
| `required` | `boolean` | `false` | At least one item must be checked: every item is native `required` while none is checked, so the form does not submit |
| `invalid` | `boolean` | | Sets `data-invalid` on the fieldset, `aria-invalid` on every item and "select all", and shows `error`. Inside `Form` a failed submit sets it until an item is checked; an explicit value wins |
| `selectAll` | `ReactNode` | | Label of a parent checkbox rendered first |

Rest props, `className` and `ref` go on the `<fieldset>`. Each child `Checkbox` with a `value` takes `checked`, `name`, group `disabled` and group `invalid` from the group; its own `disabled` still works per item. Items may be nested in other markup. A form reset goes back to the list of the first render (what the browser restores) and fires `onValueChange`: uncontrolled, the group follows; controlled, the parent decides, and if it keeps its value the items are set back to match `value`.

**Why flat, when RadioGroup is compound:** a `Checkbox` stands alone (a single "I agree" box needs no group), so the group wraps the same `Checkbox` you already use and adds the shared state around it. A radio only exists inside a group: it has no meaning alone, so it is a part, `RadioGroup.Item`, and `RadioGroup.Root` owns its name and value.

**Select all:** checked when every item is, mixed when some are, unchecked when none are. Clicking selects every enabled item, or clears them when all enabled items are already checked. Disabled items keep their state. It has no `name`, so it is not submitted.

## Anatomy
`fieldset.parley-checkbox-group[data-scope="checkbox-group"][data-part="root"][data-disabled][data-invalid][data-select-all]` > `legend[data-part="legend"]`, `p[data-part="group-description"]`, `p[data-part="group-error"]`, `label.parley-checkbox` (the "select all" parent, when `selectAll` is set), `div[data-part="items"]` > the `Checkbox`es

## Keyboard
| Key | Action |
|---|---|
| Tab / Shift+Tab | Next / previous checkbox (each is its own Tab stop) |
| Space | Toggles the focused checkbox (native) |

## Accessibility
- `<fieldset>` + `<legend>` give the group role and name; screen readers say the legend when focus enters.
- Description and error: the fieldset's `aria-describedby` lists your own ids, then `description`, then `error` (GOV.UK checkboxes pattern), so they are read when focus enters the group. The error is not a live region.
- `aria-invalid` and the error id go on every checkbox, "select all" included, not on the fieldset: ARIA 1.3 does not allow `aria-invalid` on role `group`. A checkbox's own `description` comes before the group error.
- A `Field.Root` around the group is ignored: a Field is for one control. Use `description`, `error`, `invalid` and `disabled` on the group.
- The "select all" parent is a native checkbox; its mixed state is `input.indeterminate`.
- Items are indented under "select all" (`--parley-checkbox-group-indent`) to show the hierarchy.

## Screen readers
- Entering the group: "Notify me about, group", then the checkbox. "Select all" reads "Everything, checkbox, mixed" (VoiceOver: "mixed"; NVDA: "half checked").
- Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-checkbox-group-gap`, `--parley-checkbox-group-indent`, plus the Checkbox variables for each item.

## Messages
None. All text comes from the consumer.

**Inside `Form`:** a named group registers with `Form` by its `name`. When a `required` group is submitted with nothing checked, `Form` marks it invalid and shows the validation message as its error ("Toppings is required", named by the legend), unless you pass your own `error`. `ErrorSummary` lists one entry for the group, linked to its first enabled checkbox. Checking an item clears it.

## Tests
- Group role named by the legend; items share `name`; Tab then Space toggles and reports the list.
- Controlled: items follow `value`. Uncontrolled `defaultValue`; a form reset restores it; controlled, a reset reports the first list and the items follow `value` when the parent keeps it.
- Select all: unchecked / mixed / checked, selects and clears enabled items only, is not in `FormData`.
- `disabled` reaches every item; `invalid` puts `aria-invalid` on every item and select all, not on the fieldset; pass-through on the fieldset; axe with none, some and all checked, disabled, and invalid with description and error.
- `description` and `error`: the fieldset is described by own ids, description, error, in that order; every item and select all by its own description and the error; the error only while invalid; ids unique. `required`: every item required while none is checked, select all never. A surrounding `Field.Root` is ignored.
- With `Form` (`form/Form.test.tsx`, `e2e/form.spec.ts`): a required group submitted empty shows its error, the summary links to its first enabled checkbox, checking an item clears it.
