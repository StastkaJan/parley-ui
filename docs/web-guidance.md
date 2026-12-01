# Web guidance: the rules this library follows

Source: Google's web guidance (web.dev, Chrome for Developers, Baseline). Status checked 2026-11-30 against webstatus.dev. Every rule below is a review item: a component that breaks one is not done.

## 1. Browser target: Baseline

- **Target: Baseline Widely available** (supported in all core browsers for 30+ months). [web.dev/baseline](https://web.dev/baseline)
- **Baseline Newly available** features are allowed only as **progressive enhancement**. The component must still work without them; gate with `@supports` or feature detection.
- Limited or experimental features (e.g. `interestfor`, `closedby`, `appearance: base-select`) are not relied on.
- Check status at [webstatus.dev](https://webstatus.dev) before adding a new feature, and note it in the component doc.

## 2. Use the platform before JavaScript

The browser already handles focus, top layer, Esc and light dismiss for these. We style them; we don't re-implement them.

| Need | Platform feature | Status | Our fallback |
|---|---|---|---|
| Modal | `<dialog>` + `showModal()` | Widely | none needed |
| Open/close wiring | Invoker commands `commandfor` / `command` | Newly (2025-12) | `onClick` calls `showModal()` / `close()` |
| Non-modal overlay (Menu, Tooltip) | `popover` attribute (`auto` / `manual`) | Newly (2025-01) | none planned; all target browsers have it |
| Position next to trigger | CSS anchor positioning (`position-anchor`, `position-area`, `position-try-fallbacks`) | Core properties Newly (2026-01) | `useAnchorPosition` sets coordinates from `getBoundingClientRect` |
| Enter/exit animation | `@starting-style`, `transition-behavior: allow-discrete` | Newly (2024-08) | no animation, still works |
| Form validation | Constraint validation API (`required`, `pattern`, `checkValidity()`, `validationMessage`), `:user-invalid` | Widely | — |
| Range / checkbox / radio / select | Native `<input type="range|checkbox|radio">`, `<select>`, styled with `appearance: none` / `accent-color` | Widely | — |
| Customisable select | `appearance: base-select`, `::picker(select)` | Limited (Chromium, Safari 27) | OS dropdown |
| Auto-growing textarea | `field-sizing: content` | Newly (2026-06) | fixed `rows` |
| Keyboard-only focus ring | `:focus-visible` | Widely | — |
| Light/dark tokens | `color-scheme` + `light-dark()` | Widely | — |
| Colour | `oklch()`, `color-mix()` | Widely | — |
| Style isolation | Cascade layers `@layer` | Widely | — |

**What the platform does not do, so React does:** hover-intent delays (`interestfor` is experimental), roving focus and arrow keys for Tabs and Menu, typeahead, controlled/uncontrolled state, and focus return for popovers. This lives in our own hooks, not in a library.

Reading: [Anchor positioning](https://developer.chrome.com/docs/css-ui/anchor-positioning-api) · [Building a dialog component](https://web.dev/articles/building/a-dialog-component) · [Invoker commands](https://developer.chrome.com/blog/command-and-commandfor) · [Popover API](https://web.dev/blog/popover-api) · [Entry/exit animations](https://developer.chrome.com/blog/entry-exit-animations) · [field-sizing](https://developer.chrome.com/docs/css-ui/css-field-sizing) · [light-dark()](https://web.dev/articles/light-dark) · [Cascade layers](https://developer.chrome.com/blog/cascade-layers)

## 3. Accessibility

From [Learn Accessibility](https://web.dev/learn/accessibility) and the web.dev "Building a … component" series ([button](https://web.dev/articles/building/a-button-component), [switch](https://web.dev/articles/building/a-switch-component), [toast](https://web.dev/articles/building/a-toast-component)).

- **Semantic element first**: `<button>`, `<label>`, `<input>`, `<dialog>`. No `div` with `onClick`.
- **Keyboard complete**: every pointer action has a key path; Tab order follows visual order; no positive `tabindex`.
- **Visible focus**: `:focus-visible` ring, at least 2px with ≥3:1 contrast; never `outline: none` without a replacement. [Style focus](https://web.dev/articles/style-focus)
- **Target size**: at least 24×24 CSS px, and 44×44 for primary touch actions (send and voice). [Accessible tap targets](https://web.dev/articles/accessible-tap-targets)
- **Names and states**: every control has an accessible name. State is exposed through native attributes or ARIA (`aria-pressed`, `aria-checked`, `aria-invalid`, `aria-busy`), and CSS styles from those attributes, so look and semantics can't drift apart.
- **Live regions**: new bot messages and toasts are announced (`role="log"` / `role="status"`), and nothing steals focus.
- **Reduced motion**: all motion sits inside `@media (prefers-reduced-motion: no-preference)`. [prefers-reduced-motion](https://web.dev/articles/prefers-reduced-motion)
- **Forms**: real `<label for>`; group related controls in `<fieldset>` + `<legend>`; errors linked with `aria-describedby` and shown after interaction (`:user-invalid`), not on load; keep native validation rules (`required`, `min`, `pattern`) instead of reinventing them; use the right `type`, `inputmode` and `autocomplete` so mobile keyboards and autofill work; on a failed submit, focus an error summary that links to each field. [Learn Forms](https://web.dev/learn/forms)

## 4. Performance (Core Web Vitals)

[Web Vitals](https://web.dev/articles/vitals) · [INP](https://web.dev/articles/inp) · [Optimize long tasks](https://web.dev/articles/optimize-long-tasks)

- **INP**: event handlers do the minimum and give visual feedback within the same frame. Heavy work (e.g. a long message list) must not block input.
- **CLS**: components reserve their size. Bubbles don't jump when streaming text arrives, and toasts overlay content instead of pushing it.
- **Small JS**: no runtime dependencies besides React. Behaviour comes from the platform, so most components are thin wrappers.
- **CSS ships separately** in one `@layer parley` stylesheet, so consumers can override it without fighting specificity.
