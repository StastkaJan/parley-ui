# Vue portability spike (phase 2)

Plan §7 asks: can a Vue package reuse our core, CSS and messages? This spike renders four things in Vue 3.5 through the vendored `@zag-js/vue` binding and tests them in Vitest browser mode (`pnpm exec vitest run --project vue-spike`):

| Case | What is shared with React | Result |
|---|---|---|
| Dialog | `@zag-js/dialog` machine, `dialog.css`, the `dialog` message slice | Opens, `aria-modal`, focus inside, outside `inert` (our vendor patch works in Vue too), Escape closes and focus returns, axe clean |
| Menu | `@zag-js/menu` machine | Arrow keys move the highlight, Enter selects, focus returns |
| Checkbox | native markup and `checkbox.css` (no machine) | Same look (`appearance: none` from the shared CSS), `v-model`, axe clean |
| Translated string | `resolveMessages` and `cs` from `@parley-ui/core/messages` | A Vue provider gives "Zavřít"; a prop override wins over it |

Mutation check: renaming the Dialog class and dropping the message label make 2 of the 4 tests fail.

## Findings for `parley-ui-vue` (1.x)
- **It works without touching core.** Machines, the inert patch, CSS and messages are reused as they are.
- **The markup contract is copied by hand.** Class names (`parley-dialog`, …) and data attributes (`data-variant`, `data-size`, …) are written again in each framework. Before a second framework ships, move them into core as constants per component, so the two can't drift.
- **Presence needs a Vue twin.** `usePresence` is React-only; the spike unmounts at once on close, so there is no exit animation. Zag's own Vue `Presence` example shows the shape.
- **The provider is about 15 lines** (`provide`/`inject` over `resolveMessages`). Locale and `dir` would follow the same pattern.
- `Teleport` replaces `Portal`; Vue 3.5 `useId` replaces React's.

This folder is not published. It has its own `tsconfig.json` without `exactOptionalPropertyTypes`, because Vue's `h()` types reject `undefined` in optional props under that flag; a real Vue package would need the same or wrapper types.
