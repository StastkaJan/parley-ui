# Select

Pick one of many options when the list is short enough to scan (≤ ~15) and doesn't need search. Searchable or long → Combobox.

## API
`<Select value? defaultValue? onValueChange?(value: string) placeholder?={string} name? required? disabled?>{<option value>…</option> | <optgroup>…}</Select>`
- A native `<select>`: keyboard, typeahead and screen-reader behaviour all come from the browser.
- `placeholder`: a first `<option value="" disabled hidden>`; with `required`, an empty value fails validation.
- Reads `useField()`.

## Enhancement
- If `CSS.supports('appearance', 'base-select')` (Chromium, Safari 27): `data-enhanced` on the root, and CSS styles `::picker(select)`, `option`, `option:checked` and `selectedcontent` with our tokens.
- Otherwise: the closed control is styled (border, chevron via a CSS mask); the dropdown is the OS one. Both are fine.

## Anatomy
`div.parley-select[data-enhanced]` > `select[data-slot="control"]`, `[data-slot="chevron"]` (aria-hidden)

## Keyboard
Native: Space/Enter/Alt+↓ open, arrows move, typing jumps, Esc closes.

## Accessibility
Native `<select>` + Field label. No `role` overrides.

## CSS variables
`--parley-select-bg`, `--parley-select-text`, `--parley-select-border`, `--parley-select-radius`, `--parley-select-height`, `--parley-select-picker-bg`, `--parley-select-option-hover`

## Messages
None (`placeholder` is a prop).

## Tests
- `selectOptions` fires `onValueChange`; controlled mode.
- required + placeholder → invalid; the `data-enhanced` branch with a mocked `CSS.supports`.
- axe.
