# Button

An action trigger. Use for actions on the current page; use a link (`<a href>`) for navigation.

## API
`<Button variant?="primary|secondary|ghost|danger" size?="sm|md|lg" loading?={boolean} type?="button|submit|reset" icon?={ReactNode} iconOnly?={boolean} …buttonProps>`
- Default `variant="primary"`, `size="md"`, `type="button"`.
- `iconOnly`: hides the visible label; `aria-label` (or children text as visually hidden) is **required**. TS type enforces it.
- `loading`: sets `aria-busy="true"`, `disabled`, shows a spinner; the label stays for screen readers, and the width doesn't change (no CLS).

## Anatomy
`button.parley-button[data-variant][data-size]` > `[data-slot="icon"]`, `[data-slot="label"]`, `[data-slot="spinner"]`

## Keyboard
| Key | Action |
|---|---|
| Enter / Space | Activate (native) |

## Accessibility
- Native `<button>`; disabled uses the `disabled` attribute.
- Minimum target 24×24 (`sm`), 40×40 (`md`, `lg`).
- `:focus-visible` ring from `--parley-ring-*`; `forced-colors` keeps a visible outline.

## CSS variables
`--parley-button-bg`, `--parley-button-text`, `--parley-button-border`, `--parley-button-radius`, `--parley-button-height`, `--parley-button-padding-x`, `--parley-button-font-weight`. Hover/active shades are derived with `color-mix` from `--parley-button-bg`.

## Messages
`button.loading` = `"Loading"`: a visually hidden suffix while `loading`.

## Tests
- Enter and Space fire `onClick`; disabled and loading don't.
- `loading` sets `aria-busy` and keeps the accessible name.
- `iconOnly` without a name is a type error (`// @ts-expect-error` test).
