# Dialog

A window on top of the page that needs the user's attention. Built on the Zag `dialog` machine.

## When to use
- **Use** for a task that blocks the page until done or cancelled: edit a record, confirm a destructive action (`role="alertdialog"`).
- **Don't use** for non-blocking hints or small forms next to a control (Popover), for notifications (Toast), or for side panels (Drawer).

## API
`<Dialog.Root>` > `<Dialog.Trigger>`, `<Dialog.Content size?>` > `<Dialog.Title>`, `<Dialog.Description>`, `<Dialog.CloseButton>`, `<Dialog.Body>`, `<Dialog.Footer>` > `<Dialog.CloseTrigger>`

| Part | Props | Notes |
|---|---|---|
| `Dialog.Root` | `open?`, `defaultOpen?`, `onOpenChange?(open)`, `modal = true`, `role: "dialog" \| "alertdialog" = "dialog"`, `closeOnEscape = true`, `closeOnInteractOutside = role !== "alertdialog"`, `initialFocus?()`, `finalFocus?()` | Renders nothing. An `alertdialog` does not close on an outside click unless you set `closeOnInteractOutside` |
| `Dialog.Trigger` | Button props | Opens it; gets `aria-haspopup`, `aria-expanded`, `aria-controls` |
| `Dialog.Content` | `size?: "sm" \| "md" \| "lg" \| "full"` (`"md"`) + div props | Portal, backdrop, positioner and panel; mounted only while open or animating out |
| `Dialog.Title` | h2 props | Accessible name. Required |
| `Dialog.Description` | p props | Accessible description |
| `Dialog.Body`, `Dialog.Footer` | div props | Layout only |
| `Dialog.CloseTrigger` | Button props | "Cancel" / "Done" |
| `Dialog.CloseButton` | button props, `messages?` | The corner "×", named from `dialog.close` |

Controlled and uncontrolled work through the machine's `open` / `defaultOpen`. Every part accepts `className`, rest props and `ref`; handlers merge with the machine's.

### Delete flows: set `finalFocus`
On close, focus returns to the element that opened the dialog. If that element is gone (a "Delete row" button whose row was just deleted), focus falls to `<body>` and keyboard and screen reader users lose their place. Pass `finalFocus` with an element that survives:

```tsx
const heading = useRef<HTMLHeadingElement>(null)
<h2 ref={heading} tabIndex={-1}>Rows</h2>
<AlertDialog.Root open={target !== null} onOpenChange={(open) => !open && setTarget(null)} finalFocus={() => heading.current}>
  …
  <AlertDialog.Action onClick={() => { deleteRow(target); setTarget(null) }}>Delete</AlertDialog.Action>
</AlertDialog.Root>
```

## Anatomy
`[data-scope="dialog"]` with `data-part` = `trigger`, `backdrop` (`.parley-dialog-backdrop`), `positioner` (`.parley-dialog-positioner`), `content` (`.parley-dialog[data-state][data-size]`), `title`, `description`, `body`, `footer`, `close-trigger` (`CloseTrigger`), `close-button` (`CloseButton`, `.parley-dialog-close`, with its own id). The backdrop and positioner are portaled to `document.body` and carry the nearest `ParleyProvider` theme as `data-parley-theme`, so a theme scope still applies.

## Keyboard
| Key | Action |
|---|---|
| Enter / Space on the trigger | Open; focus moves to the first focusable element inside (or `initialFocus`) |
| Tab / Shift+Tab | Cycle through the focusable elements inside (modal) |
| Escape | Close; focus returns to the trigger (or `finalFocus`) |

## Accessibility
- `role="dialog"` (or `alertdialog`) with `aria-modal="true"`, named by the title and described by the description.
- Modal: focus is trapped, the rest of the page is `inert` (vendored patch, plan ADR-7), and scrolling is locked.
- Escape and outside clicks reach only the topmost layer: a Popover or Menu inside the dialog closes first.
- Toasts can't be reached with Alt+T while a modal dialog is open (the focus trap keeps focus inside); they are still announced. Don't make a toast fired from inside the dialog the only path to an action: put the action in the dialog.
- Exit uses keyframes; `prefers-reduced-motion: reduce` removes the motion.

## Screen readers
- On open: "<title>, dialog, <description>", then the focused element. Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-dialog-width`, `--parley-dialog-padding`, `--parley-dialog-radius`, `--parley-dialog-bg`, `--parley-dialog-backdrop-bg`

## Messages
| Key | en | Use |
|---|---|---|
| `dialog.close` | `Close` | Name of `Dialog.CloseButton` |

## Tests
- Opens from the trigger with name, description, `aria-modal`, `aria-expanded`; focus inside.
- Tab cycles inside; Escape closes and returns focus; outside click closes; `alertdialog` ignores it (asserted after the exit animation would have ended); the outside is `inert` while open.
- Controlled (also stays open when the state is not updated); pass-through; messages; parts outside the root throw; axe closed and open.
- E2E (`e2e/dialog.spec.ts`): focus trap, `inert`, Escape and nested Popover in Chromium, Firefox and WebKit.
