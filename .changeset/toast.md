---
"parley-ui": minor
---

Add `createToaster` and `<Toaster>`: toasts in a polite live region, with actions, pause on hover and focus, and Alt+T to reach them. The region is named from `toast.region` plus the hotkey, e.g. "Notifications (Alt+T)". `<Toaster>` takes div props (except `id`) and `ref`, which go on the region. `ToasterStore` is branded, so only `createToaster` makes one.
