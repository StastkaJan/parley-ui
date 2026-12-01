# Dialog

A modal window that blocks the page until it's closed (settings, confirmations). For non-blocking content use Menu, Tooltip or an inline panel.

## API
`<Dialog open? defaultOpen? onOpenChange?(open: boolean)>`
- `<DialogTrigger>`: renders a `Button` (accepts Button props); opens the dialog.
- `<DialogContent title={ReactNode} description?={ReactNode} size?="sm|md|lg" closeOnBackdrop?={boolean}=true>`: the `<dialog>` element.
- `<DialogClose>`: renders a `Button`; closes. A ✕ close button is rendered in the header automatically (`hideCloseButton` to opt out).
- `<DialogFooter>`: right-aligned action row.

## Behaviour
- `<dialog>` + `showModal()` (top layer, inert page, Esc built in). `open` state synced both ways: `close` and `cancel` events → `onOpenChange(false)`.
- The trigger gets `commandfor={id}` + `command="show-modal"` (invoker commands, Baseline 2025-12) **and** an `onClick` that calls `showModal()` when `!('command' in HTMLButtonElement.prototype)`.
- Focus: on open, the first element with `autoFocus`, else the dialog itself (`tabIndex=-1`, so the title is read first). On close, focus returns to the trigger (stored on open; restored on the `close` event if the browser didn't).
- Backdrop click closes when `closeOnBackdrop` (click target is the `<dialog>` itself outside the content box). `closedby="any"` isn't Baseline, so not used.
- Animation: `@starting-style` fade + scale for `dialog[open]` and `::backdrop`, inside `prefers-reduced-motion: no-preference`.
- Scroll lock: `html:has(dialog[open]) { overflow: hidden; scrollbar-gutter: stable; }` in CSS, no JS.

## Anatomy
`dialog.parley-dialog[data-size]` > `[data-slot="header"]` > `h2[data-slot="title"]`, `[data-slot="close"]`; `p[data-slot="description"]`; `[data-slot="body"]`; `[data-slot="footer"]`

## Keyboard
| Key | Action |
|---|---|
| Tab / Shift+Tab | Cycle inside the dialog (native) |
| Esc | Close (native `cancel`) |

## Accessibility
- `aria-labelledby` → title; `aria-describedby` → description.
- The title heading level is a prop (`titleLevel`, default 2).

## CSS variables
`--parley-dialog-bg`, `--parley-dialog-width-sm|md|lg`, `--parley-dialog-radius`, `--parley-dialog-padding`, `--parley-dialog-shadow`, `--parley-dialog-backdrop`

## Messages
`dialog.close` = `"Close"`: the ✕ button's label.

## Tests
jsdom has no `showModal`; `jest.setup.ts` polyfills `showModal`/`close` (sets `open`, dispatches `close`).
- Trigger opens; Esc (dispatched `cancel`) closes and calls `onOpenChange(false)`; focus returns to the trigger.
- Controlled `open` opens and closes; the close button label comes from messages; axe while open.

## E2E
`e2e/dialog.spec.ts`: real focus inside, Tab containment, Esc, focus return, inert background.
