# Field

Wraps one form control with its label, description and error, and wires their ids.

## When to use
- **Use** around a single control: Input, Textarea, PasswordInput, NativeSelect, and later Select, Combobox, Slider, NumberField.
- **Don't use** for Checkbox, Switch or a radio: they carry their own label. Group several of them with Fieldset, CheckboxGroup or RadioGroup. Don't wrap a CheckboxGroup or RadioGroup in a Field: a Field is for one control, and the groups ignore it; give the group `description` and `error` instead.

## API
`<Field.Root invalid? required? disabled? controlId?>` > `<Field.Label messages?>`, the control, `<Field.Description>`, `<Field.Error>`

| Part | Props | Notes |
|---|---|---|
| `Field.Root` | `invalid`, `required`, `disabled` (all `boolean`, default `false`), `controlId?: string` | `div`. Shares ids and state with the parts and the control |
| `Field.Label` | `messages?: MessageOverrides<"field">` | A real `<label for>`. Adds the required mark when `required` |
| `Field.Description` | | `p`, linked with `aria-describedby` |
| `Field.Error` | | `p`, rendered only while `invalid`, linked with `aria-describedby`. Inside `Form`, no children means the library's `formValidation` message ("Email is required", "Email is not valid") or the control's `setCustomValidity` text, and the text is listed in `ErrorSummary` |

Inside `Form`, a control that fails native validation on submit makes its `Field.Root` invalid, and an empty `Field.Error` shows the validation message; see the Form README.

`useField({ id?, "aria-describedby"?, "aria-label"? })` returns the props a control spreads to join the Field: `id`, `aria-labelledby` (the `Field.Label` id, while one is rendered and the control has no own `aria-label`), `aria-describedby`, `aria-invalid`, `required`, `disabled`. Pass the control's own `id` and `aria-describedby` in instead of spreading them after: its `id` becomes the control id (`Field.Label` points at it, ahead of `controlId`), and its `aria-describedby` ids come first, then the description and error (only parts that exist), without duplicates. Other explicit props on the control win. Outside a Field it returns only what was passed in. Every part accepts `className`, rest props and `ref`; a part outside `Field.Root` throws "Field.<Part> must be used inside Field.Root".

## Anatomy
`div.parley-field[data-scope="field"][data-part="root"][data-invalid][data-required][data-disabled]` > `label.parley-field-label[data-part="label"]` (> `span[data-part="required-mark"]`), control, `p.parley-field-description[data-part="description"]`, `p.parley-field-error[data-part="error"]`

## Keyboard
None of its own. Clicking the label focuses the control (native).

## Accessibility
- The label is the control's accessible name, through both `<label for>` and `aria-labelledby`. `aria-labelledby` makes the name right in server HTML before hydration, when a control with its own `id` is not yet the label's `for` target; the name is read once. Description and error are its description.
- The required mark is `aria-hidden`; the control has `required`, so screen readers say "required" once.
- The error is not a live region: it is read when the control is focused. Form-level announcement is ErrorSummary's job.

## Screen readers
- Focusing the control: "<label>, edit text, required, invalid entry, <description> <error>".
- Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-field-gap`, `--parley-field-label-color`, `--parley-field-label-font-weight`, `--parley-field-description-color`, `--parley-field-error-color`

## Messages
| Key | en | Use |
|---|---|---|
| `field.requiredMark` | `*` | Visible mark after a required label, hidden from screen readers |

## Tests
- Name from the label, description from description + error, `aria-describedby` lists only existing parts.
- `invalid`, `required`, `disabled` reach the control; explicit control props and `controlId` win; the control's own `id` becomes the label target; its own `aria-describedby` joins first, deduplicated; unmounting `Field.Description` drops its id; server HTML names a control with its own id through `aria-labelledby`; an own `aria-label` replaces it; without `Field.Label` there is none.
- Label click focuses the control; parts outside the root throw; pass-through on every part; messages; axe in default, invalid + required, disabled.
