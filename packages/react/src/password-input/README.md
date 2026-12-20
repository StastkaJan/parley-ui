# PasswordInput

A password input with a show/hide toggle.

## When to use
- **Use** wherever the user types a password or another secret they may want to check. Put it inside `Field.Root` for its label.
- **Don't use** for one-time codes (Input with `inputMode="numeric"` and `autoComplete="one-time-code"`) or for values that are not secret (Input).

## API
`<PasswordInput size? visible? defaultVisible? onVisibleChange? messages? …inputProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Height from `--parley-size-control-*` |
| `visible` | `boolean` | | Controlled: the password is shown as plain text |
| `defaultVisible` | `boolean` | `false` | Uncontrolled start state |
| `onVisibleChange` | `(visible: boolean) => void` | | Called when the toggle is pressed, and with `false` when the form submits |
| `messages` | `MessageOverrides<"passwordInput">` | | Overrides the `passwordInput` slice |

**Wrapper rule:** `className` and `style` go on the wrapper `span`; rest props (`value`, `defaultValue`, `onChange`, `autoComplete`, `name`, …) and `ref` go to the `<input>`. Inside `Field.Root` the input takes `id`, `aria-labelledby` (unless it has its own `aria-label`), `aria-describedby`, `aria-invalid`, `required` and `disabled` from `useField()`; explicit props win. Its own `id` becomes the Field's control id, so the label follows it; its own `aria-describedby` ids come first, then the description and error, without duplicates. The input defaults to `spellCheck={false}`, `autoCapitalize="off"` and `autoCorrect="off"` so a shown password is not sent to a spell-check service. Pass `autoComplete="current-password"` or `"new-password"` so password managers work.

## Anatomy
`span.parley-password-input[data-scope="password-input"][data-part="root"][data-size][data-state="hidden"|"visible"][data-disabled]` > `input[data-part="input"]`, `button[data-part="toggle"]` (> `svg`, `aria-hidden`)

## Keyboard
| Key | Action |
|---|---|
| Tab | Moves from the input to the toggle (native order) |
| Enter / Space on the toggle | Shows or hides the password; focus stays on the toggle |

## Accessibility
- The toggle is a native `<button type="button">` with `aria-pressed` (pressed = shown) and `aria-controls` pointing at the input. Its name stays "Show password" in both states, as the WAI-ARIA toggle button pattern requires; the state comes from `aria-pressed`. The icon swaps (eye / crossed eye) for sighted users.
- A pointer press also leaves focus on the toggle (Safari does not focus clicked buttons by default, so the component focuses it). The input's value and caret position survive the type change.
- The toggle is at least 24×24 (WCAG 2.5.8) and is disabled with the input.
- Submitting the form hides the password again (`type="password"`), so it is not left on screen or saved by the browser as plain text (GOV.UK pattern).
- The wrapper shows the `:focus-visible` ring while the input has focus; the toggle has its own ring. Invalid style from `[aria-invalid="true"]` and `:user-invalid`.

## Screen readers
- Input: "<label>, secure edit text" while hidden, "<label>, edit text" while shown. Toggle: "Show password, toggle button, not pressed" / "pressed".
- Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-password-input-bg`, `--parley-password-input-color`, `--parley-password-input-border`, `--parley-password-input-border-invalid`, `--parley-password-input-radius`, `--parley-password-input-height`, `--parley-password-input-padding-inline`, `--parley-password-input-toggle-color`

## Messages
| Key | en | Use |
|---|---|---|
| `passwordInput.show` | `Show password` | Accessible name of the toggle |

## Tests
- Unit: name and role of input and toggle; keyboard Tab to the toggle, Enter and Space toggle `type` and `aria-pressed` with focus kept; uncontrolled and controlled; submitting the form hides the password; Field wiring; wrapper rule pass-through; messages through the prop and the provider; 24×24 toggle; axe hidden, shown, invalid, disabled.
- e2e (`e2e/password-input.spec.ts`, Chromium, Firefox, WebKit): toggle by keyboard and pointer, focus stays on the toggle, value and caret preserved, axe in both states.
