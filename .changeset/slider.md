---
"parley-ui": minor
---

**What:** `Slider` on the Zag `slider` machine: one thumb or a range, `min` / `max` / `step`, vertical, marks, `formatValue` for `aria-valuetext`, disabled, `invalid` (`aria-invalid` on every thumb; defaults to the surrounding `Field`), hidden inputs for forms, and `Field` support. Every arrow key works in both orientations and follows `dir`. New `slider` messages name the range thumbs.
**Why:** Tier C, docs/plan.md phase 3.
**How to migrate:** nothing to migrate; new component. The v0.1 draft API (`value: number`, native `<input type="range">`) is replaced by `value: number[]` on the machine.
