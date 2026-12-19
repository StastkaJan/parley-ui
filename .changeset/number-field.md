---
"parley-ui": minor
---

**What:** `NumberField` on the Zag `number-input` machine: locale formatting and parsing from the provider locale (`@internationalized/number`), `formatOptions`, min/max (steps stop at them; a typed value outside them is kept, the input is `aria-invalid` and a form can't submit until it is fixed; messages `numberField.tooHigh` / `tooLow`), `invalid` (defaults to the surrounding `Field`, then to the range check), step, arrow and Page keys, − and + buttons named from the new `numberField` messages, `Field` support, and a hidden input that submits the plain number.
**Why:** Tier C, docs/plan.md phase 3.
**How to migrate:** nothing to migrate; new component.
