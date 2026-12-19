---
"parley-ui": minor
---

**What:** `Switch`: a native `<input type="checkbox" role="switch">` with a track and thumb, in two sizes, and `invalid` (`aria-invalid`, `data-invalid`; defaults to the surrounding `Field`). A native form reset returns it to its mount-time default (not a `defaultChecked` changed later) and reports that through `onCheckedChange` in both modes: uncontrolled, it follows; controlled, the parent decides, and if it keeps its value the DOM is set back to match the prop.
**Why:** Tier A, docs/plan.md phase 1.
**How to migrate:** nothing to migrate; new component.
