# Drawer

A panel that slides in from an edge of the screen. Built on the Zag `drawer` machine; it can be swiped back towards its edge.

## When to use
- **Use** for secondary tasks next to the page: filters, navigation on small screens, details of a list item, a bottom sheet on mobile.
- **Don't use** for a task that must block everything (Dialog), for small hints next to a control (Popover), or for notifications (Toast).

## API
`<Drawer.Root side?>` > `<Drawer.Trigger>`, `<Drawer.Content>` > `<Drawer.Title>`, `<Drawer.Description>`, `<Drawer.CloseButton>`, `<Drawer.Body>`, `<Drawer.Footer>` > `<Drawer.CloseTrigger>`

| Part | Props | Notes |
|---|---|---|
| `Drawer.Root` | `open?`, `defaultOpen?`, `onOpenChange?(open)`, `side: "bottom" \| "top" \| "start" \| "end" = "end"`, `modal = true`, `closeOnEscape = true`, `closeOnInteractOutside = true` | Renders nothing. `start` / `end` follow `dir` |
| `Drawer.Trigger` | Button props | Opens it; gets `aria-haspopup`, `aria-expanded`, `aria-controls` |
| `Drawer.Content` | div props | Portal, backdrop, positioner and panel; mounted only while open or animating out. Top and bottom drawers get a grabber |
| `Drawer.Title` | h2 props | Accessible name. Required |
| `Drawer.Description` | p props | Accessible description |
| `Drawer.Body`, `Drawer.Footer` | div props | Layout only |
| `Drawer.CloseTrigger` | Button props | "Cancel" / "Done" |
| `Drawer.CloseButton` | button props, `messages?` | The corner "×", named from `drawer.close` |

Controlled and uncontrolled work through the machine's `open` / `defaultOpen`. `onOpenChange` fires once per request (Zag's drawer reports a close again when the exit animation ends; Root drops that repeat). Every part accepts `className`, rest props and `ref`.

## Anatomy
`[data-scope="drawer"]` with `data-part` = `trigger`, `backdrop` (`.parley-drawer-backdrop`), `positioner` (`.parley-drawer-positioner[data-side]`), `content` (`.parley-drawer[data-state][data-side]`), `grabber`, `grabber-indicator`, `title`, `description`, `body`, `footer`, `close-trigger` (`CloseTrigger`), `close-button` (`CloseButton`, `.parley-drawer-close`, with its own id). The backdrop and positioner are portaled to `document.body` and carry the nearest `ParleyProvider` theme as `data-parley-theme`, so a theme scope still applies.

## Keyboard
| Key | Action |
|---|---|
| Enter / Space on the trigger | Open; focus moves inside |
| Tab / Shift+Tab | Cycle through the focusable elements inside (modal) |
| Escape | Close; focus returns to the trigger |

## Accessibility
- `role="dialog"` with `aria-modal="true"`, named by the title and described by the description.
- Modal: focus is trapped, the rest of the page is `inert`, and scrolling is locked.
- Swipe to close is a pointer extra; every drawer also closes with Escape and a visible close button.
- The slide uses `translate` keyframes; `prefers-reduced-motion: reduce` removes the motion.

## Screen readers
- On open: "<title>, dialog, <description>", then the focused element. Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-drawer-size`, `--parley-drawer-padding`, `--parley-drawer-bg`, `--parley-drawer-backdrop-bg`

## Messages
| Key | en | Use |
|---|---|---|
| `drawer.close` | `Close` | Name of `Drawer.CloseButton` |

## Tests
- Opens from the trigger with name, description, `aria-modal`, `aria-expanded`; focus inside; the outside is `inert`.
- Escape closes, the panel unmounts after the exit animation and focus returns; outside click, Done and × close it.
- `onOpenChange` call list is exact: controlled `[true, false]`, uncontrolled once per open and close, a controlled drawer that ignores the request reports every Escape, a close without exit animation and a swipe close each report once.
- `side` × `dir` sets the swipe direction (`data-swipe-direction`): bottom down, top up, start/end left/right flipped in right-to-left.
- E2E (`e2e/drawer.spec.ts`): focus moves in, Tab and Shift+Tab stay inside, Escape closes and returns focus to the trigger, axe while open; swipe closes an end drawer towards its edge in left-to-right and right-to-left, and a bottom drawer by its grabber; a swipe the other way does not, in Chromium, Firefox and WebKit.
- Controlled; `side` anatomy and grabber; pass-through; messages; parts outside the root throw; axe closed and open.
