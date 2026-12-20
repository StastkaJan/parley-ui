# HoverCard

A preview card for a link, such as a user profile or an article, shown when the pointer rests on the link or the link gets focus. Built on the Zag `hover-card` machine with `@floating-ui/dom` positioning.

## When to use
- **Use** to preview where a link goes, for sighted mouse and keyboard users.
- **Don't use** for the only copy of important content or actions. Screen-reader users get no announcement that the card exists, keyboard users cannot move focus into it, and touch users never see it. Everything in the card must also be on the page the link opens. Use Popover for interactive content and Tooltip for a short label.

## API
`<HoverCard.Root>` > `<HoverCard.Trigger>`, `<HoverCard.Content>` > `<HoverCard.Arrow>`

| Part | Props | Notes |
|---|---|---|
| `HoverCard.Root` | `open?`, `defaultOpen?`, `onOpenChange?(open)`, `openDelay = 700`, `closeDelay = 300`, `placement = "bottom"` | Renders nothing. `placement` flips when there is no room |
| `HoverCard.Trigger` | anchor props | An `<a href>`. `href` passes the protocol allowlist (`http:`, `https:`, `mailto:` or relative); anything else is dropped |
| `HoverCard.Content` | div props | Portal + positioner + panel, mounted while open or animating out |
| `HoverCard.Arrow` | div props | Optional, first child of Content |

## Anatomy
`[data-scope="hover-card"]` with `data-part` = `trigger` (`[data-state]`), `positioner` (`.parley-hover-card-positioner`), `content` (`.parley-hover-card[data-state][data-placement]`), `arrow` (`.parley-hover-card-arrow`), `arrow-tip`. The card scales from the trigger via `transform-origin: var(--transform-origin)`. The positioner is portaled to `document.body` and carries the nearest `ParleyProvider` theme as `data-parley-theme`, so a theme scope still applies.

## Keyboard
| Key | Action |
|---|---|
| Tab onto the link | Opens the card after `openDelay` |
| Enter | Follows the link (native) |
| Escape | Closes the card; focus stays on the link |
| Tab away | Closes the card; focus does not enter it |

## Accessibility
- The link is a plain `<a href>`; the card is not linked to it with ARIA and has no role, so it is extra visual information only.
- The pointer can move from the link onto the card without it closing.
- An outside click closes it. Exit uses keyframes; `prefers-reduced-motion: reduce` removes the motion.
- Known limit: the card does not cap its own height, because `overflow` would clip the arrow. Keep the content short, or put a scrolling element inside with `max-block-size: var(--available-height)`.

## Screen readers
- On focus: "<link text>, link". The card is not announced. Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-hover-card-width`, `--parley-hover-card-padding`, `--parley-hover-card-radius`, `--parley-hover-card-bg`

## Messages
None: the card's text is the consumer's content, and the machine has no built-in strings.

## Tests
- A link; closed at start; hover opens it only after `openDelay`.
- Focus opens it; Escape closes it with focus kept on the link; Tab away closes it.
- Moving the pointer from the link onto the card keeps it open past `closeDelay`; leaving the link keeps it open for `closeDelay` before it closes.
- Right-to-left: the portaled card has `direction: rtl` from the provider.
- Controlled and uncontrolled; pass-through with merged trigger handlers; an unsafe `href` is dropped; parts outside the root throw; axe closed and open.
- E2E (`e2e/tooltip.spec.ts`): opens on hover and on focus, Escape, axe on the open state in Chromium, Firefox and WebKit.
