# Button

An action trigger.

## When to use
- **Use** for actions on the current page: submit, save, open a dialog.
- **Don't use** for navigation; use a link (`<a href>`). Don't use for on/off state; use Toggle or Switch.

## API
`<Button variant? tone? size? loading? iconOnly? type? messages? …buttonProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"solid" \| "soft" \| "outline" \| "ghost"` | `"solid"` | Visual weight |
| `tone` | `"primary" \| "neutral" \| "danger" \| "success"` | `"primary"` | Colour role |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Height from `--parley-size-control-*` |
| `loading` | `boolean` | `false` | Sets `aria-busy` and `aria-disabled`, shows a spinner, ignores clicks. Stays focusable, so focus is not lost mid-submit. Width does not change. |
| `iconOnly` | `boolean` | `false` | Square button for an icon. Requires `aria-label` or `aria-labelledby` (a type error otherwise). |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | |
| `messages` | `Partial<Messages["button"]>` | | Overrides the `button` slice |

Rest props, `className` and `ref` go to the `<button>`. Children are the label and any icons.

## Anatomy
`button.parley-button[data-scope="button"][data-part="root"][data-variant][data-tone][data-size]` > `span[data-part="label"]`, `span[data-part="spinner"]` (while loading, with visually hidden `button.loading` text)

## Keyboard
| Key | Action |
|---|---|
| Enter / Space | Activate (native) |

## Accessibility
- Native `<button>`. `disabled` uses the attribute; `loading` uses `aria-disabled` so focus stays.
- Target height: `sm` 32px, `md` 40px, `lg` 48px; never below 24×24 (WCAG 2.5.8).
- `:focus-visible` ring from `--parley-ring-*`; in `forced-colors` the ring uses `Highlight`.
- While loading the label is hidden with `opacity: 0` (not `color: transparent`, which forced colors override), so only the spinner shows; the label still names the button.

## Screen readers
- Announced as "<label>, button". While loading: "<label> Loading, button, busy" (and "dimmed"/"unavailable" from `aria-disabled`).
- Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-button-bg`, `--parley-button-text`, `--parley-button-border`, `--parley-button-radius`, `--parley-button-height`, `--parley-button-padding-inline`, `--parley-button-gap`, `--parley-button-font-weight`. Hover and active shades are mixed from `--parley-button-bg` with `color-mix(in oklch, …)`.

## Messages
| Key | en | Use |
|---|---|---|
| `button.loading` | `Loading` | Visually hidden text added to the name while `loading` |

## Tests
- Name and role; Enter and Space fire `onClick`; disabled and loading don't.
- `loading` sets `aria-busy`, keeps focus and adds "Loading" to the name; the label is hidden in forced colors too; a loading submit button submits nothing, by click or by Enter in a field.
- `iconOnly` without a name is a type error (`@ts-expect-error`).
- Pass-through of `className`, rest props and `ref`; messages through the prop and the provider; axe in default, disabled and loading.
