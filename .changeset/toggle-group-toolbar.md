---
"parley-ui": major
---

**What:** `ToggleGroup.Root` is `role="toolbar"` with `aria-orientation` in both modes, and every item is a `<button>` with `aria-pressed`. Single mode no longer renders `role="radiogroup"`, `role="radio"` or `aria-checked`. The wrapper overrides Zag's roles; the vendored code is unchanged.

**Why:** single mode allows nothing to be on, and arrow keys move focus without selecting. The radio pattern forbids both, so radio roles told screen-reader users something the widget does not do. A toolbar of toggle buttons (APG Toolbar) matches the behaviour.

**How to migrate:** tests that query items by `radio` / `radiogroup` or read `aria-checked` use `button` / `toolbar` and `aria-pressed`. CSS on `[aria-checked]` moves to `[aria-pressed]` or `[data-state="on"]`. Use RadioGroup where real radio semantics are needed.
