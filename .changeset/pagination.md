---
"parley-ui": minor
---

**What:** `Pagination` on the Zag `pagination` machine: a `<nav>` named from the new `pagination` messages, previous and next, page buttons with `aria-current="page"` and ellipses. `page` / `defaultPage` / `onPageChange`, and `getHref` to render links instead of buttons. Messages can now be functions for interpolation (`pagination.page(n)`).
**Why:** Tier C, docs/plan.md phase 3.
**How to migrate:** nothing to migrate; new component.
