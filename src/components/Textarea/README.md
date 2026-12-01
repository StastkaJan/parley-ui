# Textarea

A multi-line text input that grows with its content. Use inside `<Field>`; Composer uses it too.

## API
`<Textarea autoGrow?={boolean} maxRows?={number} …textareaProps>`
- `autoGrow` (default `true`): CSS `field-sizing: content` with `max-block-size` from `maxRows` (default 8). Browsers without `field-sizing` use `rows` (default 3). No JS resizing.
- Reads `useField()` like Input.

## Anatomy
`textarea.parley-textarea[data-invalid][data-autogrow]`

## Accessibility
Same as Input.

## CSS variables
`--parley-textarea-bg`, `--parley-textarea-text`, `--parley-textarea-border`, `--parley-textarea-radius`, `--parley-textarea-padding`, `--parley-textarea-line-height`

## Messages
None.

## Tests
- Field wiring; `autoGrow={false}` drops `data-autogrow`; `maxRows` sets the CSS variable `--parley-textarea-max-rows`.
