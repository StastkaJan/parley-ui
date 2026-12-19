---
"parley-ui": minor
---

**What:** `Combobox` (`Root`, `Control`, `Input`, `Trigger`, `ClearTrigger`, `Content`, `Item`): an editable input with a filtered listbox popup on the Zag `combobox` machine. Focus stays in the input (`aria-activedescendant`). Single and `multiple` values, disabled items, groups (`groupBy`), an empty state, clear and toggle buttons, hidden inputs for form submission, and `Field` integration. `required` checks the picked value through the form (typed text alone does not count; message `combobox.required`), and a native form reset restores the uncontrolled `defaultValue` and `defaultInputValue`. New `combobox` messages; `Field` gains an internal label-id hook.
**Why:** Tier C, docs/plan.md phase 3.
**How to migrate:** nothing to migrate; new component.
