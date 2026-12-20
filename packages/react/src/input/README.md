# Input

A single-line text input.

## When to use
- **Use** for short free text: name, email, phone, URL, search. Put it inside `Field.Root` for its label.
- **Don't use** for numbers (NumberField), passwords (PasswordInput), long text (Textarea) or a choice from a list (NativeSelect, Select, Combobox).

## API
`<Input type? size? …inputProps>`

| Prop | Type | Default |
|---|---|---|
| `type` | `"text" \| "email" \| "tel" \| "url" \| "password" \| "search"` | `"text"` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` |

Inside `Field.Root` it takes `id`, `aria-labelledby` (unless it has its own `aria-label`), `aria-describedby`, `aria-invalid`, `required` and `disabled` from `useField()`; explicit props win. Its own `id` becomes the Field's control id, so the label follows it; its own `aria-describedby` ids come first, then the description and error, without duplicates. Rest props (`value`, `defaultValue`, `onChange`, `autoComplete`, `inputMode`, …), `className` and `ref` go to the `<input>`. Controlled and uncontrolled work as on a native input.

## Anatomy
`input.parley-input[data-scope="input"][data-part="root"][data-size]`

## Keyboard
Native text input.

## Accessibility
- The placeholder is never the label; Field provides the label.
- Invalid style from `[aria-invalid="true"]` and `:user-invalid` (only after the user has interacted), not on load.

## Screen readers
- "<label>, edit text" (or "email", "search" by type). Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-input-bg`, `--parley-input-color`, `--parley-input-border`, `--parley-input-border-invalid`, `--parley-input-radius`, `--parley-input-height`, `--parley-input-padding-inline`

## Messages
None. All text comes from the consumer.

## Tests
- Role per type; Tab focus; typing (uncontrolled) and `onChange`; controlled value.
- Takes id and description from Field; its own `id` wins and the label and description follow it; pass-through; axe in default, invalid, disabled.
