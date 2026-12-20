# Textarea

A multi-line text input.

## When to use
- **Use** for free text longer than one line: a message, a comment, an address. Put it inside `Field.Root` for its label.
- **Don't use** for one-line values (Input) or for chat input with send and attachments (Composer).

## API
`<Textarea size? resize? …textareaProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Font size and padding |
| `resize` | `"none" \| "vertical"` | `"vertical"` | Whether the user can drag the height. `vertical` is CSS `resize: block`, behind `@supports` (not Baseline 2025: iOS has no handle) |

Inside `Field.Root` it takes `id`, `aria-labelledby` (unless it has its own `aria-label`), `aria-describedby`, `aria-invalid`, `required` and `disabled` from `useField()`; explicit props win. Its own `id` becomes the Field's control id, so the label follows it; its own `aria-describedby` ids come first, then the description and error, without duplicates. Rest props (`value`, `defaultValue`, `onChange`, `rows`, `maxLength`, …), `className` and `ref` go to the `<textarea>`. Controlled and uncontrolled work as on a native textarea. The height comes from `rows` (native default 2). It does not grow with its content: `field-sizing: content` is not Baseline yet.

## Anatomy
`textarea.parley-textarea[data-scope="textarea"][data-part="root"][data-size][data-resize]`

## Keyboard
Native textarea: Enter inserts a new line, Tab leaves the field.

## Accessibility
- The placeholder is never the label; Field provides the label.
- Invalid style from `[aria-invalid="true"]` and `:user-invalid` (only after the user has interacted), not on load.
- `:focus-visible` ring from `--parley-ring-*`.

## Screen readers
- "<label>, edit text, multi-line". Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-textarea-bg`, `--parley-textarea-color`, `--parley-textarea-border`, `--parley-textarea-border-invalid`, `--parley-textarea-radius`, `--parley-textarea-padding-block`, `--parley-textarea-padding-inline`

## Messages
None. All text comes from the consumer.

## Tests
- Role and name; Tab focus; typing with Enter (uncontrolled) and `onChange`; controlled value.
- Takes id and description from Field; its own `id` wins and the label and description follow it; `resize` and `size` reach the data attributes and the computed `resize`; pass-through; axe in default, invalid, disabled.
