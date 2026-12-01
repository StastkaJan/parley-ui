# TypingIndicator

Shows that the assistant is preparing an answer.

## API
`<TypingIndicator visible?={boolean}=true messages?>`

## Behaviour
- Three dots in an assistant-style bubble. The animation runs only under `prefers-reduced-motion: no-preference`; with reduced motion, the dots are static at different opacity.
- Appears after a short delay (300ms, CSS `animation-delay`) so very fast answers don't flash it.

## Anatomy
`div.parley-typing[role="status"]` > `[data-slot="dots"]` (aria-hidden), `[data-slot="label"]` (visually hidden)

## Accessibility
- `role="status"` with visually hidden text, so it's announced once when it appears, not repeatedly.
- `visible={false}` keeps the element (empty status), so the next appearance is announced; it doesn't unmount and remount the live region.

## CSS variables
`--parley-typing-dot-size`, `--parley-typing-dot-color`, `--parley-typing-bg`, `--parley-typing-duration`

## Messages
`typingIndicator.label` = `"Assistant is typing"`

## Tests
- Status role with the label text when visible; empty when not visible (same element); messages override; axe.
