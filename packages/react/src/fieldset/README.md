# Fieldset

Groups related controls under a legend, with a description and an error for the whole group.

## When to use
- **Use** to group controls that answer one question (a delivery address, a set of checkboxes or radios), or to disable a whole section at once.
- **Don't use** around a single control (Field) or only for visual boxing (Card).

## API
`<Fieldset.Root invalid? disabled?>` > `<Fieldset.Legend>`, `<Fieldset.Description>`, controls, `<Fieldset.Error>`

| Part | Props | Notes |
|---|---|---|
| `Fieldset.Root` | `invalid`, `disabled` (both `boolean`, default `false`) | Native `<fieldset>`. `disabled` disables every control inside, and each shows its disabled style |
| `Fieldset.Legend` | | Native `<legend>`, the group's accessible name. Put it first |
| `Fieldset.Description` | | `p`, linked to the fieldset with `aria-describedby` while rendered |
| `Fieldset.Error` | | `p`, rendered only while `invalid`, linked with `aria-describedby` |

`aria-describedby` on the fieldset lists only the parts that exist; an explicit `aria-describedby` on the root wins. Every part accepts `className`, rest props and `ref`; a part outside `Fieldset.Root` throws "Fieldset.<Part> must be used inside Fieldset.Root". Each control inside keeps its own `Field` for its label and its own error.

## Anatomy
`fieldset.parley-fieldset[data-scope="fieldset"][data-part="root"][data-invalid][data-disabled]` > `legend.parley-fieldset-legend[data-part="legend"]`, `p.parley-fieldset-description[data-part="description"]`, controls, `p.parley-fieldset-error[data-part="error"]`

## Keyboard
None of its own. Tab moves through the controls inside; a disabled fieldset takes them all out of the tab order (native).

## Accessibility
- Native `<fieldset>` + `<legend>`: role `group`, named by the legend (web-guidance.md §3, Forms).
- The description and the error describe the group, so screen readers read them when focus enters the group.
- The error is not a live region: it is read when focus enters the group. Form-level announcement is ErrorSummary's job (Tier C).
- Nothing about the group is shown by colour alone: the error is text.

## Screen readers
- Entering the group: "<legend>, grouping, <description> <error>", then the control. Some screen readers announce the legend before each control in the group.
- Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-fieldset-gap`, `--parley-fieldset-padding`, `--parley-fieldset-border`, `--parley-fieldset-radius`, `--parley-fieldset-legend-color`, `--parley-fieldset-legend-font-weight`, `--parley-fieldset-description-color`, `--parley-fieldset-error-color`

## Messages
None. All text comes from the consumer.

## Tests
- Role `group` named by the legend; description and error in the description only while rendered.
- `disabled` disables every control inside; Tab skips them, and walks through the controls when enabled. Checkbox, Switch, radio, NativeSelect and PasswordInput inside it look the same as with their own `disabled`.
- Parts outside the root throw; pass-through on every part; an explicit `aria-describedby` wins; axe in default, invalid, disabled.
