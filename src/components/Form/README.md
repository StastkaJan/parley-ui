# Form + ErrorSummary

A `<form>` that uses native validation, shows errors at the right moment, and on a failed submit moves focus to a summary that links to each problem (GOV.UK pattern).

## API
`<Form onSubmit(values: Record<string, FormDataEntryValue | FormDataEntryValue[]>, event) onInvalid?(errors) messages? …formProps>{children}</Form>`
- Renders `<form noValidate>`; validation runs through `useFormValidation` (native `validity` + messages).
- Provides `FormContext { errors, touched, registerReveal, revealField }`; `<Field>` picks its `error` by the control's `name`.
- `revealField(id)`: before focusing a field from the ErrorSummary, Form calls every registered reveal handler; Tabs registers one that switches to the panel containing that id (see Tabs README). Same mechanism works for collapsed sections later.
- On submit: valid → `onSubmit(values)` (multi-value names become arrays). Invalid → renders `<ErrorSummary>` at the top, focuses it, calls `onInvalid`.
- Errors appear on a field after blur, or on all fields after the first submit attempt. Fixing a field clears its error on input.

`<ErrorSummary />`: rendered by Form automatically; exported for custom placement (`<Form summary="manual">`).

## Anatomy
`form.parley-form[data-submitted]` > `div.parley-error-summary[data-slot="summary"][tabindex="-1"]` > `h2[data-slot="title"]`, `ul` > `li` > `a[href="#<field-id>"]`

## Keyboard
| Key | Action |
|---|---|
| Enter in a text input | Submit (native) |
| Enter on a summary link | Focus that field (we call `.focus()` and `scrollIntoView`, as the hash jump alone doesn't focus) |

## Accessibility
- The summary has `role="alert"` and receives focus, so it's announced once; the heading level is a prop (`summaryHeadingLevel`, default 2).
- Each field's error is linked with `aria-describedby` via Field.
- No errors on load; no colour-only error indication (icon + text).

## CSS variables
`--parley-form-gap`, `--parley-error-summary-border`, `--parley-error-summary-bg`, `--parley-error-summary-title-color`

## Messages
- `form.summaryTitle` = `"There is a problem"`
- `formValidation.*`: see `src/provider/README.md` (`valueMissing(label)` = `` `Enter ${label}` ``, etc.)

## Tests
- Empty required submit → summary shown and focused, one link per invalid field in DOM order, `onSubmit` not called.
- A link click focuses its field; fixing a field removes its error; valid submit → `onSubmit` with values (arrays for CheckboxGroup).
- Errors not visible before blur/submit; axe with the summary shown.

## E2E
`e2e/form.spec.ts` on the demo settings dialog.
