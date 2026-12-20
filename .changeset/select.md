---
"parley-ui": minor
---

**What:** `Select` (`Root`, `Trigger`, `Content`, `Item`): a button (`role="combobox"`) that opens a custom listbox, on the Zag `select` machine, backed by a hidden native `<select>` so form submission, `required` and form reset work. Single and `multiple` values, groups (`groupBy`), disabled items, typeahead, a placeholder from the new `select` messages, and `Field` integration.
**Why:** Tier C, docs/plan.md phase 3. Use `NativeSelect` for plain forms and mobile; `Select` when options need custom rendering.
**How to migrate:** nothing to migrate; new component.
