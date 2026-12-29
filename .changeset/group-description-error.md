---
"parley-ui": major
"@parley-ui/styles": minor
---

**What:** `RadioGroup.Root` and `CheckboxGroup` take `description` and `error` props next to `legend`. The fieldset's `aria-describedby` lists your own ids, then the description, then the error; the error renders only while the group is invalid. Groups no longer read a surrounding `Field.Root`: `invalid`, `disabled` and `required` are group props only. `RadioGroup.Root` is now `role="radiogroup"` (named by its legend) with `aria-invalid` while invalid. `CheckboxGroup` puts `aria-invalid` and the error id on every checkbox, select all included, and has a new `required` prop: every item is `required` while none is checked. Radios get a generated `id` unless you pass one.

**Why:** a Field is made for one control. Wrapping a group in one gave two ways to describe a group and only worked by special cases in both groups. Props keep CheckboxGroup flat (conventions.md §3). ARIA 1.3 allows `aria-invalid` on `radiogroup` but not on `group`, hence the radiogroup role and the per-checkbox marks.

**How to migrate:** move `<Field.Description>` around a group into its `description` prop and `<Field.Error>` into `error`, then remove the `Field.Root` and put its `invalid`, `disabled` and `required` on the group. Replace `required` on one checkbox of a group with `required` on the `CheckboxGroup`. Tests that query a RadioGroup with `getByRole("group")` use `"radiogroup"`.
