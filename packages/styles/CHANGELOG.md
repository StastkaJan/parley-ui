# @parley-ui/styles

## 2.0.0

### Major Changes

- [#14](https://github.com/StastkaJan/parley-ui/pull/14) [`0f71717`](https://github.com/StastkaJan/parley-ui/commit/0f71717efa1ef94c6dbf756d69c404b735abe62c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `ContextMenu` is removed. Its trigger is now a `Menu` part, `Menu.ContextTrigger`; every other part was already `Menu`'s. The trigger class is `parley-menu-context-trigger` (was `parley-context-menu-trigger`) and its CSS moved into `menu.css`, so `parley-ui/css/context-menu.css` is gone. `ContextMenuRootProps` is gone; use `MenuRootProps`. Error messages of parts used outside a root now say "must be used inside Menu.Root".
  
  **Why:** `ContextMenu` was `Menu` with another trigger. One component with two trigger kinds gives one documented way to build a menu, and one size budget.
  
  **How to migrate:** replace `ContextMenu.Root` with `Menu.Root`, `ContextMenu.Trigger` with `Menu.ContextTrigger`, and every other `ContextMenu.X` with `Menu.X`. Rename `parley-context-menu-trigger` in your CSS to `parley-menu-context-trigger`, and drop any `parley-ui/css/context-menu.css` import (`menu.css` has the rule).

### Minor Changes

- [#14](https://github.com/StastkaJan/parley-ui/pull/14) [`0f71717`](https://github.com/StastkaJan/parley-ui/commit/0f71717efa1ef94c6dbf756d69c404b735abe62c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `RadioGroup.Root` and `CheckboxGroup` take `description` and `error` props next to `legend`. The fieldset's `aria-describedby` lists your own ids, then the description, then the error; the error renders only while the group is invalid. Groups no longer read a surrounding `Field.Root`: `invalid`, `disabled` and `required` are group props only. `RadioGroup.Root` is now `role="radiogroup"` (named by its legend) with `aria-invalid` while invalid. `CheckboxGroup` puts `aria-invalid` and the error id on every checkbox, select all included, and has a new `required` prop: every item is `required` while none is checked. Radios get a generated `id` unless you pass one.
  
  **Why:** a Field is made for one control. Wrapping a group in one gave two ways to describe a group and only worked by special cases in both groups. Props keep CheckboxGroup flat (conventions.md §3). ARIA 1.3 allows `aria-invalid` on `radiogroup` but not on `group`, hence the radiogroup role and the per-checkbox marks.
  
  **How to migrate:** move `<Field.Description>` around a group into its `description` prop and `<Field.Error>` into `error`, then remove the `Field.Root` and put its `invalid`, `disabled` and `required` on the group. Replace `required` on one checkbox of a group with `required` on the `CheckboxGroup`. Tests that query a RadioGroup with `getByRole("group")` use `"radiogroup"`.

## 1.0.0

No changes in this release.
