---
"parley-ui": minor
---

**What:** `Form` shows validation errors on RadioGroup and CheckboxGroup. Groups register with `Form` by `name` (a CheckboxGroup needs one). When a `required` group fails native validation on submit, `Form` marks it invalid and shows the message, named by the group's legend ("Size is required"), as the group's `error`, unless the app passes its own. `ErrorSummary` lists one entry per group, linked to its first enabled control, formatted with the same `formValidation` messages as other entries. Choosing an option or checking an item clears it; reset clears everything.

**Why:** with groups no longer reading `Field`, this is the way a required radio or checkbox group shows its error inside a `Form`. It was planned for 1.x.

**How to migrate:** nothing is required. Drop `invalid` and error text you set by hand for an empty required group inside `Form`.
