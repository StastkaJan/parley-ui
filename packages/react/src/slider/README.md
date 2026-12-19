# Slider

Pick a value, or a range, from a continuous scale by dragging a thumb or with the keyboard. Built on the Zag `slider` machine.

## When to use
- **Use** when the feel matters more than the exact number (volume, speech speed), or for a price range with two thumbs.
- **Don't use** when the user needs an exact number; use NumberField. Don't use for a value the user can't change; use Meter or Progress.

## API
`<Slider label? value? defaultValue? onValueChange? min? max? step? orientation? marks? formatValue? name? disabled? invalid? messages? …divProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number[]` | | Controlled; one number per thumb. `undefined` means uncontrolled |
| `defaultValue` | `number[]` | `[min]` | Two numbers make a range with two thumbs |
| `onValueChange` | `(value: number[]) => void` | | Called while dragging and on every key press |
| `min`, `max`, `step` | `number` | `0`, `100`, `1` | Page Up/Down move 10 steps |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Vertical is `10rem` tall (`--parley-slider-length`) |
| `marks` | `{ value: number; label?: ReactNode }[]` | | Ticks with text along the track; `aria-hidden` |
| `formatValue` | `(value, index) => string` | | Sets each thumb's `aria-valuetext`, e.g. `(v) => \`${v} %\`` |
| `label` | `ReactNode` | | Visible label that names the thumbs. Inside `Field.Root` use `Field.Label`; without a visible label pass `aria-labelledby` |
| `name` | `string` | | Each thumb holds a hidden input; a range submits `name[]` twice |
| `disabled` | `boolean` | | Also taken from `Field.Root` |
| `invalid` | `boolean` | | Sets `aria-invalid` on every thumb and `data-invalid` on the parts. Defaults to the surrounding `Field.Root` |
| `messages` | `MessageOverrides<"slider">` | | Names of the range thumbs |

**Wrapper rule:** `className`, `style`, `ref` and the other div props go on the root `div`; `aria-label`, `aria-labelledby` and `aria-describedby` go on every thumb (range thumbs add "Minimum" / "Maximum" to the name). A visible `label` or `Field.Label` wins over `aria-label`. Inside a `Field`, the own `aria-describedby` comes first, then the Field's description. Inside `Field.Root` the thumbs take the Field's label, description, invalid and disabled state. Arrow keys follow the `dir` from `ParleyProvider`. The visible value is not rendered; show it next to the slider from `value` if the user needs it.

## Anatomy
`div.parley-slider[data-scope="slider"][data-part="root"][data-orientation][data-disabled][data-invalid]` > `label[data-part="label"]`, `div[data-part="control"]` > (`div[data-part="track"]` > `div[data-part="range"]`), `div[data-part="thumb"][role="slider"]` > `input[hidden]`; `div[data-part="marker-group"]` > `span[data-part="marker"][data-state="under-value|at-value|over-value"]`

## Keyboard
| Key | Action |
|---|---|
| Tab / Shift+Tab | Moves to the next / previous thumb; each thumb is a Tab stop |
| ArrowRight / ArrowUp | Increase by one step (ArrowLeft increases in RTL, horizontal) |
| ArrowLeft / ArrowDown | Decrease by one step (ArrowRight decreases in RTL, horizontal) |
| Page Up / Page Down | Increase / decrease by 10 steps (also Shift + an arrow along the track) |
| Home / End | Minimum / maximum (the other thumb's value for a range) |

Zag handles only the arrows along the track; the cross-axis arrows (Up/Down on a horizontal slider, Right/Left on a vertical one) are added in `Slider.tsx` so every arrow works as the APG slider pattern says.

## Accessibility
- Each thumb is `role="slider"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-orientation` and the optional `aria-valuetext`.
- Range thumbs are named "<label> Minimum" and "<label> Maximum" (`aria-labelledby` points at the label and the thumb's own `aria-label`), and each thumb's min/max stops at the other thumb.
- Thumbs are centred on their value and have a 24×24 px hit area (`--parley-size-target-min`); the visible dot is `--parley-size-icon-md`. Pointer: press anywhere on the control to jump there, then drag.
- `:focus-visible` ring on the thumb. `forced-colors`: `CanvasText` track, `Highlight` range and border.
- No animation, so nothing changes under reduced motion.

## Screen readers
- "<label>, slider, 50" (or the `aria-valuetext`), then the new value on each key press. Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-slider-track-size`, `--parley-slider-thumb-size`, `--parley-slider-thumb-border-width`, `--parley-slider-track-bg`, `--parley-slider-fill-bg`, `--parley-slider-thumb-bg`, `--parley-slider-length`

## Messages
| Key | en | Use |
|---|---|---|
| `slider.start` | `Minimum` | Name of the first thumb of a range, after the label |
| `slider.end` | `Maximum` | Name of the last thumb of a range, after the label |

## Tests
- Unit: role, name, min, max, value; keyboard (Tab in and out, all four arrows, Page, Home/End, the limits); RTL; vertical with step; range names and limits; `formatValue`; disabled; Field label, description, invalid and disabled; `invalid` on every thumb, winning over the Field; `aria-labelledby`; FormData for one value and a range; controlled and uncontrolled; marks; 24 px hit area; messages from the prop and the provider; pass-through; axe in every state and focused.
- e2e (`e2e/slider.spec.ts`, Chromium, Firefox, WebKit): keyboard, RTL, pointer click and drag, axe.
