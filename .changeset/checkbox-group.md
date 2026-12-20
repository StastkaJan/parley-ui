---
"parley-ui": minor
---

**What:** `CheckboxGroup`: checkboxes in a `<fieldset>` with a shared value list and an optional "select all" parent. `invalid` (defaults to the surrounding `Field`) sets `data-invalid` on the fieldset and `aria-invalid` on every item; `disabled` also defaults to the `Field`. A native form reset returns it to its mount-time default (not a `defaultValue` changed later) and reports that through `onValueChange` in both modes: uncontrolled, it follows; controlled, the parent decides, and if it keeps its value the DOM is set back to match the prop.
**Why:** Tier A, docs/plan.md phase 1.
**How to migrate:** nothing to migrate; new component.
