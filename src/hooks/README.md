# Hooks (superseded)

> Superseded on 2026-12-18. Behaviour now comes from vendored Zag.js machines (docs/plan.md ADR-1). Only `useControllableState` survives, as an export for consumers. The rest of this file is kept for its test ideas.

Shared behaviour. Each hook lives in `src/hooks/<hookName>.ts` with `<hookName>.test.ts` next to it. Hooks are internal (not exported from `src/index.ts`) except `useControllableState`, so consumers can build their own components the same way.

Rules: no DOM listeners at module scope; SSR-safe (no `window` access outside effects/handlers); every hook tested on its own with `renderHook` or a tiny test component.

## useControllableState
`useControllableState<T>({ value, defaultValue, onChange }) → [state, setState]`
- `value !== undefined` → controlled: `setState` only calls `onChange`.
- Otherwise uncontrolled: internal state + `onChange`.
- Dev warning if a component switches between controlled and uncontrolled.
- Used by: Checkbox, RadioGroup, Switch, Select, Combobox, Slider, NumberField, Dialog, Menu, Tabs.
- Test: both modes; `onChange` fires once per change; the switch warning.

## useRovingFocus
`useRovingFocus({ orientation: 'horizontal'|'vertical', loop = true, dir }) → { getItemProps(index, { disabled }), focusFirst(), focusLast() }`
- One item has `tabIndex=0`, the rest `-1`.
- Arrows by orientation (`dir="rtl"` flips ←/→), Home/End; skips disabled items; wraps when `loop`.
- Returns the active index; the caller decides whether focus selects (Tabs automatic) or not.
- Used by: Tabs, Menu.
- Test: arrows, wrap, Home/End, disabled skipped, rtl flip.

## useTypeahead
`useTypeahead({ items, getLabel, onMatch, timeout = 500 }) → onKeyDown`
- Buffers printable keys; matches the first label starting with the buffer (case- and accent-insensitive via `localeCompare` with `sensitivity: 'base'`), starting after the current item; repeating one letter cycles.
- Used by: Menu.
- Test: single letter, multi-letter buffer, reset after timeout (fake timers), cycling, Czech diacritics ("č" matches "c").

## useHoverIntent
`useHoverIntent({ open, openDelay = 500, closeDelay = 100, onOpenChange }) → { triggerProps, floatingProps }`
- Takes the current `open` value from the component. Its own copy would go stale when the overlay is closed elsewhere.
- Hover opens after `openDelay`; **focus opens immediately**; leave/blur close after `closeDelay`; moving the pointer onto the floating element keeps it open; Esc closes.
- Ignores focus that came from a pointer only if `:focus-visible` doesn't match.
- Used by: Tooltip.
- Test: delays with fake timers, instant focus, Esc, hover bridge.

## useAnchorPosition
`useAnchorPosition(triggerRef, floatingRef, { side, align, offset }) → void`
- If `CSS.supports('anchor-name: --a')`: sets `anchor-name` on the trigger and `position-anchor` on the floating element (unique names from `useId`). CSS does the rest (`position-area`, `position-try-fallbacks: flip-block`).
- Otherwise: on open, scroll and resize computes `top`/`left` from `getBoundingClientRect`, with a flip when it overflows the viewport.
- Used by: Tooltip, Menu, Combobox.
- Test: the fallback branch with a mocked `CSS.supports` and rects; the native branch sets the properties. Real placement is checked in e2e.

## useActiveDescendant
`useActiveDescendant({ items, getId, loop }) → { activeId, activeIndex, moveNext, movePrev, moveFirst, moveLast, reset }`
- Keeps focus in the input and moves only the active id; scrolls the active option into view (`block: 'nearest'`).
- Used by: Combobox.
- Test: moves, wraps, reset on items change, scrollIntoView called.

## useFormValidation
`useFormValidation(formRef, { messages }) → { errors, touched, validateField, validateAll, onBlur, summaryRef }`
- Reads native constraint validation (`validity`, `validationMessage`) for every element with a `name`; custom text per `ValidityState` key comes from messages (e.g. `valueMissing: (label) => \`Enter ${label}\``).
- Shows a field error after blur or after the first submit attempt.
- `validateAll()` returns the list of `{ name, id, label, message }` for the ErrorSummary.
- Used by: Form.
- Test: required/min/max/pattern mapped to messages; nothing shown before interaction; `validateAll` order follows the DOM.
