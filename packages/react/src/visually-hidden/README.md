# VisuallyHidden

Text that screen readers read but that is not shown on screen.

## When to use
- **Use** to give an icon-only control a name from text, or to add context a sighted user gets from the layout ("Delete <VisuallyHidden>invoice 42</VisuallyHidden>").
- **Don't use** to hide content from everyone; use `hidden`. Don't use for a whole skip link that must appear on focus. Prefer a visible label where there is room.

## API
`<VisuallyHidden …spanProps>`

No props of its own. Rest props, `className` and `ref` go to the `<span>`. Children are the hidden text.

## Anatomy
`span.parley-visually-hidden[data-scope="visually-hidden"][data-part="root"]`

The class comes from `base.css` (`@layer parley.base`): absolute, 1×1px, `clip-path: inset(50%)`, `white-space: nowrap`. There is no separate component CSS file.

## Keyboard
Not interactive; not a Tab stop. Don't put focusable content inside: it would receive focus while invisible.

## Accessibility
- Stays in the accessibility tree, so it adds to the accessible name of its control and is read in browse mode.
- Built-in strings that use it (such as `button.loading`) still come from `messages`; consumer text is the consumer's.

## Screen readers
- Read like normal text. Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
None.

## Messages
None. All text comes from the consumer.

## Tests
- Names its control; 1×1px, absolute and clipped; Tab skips it; pass-through of `className`, rest props and `ref`; axe.
