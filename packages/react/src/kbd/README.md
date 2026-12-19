# Kbd

A key or keyboard shortcut the user presses, styled as a key cap.

## When to use
- **Use** in help text, tooltips and menus to show a key ("Press <kbd>Esc</kbd>") or a shortcut. Nest keys for a combination: `<Kbd><Kbd>Ctrl</Kbd>+<Kbd>K</Kbd></Kbd>`, as HTML recommends.
- **Don't use** for code (use `<code>`) or for labels that aren't keys (use Badge).

## API
`<Kbd size? …kbdProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md"` | `"md"` | Text size |

Rest props, `className` and `ref` go to the `<kbd>`. Children are the key name. A nested `Kbd` shows as one cap per key; the outer one has no border.

## Anatomy
`kbd.parley-kbd[data-scope="kbd"][data-part="root"][data-size]`

## Keyboard
Not interactive; not a Tab stop.

## Accessibility
- Native `<kbd>`. Write key names as words where a symbol is unclear: "Ctrl", "Enter", not only "⌃", "↵"; for a symbol, add `title` or a VisuallyHidden name.
- Text and border use `--parley-color-text` and `--parley-color-border-strong` on `--parley-color-surface-sunken`; axe passes light and dark.

## Screen readers
- Read as plain text; screen readers don't announce `<kbd>` itself. Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-kbd-bg`, `--parley-kbd-color`, `--parley-kbd-border`, `--parley-kbd-border-block-end-width` (bottom border), `--parley-kbd-radius`, `--parley-kbd-padding-inline`, `--parley-kbd-min-size`

## Messages
None. All text comes from the consumer.

## Tests
- `<kbd>` with its text, not a Tab stop, nested shortcut; pass-through of `className`, rest props and `ref`; axe in both sizes, light and dark.
