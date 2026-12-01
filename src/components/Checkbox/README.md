# Checkbox + CheckboxGroup

Checkbox: one on/off choice that takes effect on submit. Use Switch for settings that apply immediately.
CheckboxGroup: several related choices, optionally with a "select all" parent.

## API
`<Checkbox checked?={boolean|'indeterminate'} defaultChecked? onCheckedChange?(checked: boolean) label={ReactNode} description?={ReactNode} name? value? required? disabled?>`
- A native `<input type="checkbox">` styled with `appearance: none` + a drawn check (CSS, no SVG request).
- `'indeterminate'` sets `input.indeterminate = true` via ref and styles `:indeterminate`; clicking it goes to `true`.

`<CheckboxGroup legend={ReactNode} value?={string[]} defaultValue? onValueChange? name selectAll?={ReactNode}>{<Checkbox value="…" />…}</CheckboxGroup>`
- A `<fieldset>` + `<legend>`. Children read the group context: `checked` from the array, `name` from the group.
- `selectAll` label given → renders a parent Checkbox first: all checked → checked, some → indeterminate, none → unchecked; clicking selects or clears all (skipping disabled).

## Anatomy
`label.parley-checkbox[data-state="checked|unchecked|indeterminate"]` > `input[data-slot="input"]`, `[data-slot="label"]`, `[data-slot="description"]`
`fieldset.parley-checkbox-group` > `legend[data-slot="legend"]`, `[data-slot="select-all"]`, `[data-slot="items"]`

## Keyboard
| Key | Action |
|---|---|
| Space | Toggle (native) |
| Tab | Next checkbox (each is its own Tab stop) |

## Accessibility
- The whole label row is the click target (≥ 24px tall).
- The description is linked with `aria-describedby`.
- Indeterminate is exposed natively as "mixed".

## CSS variables
`--parley-checkbox-size`, `--parley-checkbox-radius`, `--parley-checkbox-border`, `--parley-checkbox-bg-checked`, `--parley-checkbox-mark-color`, `--parley-checkbox-gap`

## Messages
None.

## Tests
- Space toggles; controlled mode doesn't change without the prop.
- Indeterminate: the parent goes mixed with some children; clicking it selects all; clicking again clears all; disabled children aren't touched.
- Submits as `FormData.getAll(name)`.
- axe on the group.
