# Composer

The message input at the bottom of a chat: a growing text area, a send button, and a slot for extra controls (VoiceButton).

## API
`<Composer onSend(text: string) disabled?={boolean} busy?={boolean} placeholder?={string} maxLength?={number} startSlot?={ReactNode} endSlot?={ReactNode} messages?>`
- `busy`: the assistant is answering; sending is blocked and the send button shows `loading`.
- Uncontrolled by default; `value` / `onValueChange` available for drafts.

## Behaviour
- A `<form>` containing a `<Textarea>` (auto-grow, max 6 rows) and a submit `Button` (`iconOnly`).
- Enter sends; Shift+Enter inserts a newline; **Enter during IME composition doesn't send** (`event.nativeEvent.isComposing`).
- Whitespace-only text can't be sent (the button is `aria-disabled`, not `disabled`, so it stays focusable and explains why via a Tooltip).
- After sending: clear, keep focus in the textarea.
- `maxLength`: a counter appears in the last 20 % (`role="status"`, polite).

## Anatomy
`form.parley-composer[data-busy]` > `[data-slot="start"]`, `textarea[data-slot="input"]`, `[data-slot="end"]`, `button[data-slot="send"]`, `[data-slot="counter"]`

## Keyboard
| Key | Action |
|---|---|
| Enter | Send |
| Shift + Enter | New line |

## Accessibility
- The textarea has a visually hidden label (messages), since the placeholder isn't a label.
- The send button is ≥ 44×44 (primary touch action).

## CSS variables
`--parley-composer-bg`, `--parley-composer-border`, `--parley-composer-radius`, `--parley-composer-padding`, `--parley-composer-gap`

## Messages
- `composer.label` = `"Message"`
- `composer.send` = `"Send"`
- `composer.emptyHint` = `"Type a message first"`
- `composer.counter` = `(left) => \`${left} characters left\``

## Tests
- Enter sends trimmed text, clears, keeps focus; Shift+Enter adds a newline; whitespace doesn't send; IME composition doesn't send (`isComposing` event).
- `busy` blocks sending; the counter appears near the limit; messages override the label; axe.
