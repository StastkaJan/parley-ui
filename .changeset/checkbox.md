---
"parley-ui": minor
---

**What:** `Checkbox`: a native checkbox inside its label, with an indeterminate state, an optional description and `invalid`. A native form reset returns it to its mount-time default (not a `defaultChecked` changed later) and reports that through `onCheckedChange` in both modes: uncontrolled, it follows; controlled, the parent decides, and if it keeps its value the DOM is set back to match the prop. A reset back to mixed reports `false`.
**Why:** Tier A, docs/plan.md phase 1.
**How to migrate:** nothing to migrate; new component.
