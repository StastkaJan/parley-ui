# Badge

A short, non-interactive label: a status, a count or a category.

## When to use
- **Use** to tag an item with a status ("Draft", "Paid"), a count or a category, next to the content it describes.
- **Don't use** for actions or filters; use Button or Toggle. Don't use for a message the user must read; use Alert. A count that changes while the page is open needs its own live region.

## API
`<Badge variant? tone? size? …spanProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"solid" \| "soft" \| "outline"` | `"soft"` | Visual weight |
| `tone` | `"neutral" \| "primary" \| "danger" \| "success" \| "warning"` | `"neutral"` | Colour role |
| `size` | `"sm" \| "md"` | `"md"` | Text size |

Rest props, `className` and `ref` go to the `<span>`. Children are the text and any icon.

## Anatomy
`span.parley-badge[data-scope="badge"][data-part="root"][data-variant][data-tone][data-size]`

## Keyboard
Not interactive; not a Tab stop.

## Accessibility
- The text carries the meaning, never the colour alone: write "Failed", not just a red dot. An icon-only badge needs `aria-label` together with `role="img"`.
- Text contrast is at least 4.5:1 in every variant × tone, light and dark (axe). The soft and outline `warning` text is mixed 25 % towards `--parley-color-text` to reach it.
- In `forced-colors` the badge keeps a `CanvasText` border, so its shape stays visible.

## Screen readers
- Read as plain text inside its context. Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-badge-bg`, `--parley-badge-color`, `--parley-badge-border`, `--parley-badge-radius`, `--parley-badge-padding-inline`

## Messages
None. All text comes from the consumer.

## Tests
- A `span` without a role, not a Tab stop; defaults; pass-through of `className`, rest props and `ref`.
- axe in every variant × tone × size, light and dark.
