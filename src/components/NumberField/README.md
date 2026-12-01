# NumberField

Enter an exact number with optional −/+ buttons (e.g. "Keep history for 30 days").

## API
`<NumberField value?={number|null} defaultValue? onValueChange?(value: number|null) min? max? step?=1 name? required? disabled? locale?={string} messages?>`
- `<input type="text" inputMode="decimal">` + two buttons. Not `type="number"` (scroll changes the value, inconsistent parsing, poor screen-reader output).
- Parses with the locale's decimal separator (`Intl.NumberFormat(locale).formatToParts`), so `cs` accepts "1,5". On blur: invalid text → reverts to the last valid value; out of range → clamped.
- `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext` (formatted).
- Hidden `<input type="hidden" name>` submits the number in canonical form (`1.5`).

## Anatomy
`div.parley-number-field` > `button[data-slot="decrement"]`, `input[data-slot="input"]`, `button[data-slot="increment"]`

## Keyboard
| Key | Action |
|---|---|
| ↑ / ↓ | ± step |
| Page Up / Page Down | ± step × 10 |
| Home / End | min / max (when set) |
| Enter | Commit (parse + clamp) |

## Accessibility
- The buttons have `tabIndex={-1}` (the input is the one Tab stop) and `aria-label`s from messages; they're disabled at min/max.
- The buttons are ≥ 24×24.

## CSS variables
`--parley-number-field-height`, `--parley-number-field-button-width`, `--parley-number-field-button-bg`, `--parley-number-field-border`, `--parley-number-field-radius`

## Messages
- `numberField.increment` = `"Increase"`
- `numberField.decrement` = `"Decrease"`

## Tests
- Arrows step and clamp; the buttons step and disable at the limits; "abc" on blur reverts; "1,5" with `locale="cs"` → 1.5.
- Controlled mode; FormData canonical value; axe.
