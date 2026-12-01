# Slider

Pick a value from a continuous range where the exact number matters less than the feel (speech speed, volume). Exact numbers → NumberField.

## API
`<Slider value? defaultValue? onValueChange?(value: number) min?=0 max?=100 step?=1 formatValue?={(v) => string} name? disabled?>`
- A native `<input type="range">`: arrows, Page Up/Down, Home/End come from the browser.
- `formatValue` drives the visible `<output>` and `aria-valuetext` (e.g. `v => \`${v}×\``). Without it: the number.
- The filled part of the track uses `--parley-slider-progress` (a % set inline from the value), so no extra DOM.
- Reads `useField()` for label and description.

## Anatomy
`div.parley-slider` > `input[data-slot="control"][type="range"]`, `output[data-slot="value"]`

## Keyboard (native)
| Key | Action |
|---|---|
| ←/↓ →/↑ | −/+ step (`dir="rtl"` flips horizontal) |
| Page Up / Page Down | ± 10 % of the range |
| Home / End | min / max |

## Accessibility
- `aria-valuetext` from `formatValue` so screen readers say "1.2 times speed", not "1.2".
- Thumb at least 24×24; the track has 3:1 contrast against the background.

## CSS variables
`--parley-slider-track`, `--parley-slider-track-fill`, `--parley-slider-track-height`, `--parley-slider-thumb`, `--parley-slider-thumb-size`, `--parley-slider-thumb-border`

## Messages
None (`formatValue` is a prop, so consumers localise it).

## Tests
- The arrow keys step the value and update `<output>` and `aria-valuetext`; controlled mode; FormData has the value; axe.
