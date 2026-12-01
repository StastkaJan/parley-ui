# RadioGroup + Radio

Pick exactly one of a few (2–6) visible options. More options → Select or Combobox.

## API
`<RadioGroup legend={ReactNode} value? defaultValue? onValueChange?(value: string) name? orientation?="vertical|horizontal" variant?="default|card" required? disabled?>{<Radio value label description? disabled? />…}</RadioGroup>`
- Native `<input type="radio">`s sharing one `name` (auto from `useId` if not given). The browser provides arrow keys and a single Tab stop; we don't re-implement them.
- `variant="card"`: each option is a bordered card with a description (demo: Response style Short / Balanced / Detailed).

## Anatomy
`fieldset.parley-radio-group[data-orientation][data-variant]` > `legend[data-slot="legend"]`, `label.parley-radio[data-state="checked|unchecked"]` > `input[data-slot="input"]`, `[data-slot="label"]`, `[data-slot="description"]`

## Keyboard (native)
| Key | Action |
|---|---|
| Tab | Into the group (checked option, else first) and out |
| ↑/← ↓/→ | Move and select |
| Space | Select the focused option |

## Accessibility
- `fieldset`/`legend` name the group; `required` on the inputs.
- Card variant: the whole card is the `label`, so it's clickable; the focus ring is on the card via `:has(:focus-visible)`.

## CSS variables
`--parley-radio-size`, `--parley-radio-border`, `--parley-radio-dot-color`, `--parley-radio-gap`, `--parley-radio-card-bg`, `--parley-radio-card-border-checked`, `--parley-radio-card-radius`

## Messages
None.

## Tests
- Arrow keys change the value and call `onValueChange` (user-event follows native radio behaviour in jsdom).
- Controlled mode; required + empty fails `checkValidity()`.
- axe for both variants.
