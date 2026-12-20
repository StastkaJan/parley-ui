# MessageList + MessageBubble

The chat transcript: a scrollable log of user and assistant messages.

## API
`<MessageList autoScroll?={boolean}=true>{<MessageBubble …/>…}</MessageList>`
`<MessageBubble from="user|assistant" status?="streaming|done|error"="done" time?={Date} actions?={ReactNode} onRetry?>{content}</MessageBubble>`
- `actions`: usually a `<Menu>` ("⋯"), shown on hover/focus-within of the bubble and always on touch.
- `status="error"` shows an error line and a retry Button (if `onRetry`).

## Behaviour
- Auto-scroll to the newest message **only if** the user is already near the bottom (within 80px); otherwise show a "New messages" button that scrolls down. Uses `scrollIntoView({ block: 'end' })`; smooth only under no-preference reduced motion.
- `content-visibility: auto` + `contain-intrinsic-size` on bubbles, so long transcripts stay cheap to render (INP).
- Streaming: the bubble keeps its min-height while text grows, so no jumps.

## Anatomy
`div.parley-message-list[role="log"]` > `[data-slot="items"]`, `button[data-slot="jump"]`
`article.parley-message[data-from][data-status]` > `[data-slot="author"]` (visually hidden), `[data-slot="content"]`, `time[data-slot="time"]`, `[data-slot="actions"]`, `[data-slot="error"]`

## Keyboard
| Key | Action |
|---|---|
| Tab | Moves through interactive content (actions, links, retry); the log itself is one Tab stop (`tabIndex=0`) so it can be scrolled with arrows |

## Accessibility
- `role="log"` (implicitly `aria-live="polite"`), `aria-label` from messages.
- Each bubble is an `<article>` with a visually hidden author ("You" / "Assistant") so the log reads "Assistant: …".
- `status="streaming"` → `aria-busy="true"` on the bubble; screen readers announce the finished text once it's done, not every token.
- The time is `<time dateTime>` formatted with `Intl.DateTimeFormat` (locale from provider).

## CSS variables
`--parley-message-list-gap`, `--parley-message-list-padding`, `--parley-message-user-bg`, `--parley-message-user-color`, `--parley-message-assistant-bg`, `--parley-message-assistant-color`, `--parley-message-radius`, `--parley-message-max-width`

## Messages
- `messageList.label` = `"Conversation"`
- `messageList.jumpToLatest` = `"New messages"`
- `message.you` = `"You"`, `message.assistant` = `"Assistant"`
- `message.error` = `"Message failed to send"`, `message.retry` = `"Retry"`

## Tests
- Bubbles are articles with the author names; `role="log"` labelled; streaming sets `aria-busy`.
- Error status shows retry and calls `onRetry`.
- Auto-scroll: at the bottom → scrolls; scrolled up → shows the jump button instead (mock `scrollTop`/`scrollHeight`).
- axe.
