---
"parley-ui": minor
---

Add `Dialog`, `AlertDialog` and `Popover`: overlays on the Zag machines with one shared layer stack, focus trap, `inert` outside and exit animations. Content portaled out of a `ParleyProvider` keeps its theme (`data-parley-theme`), as do Drawer, Tooltip, HoverCard, Menu, Toast and the Select and Combobox lists. An `alertdialog` (AlertDialog, or Dialog with `role="alertdialog"`) does not close on an outside click unless `closeOnInteractOutside` is set. `Dialog.CloseButton` has `data-part="close-button"` and its own id, so it and `Dialog.CloseTrigger` (`close-trigger`) can be rendered together. A Popover without a Title (or an `aria-label` on Content) is named by its trigger.
