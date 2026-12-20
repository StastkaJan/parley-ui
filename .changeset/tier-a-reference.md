---
"parley-ui": minor
---

**What:** `Button`, `Field` (`Root`, `Label`, `Description`, `Error`, plus `useField`), `Input` and `Avatar`. `Field.Label` names the control through both `<label for>` and `aria-labelledby` (so server HTML is named before hydration); a control's own `id` becomes the label target and its own `aria-describedby` joins the Field's description and error, first and without duplicates. `Avatar.Root` reports `onStatusChange("loaded" | "error")`. The package now ships one module per file, so unused components and machines drop out of your bundle.
**Why:** Tier A, docs/plan.md phase 1.
**How to migrate:** nothing to migrate; new components.
