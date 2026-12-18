# Separator

A line between groups of content.

## When to use
- **Use** to split sections of a page or groups inside a menu, toolbar or card, when spacing alone is not enough.
- **Don't use** as a border on a single element; use CSS. Use `decorative` when the line only repeats what headings or spacing already say.

## API
`<Separator orientation? decorative? …divProps>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Horizontal renders `<hr>`; vertical renders `div[role="separator"][aria-orientation="vertical"]` |
| `decorative` | `boolean` | `false` | Renders `div[role="none"]`: drawn, but not in the accessibility tree |

Rest props, `className` and `ref` go to the element. A vertical separator stretches to its flex or grid row (`align-self: stretch`); give it a height elsewhere. No children.

## Anatomy
`hr.parley-separator[data-scope="separator"][data-part="root"][data-orientation="horizontal"]`, or `div.parley-separator[…][data-orientation="vertical"]`

## Keyboard
Not interactive; not a Tab stop. (A focusable, draggable separator is a splitter, not this component.)

## Accessibility
- `<hr>` has the `separator` role natively; the vertical `div` gets it with `aria-orientation`. `decorative` uses `role="none"`.
- A 1px line in `--parley-color-border`. It is not a control, so WCAG 1.4.11 contrast does not apply; don't rely on it as the only cue that sections differ.

## Screen readers
- Non-decorative: announced as "separator" (VoiceOver, NVDA in browse mode); decorative: not announced. Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-separator-color`

## Messages
None.

## Tests
- `<hr>` horizontal, `role="separator"` + `aria-orientation` vertical, `role="none"` decorative, with their 1px size; not a Tab stop.
- Pass-through of `className`, rest props and `ref`; axe in all three forms.
