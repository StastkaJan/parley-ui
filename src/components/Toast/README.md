# Toast + Toaster

A short, non-blocking status message ("Copied", "Settings saved"). Not for errors the user must act on (use inline errors or a Dialog).

## API
- `<Toaster position?="bottom-end|bottom-center|top-end" duration?={number}=5000 max?={number}=3 />`: render once near the app root.
- `toast(message: ReactNode, { variant?: 'default'|'success'|'danger', duration?, action?: { label, onClick } }) → id`; `toast.dismiss(id)`.
- A tiny module-level store (`subscribe`/`emit`) read with `useSyncExternalStore`, so `toast()` works from anywhere, including outside React.

## Behaviour
- The Toaster container is `popover="manual"` shown while it has toasts, so it sits in the top layer **above open dialogs** (the demo saves from inside a Dialog).
- Auto-dismiss after `duration`; the timer **pauses** on hover, on focus inside, and when the page is hidden (`visibilitychange`).
- Max `max` visible; older ones leave first.
- Enter/exit animation with `@starting-style`, reduced-motion aware. Toasts overlay content, so no layout shift.

## Anatomy
`ol.parley-toaster[popover][data-position]` > `li.parley-toast[data-variant][data-state="open|closing"]` > `[data-slot="message"]`, `[data-slot="action"]`, `[data-slot="close"]`

## Keyboard
| Key | Action |
|---|---|
| F6 | Move focus to the newest toast (region landmark); Esc returns focus to where it was |
| Tab | Through action / close buttons |
| Esc (in a toast) | Dismiss it |

## Accessibility
- The list is `role="region"` `aria-label` (messages) containing a polite live region (`role="status"`), so new toasts are announced without stealing focus; the `danger` variant uses `role="alert"`.
- A toast with an `action` stays until dismissed if the user is a keyboard user (no `duration` for toasts with actions), so it's reachable.

## CSS variables
`--parley-toast-bg`, `--parley-toast-text`, `--parley-toast-radius`, `--parley-toast-shadow`, `--parley-toast-gap`, `--parley-toast-width`, `--parley-toast-success`, `--parley-toast-danger`

## Messages
- `toast.region` = `"Notifications"`
- `toast.close` = `"Dismiss"`
- `toast.regionHint` = `"Press F6 to reach notifications"` (visually hidden, once)

## Tests
- `toast()` renders the message in the status region; auto-dismiss after duration (fake timers); hover pauses; close button dismisses; Esc dismisses; `max` drops the oldest.
- The danger variant uses `role="alert"`; axe with toasts shown.
