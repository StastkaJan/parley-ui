# NumberField

Enter an exact number, formatted for the user's locale, with − and + buttons. Built on the Zag `number-input` machine.

## When to use
- **Use** for an exact number with known limits: "Keep history for 30 days", a quantity, a price.
- **Don't use** when the feel matters more than the number (volume); use Slider. Don't use for numbers that are really text (phone, postcode, card number); use Input.

## API
`<NumberField value? defaultValue? onValueChange? min? max? step? formatOptions? size? invalid? name? messages? …inputProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number \| null` | | Controlled; `null` is empty. `undefined` means uncontrolled |
| `defaultValue` | `number \| null` | | |
| `onValueChange` | `(value: number \| null) => void` | | Called as the user types (parsed), steps, or blurs (formatted) |
| `min`, `max` | `number` | | Steps and the buttons stop at them. A typed value outside them is kept (not clamped, like a native `type="number"`), marks the input invalid and blocks form submit |
| `step` | `number` | `1` | Arrows and buttons; Page Up/Down and Shift + arrow move 10 steps |
| `formatOptions` | `Intl.NumberFormatOptions` | | E.g. `{ style: "currency", currency: "CZK" }` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Control height |
| `invalid` | `boolean` | | Sets `aria-invalid` and `data-invalid`. Defaults to the surrounding `Field.Root`, then to whether the value is out of range |
| `name` | `string` | | Submits the plain number (`1234.5`) through a hidden input, not the formatted text |
| `messages` | `MessageOverrides<"numberField">` | | Names of the buttons, range messages |

**Wrapper rule:** `className` and `style` go on the wrapper `div`; rest props (`aria-*`, `id`, `name`, …) and `ref` go on the `<input>`. Name it with `Field.Label` inside `Field.Root`, or with `aria-label` / `aria-labelledby`. Inside `Field.Root` it takes the field's id, description, invalid, required and disabled state; an own `aria-describedby` comes first and keeps the field's description.

**Range in forms.** Like a native `input type="number"`, a typed value outside `min`/`max` is never clamped, not on blur and not on Enter (Zag's `clampValueOnBlur` is off). While it is out of range the input is `aria-invalid` and has a custom validity message (`numberField.tooHigh` / `tooLow`), so `Form` (or the browser) blocks the submit and shows the error, and the user fixes the number.

**Locale.** Text is formatted and parsed with `@internationalized/number` in the `ParleyProvider` locale: `cs` shows `1 234,5` and accepts a decimal comma. Characters that can't be part of a number are rejected while typing.

## Anatomy
`div.parley-number-field[data-scope="number-input"][data-part="root"][data-size]` > `div[data-part="control"][role="group"][data-invalid][data-disabled]` > `button[data-part="decrement-trigger"]`, `input[data-part="input"][role="spinbutton"]`, `button[data-part="increment-trigger"]`; plus `input[type="hidden"]` when `name` is set. `data-scope` is Zag's `number-input`.

## Keyboard
| Key | Action |
|---|---|
| Tab / Shift+Tab | Enters and leaves the input; the buttons are not Tab stops (`tabindex="-1"`) |
| ArrowUp / ArrowDown | ± one step |
| Page Up / Page Down | ± 10 steps (added in `NumberField.tsx`; the Zag machine has no Page keys) |
| Home / End | Minimum / maximum, when set |
| Enter | Commits the typed text |

## Accessibility
- The input is `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-roledescription="numberfield"`; `inputmode="decimal"`.
- A value outside `min`/`max` marks the input `aria-invalid` until the user fixes it, unless `invalid` or an invalid `Field.Root` decides. An empty field is not out of range (Zag would count `NaN` as out of range): `aria-invalid` and `data-invalid` come from `invalid`, then the surrounding `Field`, then our own range check.
- Buttons are named from messages, have a 24×24 px minimum hit area, and are disabled at the limits.
- The control shows the focus ring while the input has `:focus-visible`. `forced-colors`: `ButtonText` icons, `GrayText` when disabled.
- Colour and border transitions run only under `prefers-reduced-motion: no-preference`.

## Screen readers
- "<label>, spin button / number field, 30". Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-number-field-height`, `--parley-number-field-border`, `--parley-number-field-border-invalid`, `--parley-number-field-radius`, `--parley-number-field-bg`, `--parley-number-field-color`, `--parley-number-field-button-color`

## Messages
| Key | en | Use |
|---|---|---|
| `numberField.increment` | `Increase` | Name of the + button |
| `numberField.decrement` | `Decrease` | Name of the − button |
| `numberField.tooHigh` | `(max) => "Enter 10 or less"` | Validation message while the value is over `max` (max formatted in the locale) |
| `numberField.tooLow` | `(min) => "Enter 1 or more"` | Validation message while the value is under `min` |

## Tests
- Unit: role, name, value, min, max; keyboard (Tab skips the buttons, arrows, Page, Home/End, limits); step; no clamping on blur (stays invalid until fixed) and empty; empty with min/max is not invalid on first render; typing over max then clicking submit blocks it and keeps the value; Enter with an out-of-range value blocks a `Form` submit and shows the message; `readOnly` ignores arrows and Page keys; with `form="id"` the hidden input joins a form outside it; letters rejected (real key input); buttons and their disabled state; `cs` formatting, decimal comma and the plain-number form value; currency `formatOptions`; Field label, description, invalid, required, disabled; `invalid` wins over the Field and the range; controlled, `null`, and typing a decimal while controlled; messages from the prop and the provider; pass-through with `id`; 24 px buttons; axe in every state and focused.
- E2E (`e2e/number-field.spec.ts`): arrows, Page Up/Down, Home/End (also two presses in quick succession), Tab skipping the buttons, typing a decimal, a value out of range blocking a `Form` submit from Enter and from the submit button (`InForm` story), and axe at the default and the maximum, in Chromium, Firefox and WebKit.
