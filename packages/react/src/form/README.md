# Form + ErrorSummary

A native `<form>` that runs the browser's constraint validation on submit and shows the errors through `Field` and a summary box ([GOV.UK error summary pattern](https://design-system.service.gov.uk/components/error-summary/)), instead of the browser's bubbles.

## When to use
- **Use** for any form with more than one field, so a failed submit lists every problem in one place and moves focus there.
- **Don't use** for a single search box or an inline edit (a plain `<form>` or `Field` is enough). Don't validate while the user types; this form checks on submit.

## API
`<Form messages? …form props>` > `<ErrorSummary messages? headingLevel?>`, `<Field.Root>` > `<Field.Label>`, control, `<Field.Error>`; `<RadioGroup.Root name required>`, `<CheckboxGroup name required>`

| Part | Props | Notes |
|---|---|---|
| `Form` | `messages?: MessageOverrides<"formValidation">` + form props | `<form noValidate>`. `onSubmit` gets the native event and runs only when every control passes `checkValidity()`; call `preventDefault()` in it for client-side handling, or let it post |
| `ErrorSummary` | `messages?: MessageOverrides<"formValidation">`, `headingLevel?: 2 \| 3 \| 4 \| 5 \| 6` (default `2`) + div props | Renders nothing until a submit has failed and an error exists. Place it at the top of the form |

**How errors reach `Field`.** On submit, `Form` calls `checkValidity()` on every control (so native `invalid` events and `setCustomValidity` keep working) and keeps a message per invalid control id. `Field.Root` reads the message for its control id from `Form`, marks the control `aria-invalid` and shows `Field.Error`. `Field.Error` shows its children, or the message when it has none. Each rendered `Field.Error` reports its text to `Form`, and `ErrorSummary` lists those texts in DOM order, each linking to the control. An invalid control with an `id` but no `Field.Error` (a required `Checkbox`, a `Field` without `Field.Error`) is listed with its validation message.

**How errors reach groups.** RadioGroup and CheckboxGroup register with `Form` by `name` (a CheckboxGroup needs one). Their controls report one error for the whole group, named by the group's legend ("Size is required"). The group turns invalid and shows that message as its `error`, unless the app passes its own `error` (which then is the summary text) or `invalid={false}`. `ErrorSummary` lists the group once, linked to its first enabled item (not a "select all" box). Any change of the group's value (an item, "select all", or the app) rechecks it and clears the error once it is valid; a group that unmounts drops its error. Use one group per `name`: two groups sharing a name share one error.

- **Message text:** `setCustomValidity("…")` text is used as is in `Field.Error`; in the summary it follows the control's label through `formValidation.custom(label, message)` ("Language: Choose an option from the list"), because custom messages (Combobox `required`, NumberField range) don't name the field. Otherwise `formValidation.valueMissing(label)` for an empty required control and `formValidation.invalid(label)` for any other failure, where `label` is the control's name for people: the text of its `aria-labelledby` elements, else `aria-label`, else its `<label>` (always without `aria-hidden` parts such as the required mark), else its `name`. Write specific text as `Field.Error` children ("Enter an email address like name@example.com").
- **Server or app errors:** set `invalid` on `Field.Root` and give `Field.Error` children. After a submit they join the summary; when the summary appears, it takes focus. Every submit that leaves errors on screen focuses the summary again, also when the errors did not change. If the summary goes away and focus has fallen to the page (`<body>`), for example because the app cleared its errors after a later submit, focus goes to the button that submitted (`SubmitEvent.submitter`, so it also works in Safari, which doesn't focus buttons on click). If that button is gone or disabled (also by a disabled `<fieldset>`), it goes to the form's first enabled submit button; if there is none, focus stays where it is. It never jumps to a field, and the target is forgotten once used. The same happens when the app unmounts a shown summary.
- **Fixing:** when a control with a native error changes, it is checked again; its error and link go away once it is valid. When no errors are left, the summary goes away. Reset clears everything.
- Use `Field.Root controlId` (not `id` on the control) if you need a fixed id: errors are matched by that id.
- A failed submit focuses the first invalid control; a shown `ErrorSummary` then takes focus. So an invalid control the summary cannot list (no `id`) still gets focus.

Every part accepts `className`, rest props and `ref`; `ErrorSummary` outside `Form` throws "ErrorSummary must be used inside Form".

## Anatomy
`form.parley-form[data-scope="form"][data-part="root"][novalidate]` > `div.parley-error-summary[data-scope="error-summary"][data-part="root"][tabindex="-1"]` > `div[role="alert"]` > `h2.parley-error-summary-title[data-part="title"]`, `ul[data-part="list"]` > `li` > `a[data-part="link"][href="#<control id>"]`

## Keyboard
| Key | Action |
|---|---|
| Enter in a text input | Submits (native) |
| Tab from the focused summary | Moves through the error links |
| Enter on a summary link | Focuses its control and scrolls its label into view (the hash alone would not focus it); the URL does not change |

## Accessibility
- After a failed submit, focus moves to the summary, so screen readers read the title and the list; the inner `role="alert"` is GOV.UK's markup for AT that ignores focus on a non-interactive element.
- Each error is also on its control through `aria-describedby` and `aria-invalid` (Field).
- Nothing is shown before the first submit; errors are text, not only colour.
- The summary title is an `h2`.

## Screen readers
- After a failed submit: "There is a problem, heading level 2, list, 2 items, Name is required, link …". Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-form-gap`, `--parley-form-error-summary-padding`, `--parley-form-error-summary-border`, `--parley-form-error-summary-radius`, `--parley-form-error-summary-bg`, `--parley-form-error-summary-link-color`

## Messages
| Key | en | Use |
|---|---|---|
| `formValidation.summaryTitle` | `There is a problem` | Summary heading |
| `formValidation.valueMissing` | `(label) => label + " is required"` | Empty required control |
| `formValidation.invalid` | `(label) => label + " is not valid"` | Any other native failure (type, pattern, length, range) |
| `formValidation.custom` | `(label, message) => label + ": " + message` | Summary entry for a `setCustomValidity` message shown without its own `Field.Error` children. For this key and `valueMissing` / `invalid`, summary entries use `ErrorSummary messages` first, then `Form messages`, then the provider; `Field.Error` text uses `Form`'s |

## Tests
- Nothing before submit; a failed submit shows the summary with one link per error in DOM order, focuses it, and does not call `onSubmit`; errors reach the controls through Field.
- Keyboard and click on a link focus the control without changing the URL; fixing removes errors; valid submit calls `onSubmit`; native `invalid` events and `setCustomValidity` (as is inline, after the label in the summary, also for Combobox and NumberField); the label comes from `aria-labelledby`, `aria-label`, `<label>`, then `name`; `messages.custom`, `valueMissing` and `invalid` precedence for summary entries: ErrorSummary, then Form, then the provider (inline text stays Form's); app errors after submit join the summary and take focus; a second failed submit refocuses, also with unchanged app errors; app errors cleared later after a valid submit return focus to the submitter, also when the click didn't focus it (Safari), with a fallback for a disabled (also through a disabled `<fieldset>`) or remounted button, and no jump on a later valid submit; a control without `Field.Error` (required `Checkbox`) is listed and linked; a control the summary cannot list gets focus; without a summary the first invalid control gets focus; reset, also with app errors.
- Groups: a required RadioGroup and CheckboxGroup submitted empty show the legend-named error on the group (`aria-invalid` on the radiogroup and on every checkbox), one summary entry each linked to the first enabled control, focus on the first control without a summary; fixing clears, reset clears; the app's `error` wins and `invalid={false}` suppresses; summary messages apply; axe with group errors.
- Messages from the prop and the provider; pass-through; outside `Form` throws; axe before submit, with the summary and after following a link.
- E2E (`e2e/form.spec.ts`): submit, summary focus, links focus fields, fixing and a valid submit, required groups submitted empty, axe in Chromium, Firefox and WebKit.
