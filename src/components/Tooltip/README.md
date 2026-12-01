# Tooltip

A short text hint for a control, shown on hover and keyboard focus (e.g. "Hold to talk" on the voice button). Never put interactive content or essential information in it.

## API
`<Tooltip content={ReactNode} side?="top|bottom|left|right"="top" openDelay?={number}=500 open? defaultOpen? onOpenChange?>{trigger}</Tooltip>`
- `children` must be a single element that accepts `ref` and event props (our Button, or any element); Tooltip merges its props into it (`cloneElement`, merging handlers and `aria-describedby`).

## Behaviour
- The tooltip element has `popover="manual"` (top layer, no clipping by `overflow: hidden` parents) and `role="tooltip"`.
- Position: `useAnchorPosition` → CSS anchor positioning (`position-area` from `side`, `position-try-fallbacks: flip-block, flip-inline`); fallback: JS coordinates.
- Open/close: `useHoverIntent`: hover → after `openDelay`; keyboard focus → immediately; leave/blur → after 100ms; pointer can move onto the tooltip without it closing; Esc closes.
- Only one tooltip open at a time (module-level "current" reference closes the previous one).

## Anatomy
`[data-slot="trigger"]` (the child) · `div.parley-tooltip[popover][role="tooltip"][data-side]` > `[data-slot="content"]`, `[data-slot="arrow"]`

## Keyboard
| Key | Action |
|---|---|
| Tab to trigger | Show immediately |
| Esc | Hide (focus stays on the trigger) |

## Accessibility
- The trigger gets `aria-describedby` → the tooltip id **always** (not only when open), so screen readers read it as the description.
- An icon-only trigger still needs its own `aria-label`; the tooltip is the description, not the name.
- WCAG 1.4.13: dismissible (Esc), hoverable, persistent until leave.

## CSS variables
`--parley-tooltip-bg`, `--parley-tooltip-text`, `--parley-tooltip-radius`, `--parley-tooltip-padding`, `--parley-tooltip-offset`, `--parley-tooltip-max-width`

## Messages
None (content is a prop).

## Tests
- Focus shows it (fake timers: no delay); hover shows after 500ms, not at 499; Esc hides; `aria-describedby` points to it; existing child handlers still run.
- axe while open.

## E2E
`e2e/tooltip.spec.ts`: position next to the trigger, flip near the viewport edge.
