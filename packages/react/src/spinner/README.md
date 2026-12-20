# Spinner

A standalone loading indicator.

## When to use
- **Use** while content or a result of unknown duration loads: a panel, a list, a search.
- **Don't use** inside a button; use Button `loading`. Don't use when progress is known; use Progress. For a page or card layout that is loading, Skeleton shows its shape (pair it with a Spinner or text for the announcement).

## API
`<Spinner size? label? messages? …spanProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Diameter from `--parley-size-icon-*` |
| `label` | `ReactNode` | `spinner.loading` | Visually hidden text with context, e.g. "Loading results" |
| `messages` | `MessageOverrides<"spinner">` | | Overrides the `spinner` slice |

Rest props, `className` and `ref` go to the root `<span>`.

## Anatomy
`span.parley-spinner[data-scope="spinner"][data-part="root"][data-size][role="status"]` > `span.parley-visually-hidden` (the label). The ring is the root's border.

## Keyboard
None. It is not focusable.

## Accessibility
- `role="status"` is a polite live region: its label is announced without moving focus.
- Mark the region that is loading with `aria-busy="true"` while the Spinner shows, and remove the Spinner when loading ends.
- It rotates only under `prefers-reduced-motion: no-preference`; otherwise it shows a still ring with one darker quarter.
- `forced-colors`: the ring uses `GrayText` with a `CanvasText` quarter.

## Screen readers
- The label ("Loading") is read politely. A live region that is inserted together with its text is not announced by every screen reader; for reliable announcements, render the Spinner inside a container that is already on the page, or keep it mounted and toggle its content.
- Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-spinner-size`, `--parley-spinner-color` (default `currentcolor`), `--parley-spinner-track-border-color`, `--parley-spinner-thickness`, `--parley-spinner-duration`

## Messages
| Key | en | Use |
|---|---|---|
| `spinner.loading` | `Loading` | Visually hidden text in the status region, when no `label` is given |

## Tests
- Status role with "Loading"; not a Tab stop; `label` replaces the text; messages through the prop and the provider.
- Rotation only without a reduced-motion preference; sizes differ; pass-through; axe in every size.
