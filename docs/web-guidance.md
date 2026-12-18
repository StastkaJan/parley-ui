# Web guidance: the rules this library follows

Source: Google's web guidance (web.dev, Chrome for Developers, Baseline). Status checked 2026-11-30 against webstatus.dev; target and overlay rows updated 2026-12-18 (plan ADR-7). Every rule below is a review item: a component that breaks one is not done.

## 1. Browser target: Baseline

- **Target: Baseline 2025** (every feature that was Baseline by the end of 2025). [web.dev/baseline](https://web.dev/baseline)
- Features that became Baseline later (anchor positioning, `field-sizing`, …) are allowed only as **progressive enhancement**. The component must still work without them; gate with `@supports` or feature detection.
- Limited or experimental features (e.g. `interestfor`, `closedby`, `appearance: base-select`) are not relied on.
- Check status at [webstatus.dev](https://webstatus.dev) before adding a new feature, and note it in the component doc.

## 2. Use the platform before JavaScript

Where the platform covers keyboard, focus and semantics, we use the native element and style it (conventions.md §2 lists which components). **Overlays are the exception:** they use the vendored Zag machines (portal, focus trap, `aria-hidden` on siblings, scroll lock), not `<dialog>` or `popover`; see plan ADR-7. The rows marked *not used* stay here so the decision is visible.

| Need | Platform feature | Status | Our fallback |
|---|---|---|---|
| Modal | `<dialog>` + `showModal()` | Widely | *not used*: Zag dialog machine (ADR-7) |
| Open/close wiring | Invoker commands `commandfor` / `command` | Newly (2025-12) | *not used*: machine trigger props |
| Non-modal overlay (Menu, Tooltip) | `popover` attribute (`auto` / `manual`) | Newly (2025-01) | *not used*: Zag dismissable layer (ADR-7) |
| Position next to trigger | CSS anchor positioning | Newly (2026-12-08) | *not used yet*: Zag popper on `@floating-ui/dom` (ADR-5) |
| Enter/exit animation | CSS keyframes on `data-state` (Zag `presence` waits for `animationend`) | Widely | no animation under reduced motion |
| Form validation | Constraint validation API (`required`, `pattern`, `checkValidity()`, `validationMessage`), `:user-invalid` | Widely | — |
| Range / checkbox / radio / select | Native `<input type="range|checkbox|radio">`, `<select>`, styled with `appearance: none` / `accent-color` | Widely | — |
| Customisable select | `appearance: base-select`, `::picker(select)` | Limited (Chromium, Safari 27) | OS dropdown |
| Auto-growing textarea | `field-sizing: content` | Newly (2026-06) | fixed `rows` |
| Keyboard-only focus ring | `:focus-visible` | Widely | — |
| Light/dark tokens | `color-scheme` + `light-dark()` | Widely | — |
| Colour | `oklch()`, `color-mix()` | Widely | — |
| Style isolation | Cascade layers `@layer` | Widely | — |

**What the platform does not do comes from the vendored Zag machines:** hover-intent delays, roving focus and arrow keys, typeahead, dismiss layers, positioning and focus return. We never hand-write these. Native components use `useControllableState` for controlled/uncontrolled state.

Reading: [Anchor positioning](https://developer.chrome.com/docs/css-ui/anchor-positioning-api) · [Building a dialog component](https://web.dev/articles/building/a-dialog-component) · [Invoker commands](https://developer.chrome.com/blog/command-and-commandfor) · [Popover API](https://web.dev/blog/popover-api) · [Entry/exit animations](https://developer.chrome.com/blog/entry-exit-animations) · [field-sizing](https://developer.chrome.com/docs/css-ui/css-field-sizing) · [light-dark()](https://web.dev/articles/light-dark) · [Cascade layers](https://developer.chrome.com/blog/cascade-layers)

## 3. Accessibility

**Target:** WCAG 2.2 level AA. We test against it; we never claim conformance.

**Results:** `apps/docs` page "Accessibility results" lists, per component, the AT/browser pairs tested and the date. Each release note links to it.

**AT gate:**
- **Each phase:** NVDA + Firefox, and VoiceOver + Safari on macOS, for every component in the phase.
- **At 1.0:** the full matrix adds NVDA + Chrome, VoiceOver on iOS and TalkBack on Android.
- **Each PR that changes behaviour:** at least one pair, or an explicit "not tested with AT" line in the PR.

From [Learn Accessibility](https://web.dev/learn/accessibility) and the web.dev "Building a … component" series ([button](https://web.dev/articles/building/a-button-component), [switch](https://web.dev/articles/building/a-switch-component), [toast](https://web.dev/articles/building/a-toast-component)).

- **Semantic element first**: `<button>`, `<a href>`, `<label>`, `<input>`, `<fieldset>`. No `div` with `onClick`.
- **Keyboard complete**: every pointer action has a key path; Tab order follows visual order; no positive `tabindex`.
- **Visible focus**: `:focus-visible` ring, at least 2px with ≥3:1 contrast; never `outline: none` without a replacement. [Style focus](https://web.dev/articles/style-focus)
- **Target size**: at least 24×24 CSS px, and 44×44 (`--parley-size-target-touch`) where a component's README marks a part as a primary touch action. [Accessible tap targets](https://web.dev/articles/accessible-tap-targets)
- **Names and states**: every control has an accessible name. State is exposed through native attributes or ARIA (`aria-pressed`, `aria-checked`, `aria-invalid`, `aria-busy`), and CSS styles from those attributes, so look and semantics can't drift apart.
- **Live regions**: toasts and async status changes are announced (`role="status"`, `role="alert"` only for errors the user must act on), and nothing steals focus.
- **Reduced motion**: all motion sits inside `@media (prefers-reduced-motion: no-preference)`. [prefers-reduced-motion](https://web.dev/articles/prefers-reduced-motion)
- **Forms**: real `<label for>`; group related controls in `<fieldset>` + `<legend>`; errors linked with `aria-describedby` and shown after interaction (`:user-invalid`), not on load; keep native validation rules (`required`, `min`, `pattern`) instead of reinventing them; use the right `type`, `inputmode` and `autocomplete` so mobile keyboards and autofill work; on a failed submit, focus an error summary that links to each field. [Learn Forms](https://web.dev/learn/forms)

## 4. Performance (Core Web Vitals)

[Web Vitals](https://web.dev/articles/vitals) · [INP](https://web.dev/articles/inp) · [Optimize long tasks](https://web.dev/articles/optimize-long-tasks)

- **INP**: event handlers do the minimum and give visual feedback within the same frame. Heavy work (e.g. a long list) must not block input.
- **CLS**: components reserve their size. Content doesn't jump when async data arrives, and toasts overlay content instead of pushing it.
- **Small JS**: runtime dependencies are React (peer) and the packages the vendored Zag code imports (plan ADR-5: `@floating-ui/dom`, `proxy-compare`, `@internationalized/number`; `@internationalized/date` from Tier D); anything else needs an ADR. Behaviour is vendored Zag or native; each import stays inside its size budget (plan §5).
- **CSS ships separately** in one `@layer parley` stylesheet, so consumers can override it without fighting specificity.
