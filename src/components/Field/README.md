# Field

Wraps one form control with its label, hint and error, and wires the ids. Use around Input, Textarea, Select, Combobox, Slider and NumberField. Checkbox/RadioGroup/Switch carry their own label and use `<fieldset>` when grouped.

## API
`<Field label={ReactNode} hint?={ReactNode} error?={ReactNode} required?={boolean} optional?={boolean} hideLabel?={boolean} id?={string} messages?>{control}</Field>`
- Provides `FieldContext { id, hintId, errorId, invalid, required }`; controls read it through `useField()` and set `id`, `aria-describedby` (hint + error), `aria-invalid`, `required`.
- `error` given → `invalid`. Inside `<Form>`, `error` comes from `useFormValidation` automatically (by the control's `name`).
- `hideLabel`: the label is visually hidden but still the accessible name.

## Anatomy
`div.parley-field[data-invalid][data-required]` > `label[data-slot="label"]` (+ `[data-slot="required-mark"]`), control, `[data-slot="hint"]`, `[data-slot="error"]`

## Accessibility
- A real `<label for>`.
- The error text is linked via `aria-describedby`; not a live region (the ErrorSummary announces on submit).
- The required mark is `aria-hidden`; the control has `required`, so screen readers say it once.

## CSS variables
`--parley-field-gap`, `--parley-field-label-color`, `--parley-field-label-weight`, `--parley-field-hint-color`, `--parley-field-error-color`

## Messages
- `field.requiredMark` = `"*"`: the visible mark, `aria-hidden` (screen readers get "required" from the native `required` attribute).
- `field.optional` = `"(optional)"`: shown after the label when `optional` is set (alternative to marking required fields, as GOV.UK does).

## Tests
- The label is the control's accessible name; hint and error are in its description (`toHaveAccessibleDescription`).
- `error` sets `aria-invalid="true"`.
- `hideLabel` keeps the name.
