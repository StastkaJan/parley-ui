# Skeleton

A placeholder block shown in the shape of content that is still loading.

## When to use
- **Use** where the layout of the coming content is known (a card, a list row, an avatar), so the page doesn't jump when it arrives.
- **Don't use** for actions or short waits (Button `loading`), or alone: a Skeleton says nothing to a screen reader, so pair it with a Spinner or visible text.

## API
`<Skeleton shape? …divProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `shape` | `"text" \| "rect" \| "circle"` | `"text"` | `text`: one line tall, full width, small radius. `rect`: `--parley-size-control-lg` tall. `circle`: `--parley-size-control-md` round. |

Size it with `style` or a class (`inline-size`, `block-size`). Rest props, `className` and `ref` go to the `<div>`.

## Anatomy
`div.parley-skeleton[data-scope="skeleton"][data-part="root"][data-shape][aria-hidden="true"]`

## Keyboard
None. It is not focusable.

## Accessibility
- Always `aria-hidden="true"`: it is decoration, not content.
- Put `aria-busy="true"` on the region that is loading (the card, the list) and remove it when the content is in. Announce the loading state with a Spinner (`role="status"`) or with visible text; the Skeleton itself announces nothing.
- The shimmer runs only under `prefers-reduced-motion: no-preference`; otherwise the block is still.
- `forced-colors`: a `GrayText` outline keeps the shape visible.

## Screen readers
- Nothing is read for the Skeleton. Screen readers may skip or delay reading a region while it is `aria-busy="true"`.
- Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-skeleton-bg`, `--parley-skeleton-highlight-color`, `--parley-skeleton-height`, `--parley-skeleton-radius`, `--parley-skeleton-duration`

## Messages
None. It has no text.

## Tests
- `aria-hidden`, text shape by default; not a Tab stop; text is one line tall, circle is square and round, `style` sizes a rect.
- Shimmer only without a reduced-motion preference; pass-through; axe inside an `aria-busy` region with a Spinner.
