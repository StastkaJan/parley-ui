# Input

A single-line text input. Use inside `<Field>`.

## API
`<Input type?="text|email|tel|url|password|search" …inputProps>`
- Reads `useField()` for `id`, `aria-describedby`, `aria-invalid`, `required`; explicit props win.
- No `type="number"`: use NumberField.
- Pass `autoComplete` and `inputMode` through (the demo uses `autoComplete="nickname"` for the assistant name).

## Anatomy
`input.parley-input[data-invalid]`

## Accessibility
- Invalid style from `[aria-invalid="true"]` and `:user-invalid`, not on load.
- Placeholder is never the label (Field provides the label).

## CSS variables
`--parley-input-bg`, `--parley-input-text`, `--parley-input-border`, `--parley-input-border-invalid`, `--parley-input-radius`, `--parley-input-height`, `--parley-input-padding-x`

## Messages
None. All text comes from the consumer.

## Tests
- Gets id and description from Field; own `id` prop wins.
- Typing updates the value (uncontrolled) and calls `onChange`.
