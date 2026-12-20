# ScrollArea

A scrollable box with slim custom scrollbars drawn over native scrolling. Built on the Zag `scroll-area` machine.

## When to use
- **Use** for a fixed-size panel whose content scrolls on its own: a log, a side list, a code block, a chat history.
- **Don't use** for the page itself, or when the platform scrollbar is fine (just set `overflow: auto`). Don't nest scroll areas that scroll the same way.

## API
`<ScrollArea aria-label | aria-labelledby>children</ScrollArea>`

| Prop | Type | Notes |
|---|---|---|
| `aria-label` or `aria-labelledby` | `string` (one is required) | Names the scrollable region. Applied to the viewport, not the root, and only while the content overflows |
| div props | | On the root, with `className` and `ref`. Give the root a size (`block-size`, `max-block-size`) |

Scrollbars appear only on the axes that overflow; the corner appears when both do. Scrolling itself is native (wheel, touch, keyboard, find-in-page); the machine only measures and draws the thumbs and handles thumb dragging and track clicks.

## Anatomy
`div.parley-scroll-area[data-scope="scroll-area"][data-part="root"][data-overflow-x][data-overflow-y]` > `[data-part="viewport"]` > `[data-part="content"]`; `[data-part="scrollbar"][data-orientation]` > `[data-part="thumb"]`; `[data-part="corner"]`

## Keyboard
| Key | Action |
|---|---|
| Tab | Focuses the viewport while it overflows |
| Arrow keys, PageUp / PageDown, Home / End, Space | Native scrolling of the focused viewport |

## Accessibility
- While it overflows, the viewport is `role="region"` with the given name and `tabindex="0"`, so keyboard users can scroll it in every browser (Safari does not make scrollers focusable on its own). Without overflow it keeps the machine's `role="presentation"` and has no name or Tab stop.
- Zag 1.49.4 sets the viewport's `tabindex` only when both axes overflow; ScrollArea overrides it to "either axis" (no vendor edit).
- Native scrollbars are hidden with `scrollbar-width: none`. In `forced-colors` the custom scrollbars and corner are hidden and the viewport gets the native scrollbars back (`scrollbar-width: auto`): the custom bar sits over the content with no gutter, and a forced-colour thumb would cover its edge. Checked in headed Firefox; headless Playwright Firefox reports `scrollbar-width: none` for every element, so the e2e skips that one assertion in headless Firefox only.
- The bars fade in on hover and scroll; the fade runs only under `prefers-reduced-motion: no-preference`, otherwise they appear at once.
- The custom bars are pointer-only extras (not focusable); keyboard and AT users scroll the viewport.

## Screen readers
- "<name>, region" when focused, then the content. Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-scroll-area-scrollbar-size`, `--parley-scroll-area-thumb-bg`, `--parley-scroll-area-thumb-bg-hover`. The machine sets `--thumb-width`, `--thumb-height`, `--corner-width` and `--corner-height` on the root.

## Messages
None. The region name comes from the consumer.

## Tests
- Unit: overflowing region with name, `tabindex`, vertical bar and thumb size; no overflow is presentation only, with no name, Tab stop or bar; keyboard (Tab, real ArrowDown / PageDown / End / Home scroll the viewport); both axes add the horizontal bar and corner; forced colours hide the custom bar and give the viewport native scrollbars; RTL; pass-through and `aria-labelledby`; the name is required by the types; axe overflowing, focused and not overflowing.
- e2e (`e2e/scroll-area.spec.ts`, Chromium, Firefox, WebKit): Tab and keyboard scrolling, forced colours hide the custom bar and bring back the native scrollbar, axe.
