---
"parley-ui": minor
---

**What:** `Form` and `ErrorSummary`. `Form` is a native `<form noValidate>` that runs `checkValidity()` on submit and shows the errors through `Field` (a failed control makes its `Field.Root` invalid; an empty `Field.Error` shows the message). `ErrorSummary` lists every `Field.Error` as a link to its control after a failed submit and takes focus (GOV.UK pattern). New `formValidation` messages. `Field.Error` now reports its text to a surrounding `Form`; outside a `Form` it behaves as before.
**Why:** Tier C, docs/plan.md phase 3.
**How to migrate:** nothing to migrate; new components.
