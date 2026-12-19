# Alert

A static message box that tells the user about a state: a note, a success, a warning or an error.

## When to use
- **Use** for a message that belongs to a page or a section and stays there: "Your trial ends in 3 days", "This form has errors".
- **Don't use** for a passing notification (Toast), a question that blocks work (AlertDialog) or an error on one field (`Field.Error`).

## API
`<Alert.Root tone? messages?>` > `<Alert.Title>`, `<Alert.Description>`

| Part | Props | Notes |
|---|---|---|
| `Alert.Root` | `tone?: "info" \| "success" \| "warning" \| "danger"` (default `"info"`), `messages?: MessageOverrides<"alert">` | `div` with the tone's icon and hidden tone name |
| `Alert.Title` | | `div`, bold. Not a heading element; put an `h2`…`h6` inside if the page outline needs one |
| `Alert.Description` | | `div` |

Every part accepts `className`, rest props and `ref`. Children of `Alert.Root` go after the hidden tone name, inside `[data-part="content"]`.

**Dynamic alerts:** the root has no `role`, because a static message is not a live region. When you insert an alert after the page has loaded and it must be announced, pass `role="alert"` (urgent, interrupts: an error the user must act on) or `role="status"` (polite: a success or a note). Render the live region before you put text in it, or some screen readers miss it.

## Anatomy
`div.parley-alert[data-scope="alert"][data-part="root"][data-tone]` > `svg[data-part="icon"]` (`aria-hidden`), `div[data-part="content"]` (> `span.parley-visually-hidden` tone name, `div.parley-alert-title[data-part="title"]`, `div.parley-alert-description[data-part="description"]`)

## Keyboard
None. The alert is not focusable; links or buttons inside keep their own keyboard behaviour.

## Accessibility
- Colour is not the only signal (WCAG 1.4.1): each tone has its own icon shape, and the text starts with a visually hidden tone name ("Warning", "Error", …) from messages.
- The icon is decorative (`aria-hidden`), so the tone is announced once, from the hidden text.
- No live region by default (see above), so a page with alerts on load does not announce them all.
- In `forced-colors` the border and icon use `CanvasText`; the icon shapes still tell the tones apart.

## Screen readers
- Read in reading order as "Warning <title> <description>". With `role="alert"` it is also announced when inserted.
- Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-alert-bg`, `--parley-alert-color`, `--parley-alert-border`, `--parley-alert-radius`, `--parley-alert-padding`, `--parley-alert-gap`, `--parley-alert-icon-color`, `--parley-alert-title-font-weight`. Background and border are mixed from the tone colour with `color-mix(in oklch, …)`.

## Messages
| Key | en | Use |
|---|---|---|
| `alert.info` | `Note` | Hidden tone name for `info` |
| `alert.success` | `Success` | Hidden tone name for `success` |
| `alert.warning` | `Warning` | Hidden tone name for `warning` |
| `alert.danger` | `Error` | Hidden tone name for `danger` |

## Tests
- No role by default; `role="alert"` and `role="status"` pass through; each tone's hidden name starts the text and the icon is hidden.
- Not focusable (Tab goes to a link inside); pass-through on every part; messages through the prop and the provider; axe on every tone and with `role="alert"`.
