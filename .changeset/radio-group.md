---
"parley-ui": minor
---

**What:** `RadioGroup` (`Root`, `Item`): native radios in a `<fieldset>`, with the browser's own arrow-key behaviour. `value`, `defaultValue` and `onValueChange` take `string | null`; `null` means nothing selected. A native form reset returns it to its mount-time default (not a `defaultValue` changed later) and reports that through `onValueChange` in both modes: uncontrolled, it follows; controlled, the parent decides, and if it keeps its value the DOM is set back to match the prop. The reset reports `null` if nothing was selected at mount. Inside a `Field`, the fieldset is described by the field's description and error after its own ids, and `invalid`, `disabled` and `required` fall back to the field.
**Why:** Tier A, docs/plan.md phase 1.
**How to migrate:** nothing to migrate; new component.
