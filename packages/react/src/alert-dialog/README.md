# AlertDialog

A modal confirmation that needs an answer before the user can go on (APG alert dialog). Built on `Dialog` with `role="alertdialog"`.

## When to use
- **Use** to confirm a destructive or irreversible action: delete, discard changes, sign out everywhere.
- **Don't use** for information that needs no decision (Alert, Toast) or for forms (Dialog).

## API
`<AlertDialog.Root>` > `<AlertDialog.Trigger>`, `<AlertDialog.Content>` > `<AlertDialog.Title>`, `<AlertDialog.Description>`, `<AlertDialog.Footer>` > `<AlertDialog.Cancel>`, `<AlertDialog.Action>`

| Part | Props | Notes |
|---|---|---|
| `AlertDialog.Root` | `open?`, `defaultOpen?`, `onOpenChange?(open)`, `closeOnEscape = true`, `finalFocus?()` | Always modal; an outside click never closes it |
| `AlertDialog.Trigger` | Button props | |
| `AlertDialog.Content` | as `Dialog.Content`, `size` default `"sm"` | |
| `AlertDialog.Title`, `Description` | as Dialog | Title is the name; the description should say what happens |
| `AlertDialog.Cancel` | Button props (`variant="outline"`, `tone="neutral"`) | Closes; receives focus on open (through a ref, so nested alert dialogs focus their own Cancel) |
| `AlertDialog.Action` | Button props (`tone="danger"`) | Does not close by itself; close it (controlled) when the work is done, so a failed action can keep the dialog open |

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
Dialog's anatomy, plus `[data-scope="alert-dialog"][data-part="cancel"]` and `[data-part="action"]` on the two buttons.

## Keyboard
| Key | Action |
|---|---|
| Enter / Space on the trigger | Open; focus on Cancel |
| Tab / Shift+Tab | Cycle inside |
| Escape | Cancel; focus returns to the trigger |

## Accessibility
- `role="alertdialog"`, `aria-modal="true"`, named by the title, described by the description; the outside is `inert`.
- Focus starts on the least destructive action, so a stray Enter does not delete anything.

## Screen readers
- On open: "<title>, alert dialog, <description>", then "Cancel, button". Known AT issues: not tested with a screen reader yet.

## CSS variables
Dialog's.

## Messages
None of its own.

## Tests
- Opens as `alertdialog` with focus on Cancel; Escape cancels and returns focus; Tab to the action and Enter confirms; outside click ignored (asserted after the exit animation would have ended); anatomy; axe open.
- Delete flow: with `finalFocus`, focus lands on a stable heading after the opening row button is removed (without it, `<body>`).
- Focus starts on Cancel when Action and a `Dialog.CloseButton` come first, and a nested alert dialog focuses its own Cancel.
