# Table

A styled HTML table for tabular data, inside a scroll container.

## When to use
- **Use** for data people compare across rows and columns: invoices, usage, settings lists with several attributes.
- **Don't use** for layout, or for a grid of cards (use CSS grid). For cell-by-cell keyboard navigation or editing, a `role="grid"` component is needed; this is not one.

## API
`<Table.Root density? striped? stickyHeader?>` > `<Table.Caption>`, `<Table.Head>`, `<Table.Body>`, `<Table.Footer>` > `<Table.Row>` > `<Table.HeaderCell numeric?>`, `<Table.Cell numeric?>`

| Part | Props | Notes |
|---|---|---|
| `Table.Root` | `density?: "compact" \| "comfortable"` (`"comfortable"`), `striped?: boolean`, `stickyHeader?: boolean` + div props | The scroll container (`div`) around the `<table>`. `className`, rest props and `ref` go on the `div` |
| `Table.Caption` | caption props | Names the table and the scroll region. Wrap its text in `VisuallyHidden` if the page shows a heading already |
| `Table.Head`, `Table.Body`, `Table.Footer` | `thead` / `tbody` / `tfoot` props | |
| `Table.Row` | tr props | |
| `Table.HeaderCell` | `numeric?: boolean` + th props | `scope` defaults to `col` in `Head` and `row` in `Body` and `Footer`; pass `scope` to change it |
| `Table.Cell` | `numeric?: boolean` + td props | |

`numeric` aligns the cell to the end and uses tabular figures. Every part accepts `className`, rest props and `ref`; a part outside `Table.Root` throws "Table.<Part> must be used inside Table.Root".

**Sticky header:** set `stickyHeader` and give the root a `max-block-size` (for example `style={{ maxBlockSize: "24rem" }}`), so the body scrolls inside it.

**Sorting** is not built in. Sort the rows yourself, and mark the sorted column on its header cell with a button inside:

```tsx
<Table.HeaderCell aria-sort={sort === "due" ? direction : undefined}>
  <button type="button" onClick={() => toggleSort("due")}>Due</button>
</Table.HeaderCell>
```

`aria-sort` is `"ascending"` or `"descending"` on the one sorted column, and absent on the others (not `"none"` everywhere, which some screen readers read on every column).

## Anatomy
`div.parley-table[data-scope="table"][data-part="root"][data-density][data-striped][data-sticky-header][data-overflowing]` > `table[data-part="table"]` > `caption.parley-table-caption[data-part="caption"]`, `thead.parley-table-head[data-part="head"]`, `tbody.parley-table-body[data-part="body"]`, `tfoot.parley-table-foot[data-part="foot"]` > `tr.parley-table-row[data-part="row"]` > `th.parley-table-header-cell[data-part="header-cell"][data-numeric]`, `td.parley-table-cell[data-part="cell"][data-numeric]`

## Keyboard
| Key | Action |
|---|---|
| Tab | Reaches the scroll region only while the table overflows; otherwise goes straight to controls inside the cells |
| Arrow keys, Page Up / Page Down | Scroll the focused region (native) |

## Accessibility
- Native table semantics: the caption names the table, header cells have `scope`.
- When the content overflows, a `ResizeObserver` turns the root into `role="region"` with `tabindex="0"`, named by the caption (`aria-labelledby`), so keyboard users can scroll it ([WCAG 2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), axe `scrollable-region-focusable`). When it fits again, the role and tab stop are removed. Without a `Table.Caption`, an `aria-label` on the root names the region (it is set only while the root is a region); with neither, the region has no name and a dev-only `console.warn` asks for a caption or `aria-label`.
- Striped rows are a visual aid only; they carry no meaning.

## Screen readers
- On the table: "Invoices, table, 4 columns, 8 rows"; moving across a row announces the column header, down a column the row header. Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-table-bg`, `--parley-table-border`, `--parley-table-radius`, `--parley-table-font-size`, `--parley-table-cell-padding-block`, `--parley-table-cell-padding-inline`, `--parley-table-head-bg`, `--parley-table-head-color`, `--parley-table-head-font-weight`, `--parley-table-stripe-bg`

## Messages
None. All text comes from the consumer.

## Tests
- Caption names the table; `stickyHeader` with a `max-block-size` overflows vertically and becomes a focusable named region; without a caption, `aria-label` names the region only while it scrolls, and with neither a dev warning fires; `scope` defaults per section and can be overridden; `aria-sort` passes through; variants and `numeric` reach data attributes and alignment.
- Not a tab stop while it fits; a focusable region named by the caption while it overflows, removed again when it fits.
- Pass-through on every part; parts outside the root throw; axe default, striped + compact + sticky, overflowing.
