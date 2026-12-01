# Switch

An on/off setting that applies immediately (no submit needed), e.g. "Voice input". For choices applied on submit, use Checkbox.

## API
`<Switch checked? defaultChecked? onCheckedChange?(checked: boolean) label={ReactNode} description? name? value?="on" disabled?>`
- `<button type="button" role="switch" aria-checked>` following web.dev's "Building a switch component".
- Form participation: renders a hidden `<input type="hidden" name value>` when checked and `name` is set.

## Anatomy
`div.parley-switch[data-state="on|off"]` > `button[data-slot="control"]` > `[data-slot="thumb"]`; `label[data-slot="label"]`, `[data-slot="description"]`

## Keyboard
| Key | Action |
|---|---|
| Space / Enter | Toggle |

## Accessibility
- The visible label is linked with `aria-labelledby`; clicking the label toggles.
- The thumb animates only under `prefers-reduced-motion: no-preference`; `dir="rtl"` mirrors the thumb direction.
- The state is conveyed by position **and** fill colour.

## CSS variables
`--parley-switch-width`, `--parley-switch-height`, `--parley-switch-track-off`, `--parley-switch-track-on`, `--parley-switch-thumb`, `--parley-switch-thumb-size`

## Messages
None.

## Tests
- Space and Enter toggle; clicking the label toggles; controlled mode.
- With `name`: FormData contains the value only when on.
- axe in both states.
