# VoiceButton

Starts and stops voice input. The component only manages UI state; the consumer runs the actual speech API.

## API
`<VoiceButton state?="idle|listening|processing"="idle" onStart?() onStop?() mode?="toggle|hold"="toggle" level?={number 0–1} disabled? messages?>`
- `toggle`: click starts, click stops. `hold`: press-and-hold (pointer or Space held) talks, release stops.
- `level`: optional input volume; drives a pulsing ring via `--parley-voice-level` (no extra JS animation).

## Behaviour
- A `Button` (`iconOnly`, ≥ 44×44) with `aria-pressed={state === 'listening'}`.
- `processing`: `aria-busy="true"`, spinner, clicks ignored.
- `hold` mode: `pointerdown` → `onStart`, `pointerup`/`pointercancel`/`blur` → `onStop`; keyboard: Space keydown (no repeat) → start, keyup → stop. Enter acts as toggle so it's usable without holding.
- A state change is announced through a polite visually hidden `role="status"` ("Listening…", "Stopped").

## Anatomy
`button.parley-voice-button[data-state][data-mode]` > `[data-slot="icon"]`, `[data-slot="level"]` (aria-hidden ring); `[data-slot="status"]` (visually hidden live text)

## Keyboard
| Key | Action |
|---|---|
| Enter / Space | Toggle (toggle mode) |
| hold Space | Talk while held (hold mode) |
| Enter | Toggle (hold mode, for users who can't hold) |

## Accessibility
- The name changes with state (`messages.start` / `messages.stop`); `aria-pressed` conveys on/off.
- Listening is shown by icon change + ring, not colour only.
- The level ring is static under reduced motion.

## CSS variables
`--parley-voice-size`, `--parley-voice-bg`, `--parley-voice-bg-listening`, `--parley-voice-ring`, `--parley-voice-icon`

## Messages
- `voiceButton.start` = `"Start voice input"`
- `voiceButton.stop` = `"Stop voice input"`
- `voiceButton.processing` = `"Processing voice input"`
- `voiceButton.listening` = `"Listening…"`, `voiceButton.stopped` = `"Stopped"`

## Tests
- Toggle mode: click and Enter fire `onStart`/`onStop` by state; the name and `aria-pressed` follow `state`.
- Hold mode: Space down → start, up → stop; key repeat doesn't fire twice; blur stops.
- `processing` ignores clicks and sets `aria-busy`; status text announced; axe in every state.
