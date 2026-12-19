# Card

A surface that groups content about one subject.

## When to use
- **Use** to set apart a self-contained piece of content: a summary, a settings section, an item in a list of products.
- **Don't use** as a clickable whole: put a link or button inside (for example in the title or footer). Don't use for messages about status (Alert) or for grouping form controls (Fieldset).

## API
`<Card.Root variant?>` > `<Card.Header>` (> `<Card.Title headingLevel?>`, `<Card.Description>`), `<Card.Content>`, `<Card.Footer>`

| Part | Props | Notes |
|---|---|---|
| `Card.Root` | `variant?: "outline" \| "elevated" \| "filled"` (default `"outline"`) | `div` |
| `Card.Header` | | `div` |
| `Card.Title` | `headingLevel?: 2 \| 3 \| 4 \| 5 \| 6` (default `3`) | `h2`…`h6`; pick the level that fits the page outline |
| `Card.Description` | | `p` |
| `Card.Content` | | `div` |
| `Card.Footer` | | `div`, a wrapping row for actions |

All parts are optional and work on their own. Every part accepts `className`, rest props and `ref`. To label the card as a region, pass `role="region"` and `aria-labelledby` pointing at the title's `id`.

## Anatomy
`div.parley-card[data-scope="card"][data-part="root"][data-variant]` > `div.parley-card-header[data-part="header"]` (> `h3.parley-card-title[data-part="title"]`, `p.parley-card-description[data-part="description"]`), `div.parley-card-content[data-part="content"]`, `div.parley-card-footer[data-part="footer"]`

## Keyboard
None. The card is not focusable; controls inside it keep their own keyboard behaviour.

## Accessibility
- Plain markup: no role by default. The title is a real heading, so screen-reader users can jump between cards by heading.
- No click-anywhere card: a whole-card link hides the content from the link name and breaks text selection.
- `elevated` and `filled` differ from the page only by shadow or background; in `forced-colors` every card gets a `CanvasText` border.

## Screen readers
- The title is announced as "heading level 3" (or its `headingLevel`). Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-card-bg`, `--parley-card-color`, `--parley-card-border`, `--parley-card-radius`, `--parley-card-padding`, `--parley-card-gap`, `--parley-card-shadow`, `--parley-card-title-font-weight`, `--parley-card-description-color`

## Messages
None. All text comes from the consumer.

## Tests
- The title is a heading at the default level 3 and at each `headingLevel`; variants reach `data-variant`; the card is not focusable.
- Pass-through on every part; a labelled `role="region"` passes through; axe on every variant.
