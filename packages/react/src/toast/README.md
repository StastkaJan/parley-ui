# Toast

Short, non-blocking messages about something that just happened. Built on the Zag `toast` machine: a store you call from anywhere, and a `<Toaster>` that renders it.

## When to use
- **Use** to confirm an action ("Saved"), report a background result ("Upload failed"), or offer a short undo.
- **Don't use** for information the user must act on before going on (AlertDialog), for errors in a form (Field error, ErrorSummary), or for permanent page messages (Alert).

## API
```tsx
const toaster = createToaster({ placement: "bottom-end" })
<Toaster toaster={toaster} />
toaster.success({ title: "Saved", description: "Your changes are stored." })
toaster.create({ title: "Message deleted", action: { label: "Undo", onClick: undo } })
```

| Item | Props | Notes |
|---|---|---|
| `createToaster(options?)` | `placement = "bottom-end"`, `duration?` | Returns a `ToasterStore`, which only `createToaster` can make (the type is branded). Make one per app, outside render. Toasts stack until hovered or focused; Alt+T moves focus to them |
| store methods | `create`, `success`, `error`, `warning`, `info`, `loading`, `update(id, options)`, `dismiss(id?)` | `create` returns the id; pass your own `id` to update or dismiss a toast later |
| toast options (`ToastOptions`) | `title`, `description`, `type: ToastType`, `duration`, `action: { label, onClick }`, `id` | `loading` toasts stay until updated. `type` names what happened, not a colour: `error` toasts render in the danger tone (`--parley-color-danger`) |
| `<Toaster>` | `toaster`, `messages?` + div props | Renders the region in a portal. `className`, rest props and `ref` go on the region, after its machine props, so an explicit `aria-label` replaces the default name. No `id`: the machine finds the region by its own id (Alt+T) |

## Anatomy
`[data-scope="toast"]` with `data-part` = `group` (`.parley-toaster[data-placement]`), `root` (`.parley-toast[data-type][data-state]`), `content`, `title`, `description`, `action-trigger`, `close-trigger`. The group is portaled to `document.body` and carries the nearest `ParleyProvider` theme as `data-parley-theme`, so a theme scope still applies.

## Keyboard
| Key | Action |
|---|---|
| Alt+T | Move focus to the toasts |
| Tab | Through toasts and their buttons |
| Escape on a toast | Dismiss it |

## Accessibility
- The group is a `region` named from `toast.region` plus the hotkey, e.g. "Notifications (Alt+T)", with `aria-live="polite"`. Each toast is a `role="status"` named by its title and described by its description.
- Timers pause while the pointer or focus is inside, and while the page is hidden.
- Don't put the only way to do something in a toast: it disappears. Offer undo elsewhere too, or use `duration: Infinity`.
- While a modal (Dialog, AlertDialog, Drawer) is open, Alt+T cannot reach the toasts: the modal traps focus, as a modal must. The region is not `inert` (it is a live region), so new toasts are still announced. Don't make a toast fired from inside a modal the only path to an action: put the action in the dialog.
- Motion uses transitions on `translate`, `scale` and `opacity`; `prefers-reduced-motion: reduce` removes them.

## Screen readers
- New toasts are announced politely: "<title>, <description>". Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-toast-width`, `--parley-toast-bg`

## Messages
| Key | en | Use |
|---|---|---|
| `toast.region` | `Notifications` | Name of the region; the hotkey is appended in parentheses |
| `toast.close` | `Close` | Name of each close button |

## Tests
- Status in a polite region with name, description and `data-type`.
- Close button, Escape, action and duration dismiss; `update` and `dismiss` through the store.
- Alt+T moves focus to the toasts; while a modal dialog is open it does not, and the region is not `inert`.
- Pass-through: `className`, rest props and `ref` on the region, which keeps its machine props; an `id` is a type error and cannot replace the region id, so Alt+T still works.
- Messages from the provider and the prop; the region name ends with the store's hotkey; axe with a toast shown.
