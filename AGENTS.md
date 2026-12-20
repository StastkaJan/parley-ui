# parley-ui: rules for agents and contributors

A general-purpose, styled, accessible React component library. Behaviour comes from Zag.js state machines copied into this repo; styling is plain CSS variables; every built-in string is translatable. Other frameworks will follow on the same core and CSS.

## Read first
1. [docs/plan.md](docs/plan.md): decisions (ADRs), component tiers, roadmap. The current phase is the only one in scope.
2. [docs/conventions.md](docs/conventions.md): how a component is built, tested and documented.
3. [docs/web-guidance.md](docs/web-guidance.md): browser target, accessibility and performance rules.
4. [CONTRIBUTING.md](CONTRIBUTING.md): branches, commits, PRs, versioning, vendored code.
5. The component's `README.md`. READMEs written for v0.1 (`src/components/*`) are API drafts: their Behaviour, Anatomy and Tests sections get rewritten when the component is built.

**When files disagree:** plan.md ADRs win, then conventions.md / web-guidance.md / CONTRIBUTING.md, then this summary. Report the conflict instead of picking one silently.

The current phase is the "Current phase" line at the top of plan.md. Work outside it, or outside a README, needs the owner's OK (@StastkaJan). Ask, don't guess.

## Where things live
| Path | What |
|---|---|
| `packages/core/src/vendor/zag/` | Copied Zag.js code. Read-only except through the vendoring process (CONTRIBUTING.md) |
| `packages/core/src/` | Our shared TS: messages, utils, the React-free parts |
| `packages/styles/src/` | `tokens.css` and one `<name>.css` per component, all in `@layer parley` |
| `packages/react/src/<name>/` | `<Name>.tsx`, `<Name>.test.tsx`, `<Name>.stories.tsx`, `README.md`, `index.ts` |
| `apps/docs/` | Storybook and MDX docs pages |
| `e2e/` | Playwright specs |

## Commands
Node 24 (`.nvmrc`) and pnpm (`packageManager`).
- `pnpm check`: types, ESLint + Stylelint + Prettier, `vendor:check`, unit tests (Vitest browser mode in Chromium, plus Zag's copied tests)
- `pnpm test:e2e`: Playwright in Chromium, Firefox and WebKit against the built Storybook
- `pnpm test:visual [--update]`: screenshot diffs inside the pinned Playwright Docker image
- `pnpm build` · `pnpm size` · `pnpm pack:check` (tarball, publint, attw) · `pnpm types:floor`
- `pnpm storybook` · `pnpm upstream:diff` (Zag drift report)
- `@zag-js/*` imports resolve to `packages/core/src/vendor/zag/` (tsconfig `paths`, `vite.shared.ts`, tsdown alias). `@zag-js` is never an npm dependency.

## MUST
- Use the semantic element: `<button type="button">`, `<a href>` for navigation, a real `<label>`, `<fieldset>` + `<legend>`.
- Keep the keyboard path complete, per the README's keyboard table. Show a visible `:focus-visible` ring. Overlays return focus to their trigger.
- Build each component the way conventions.md §2 assigns it: plain markup, a native element, or a Zag machine. Never hand-write focus traps, dismiss logic, typeahead or positioning.
- Spread rest props on the root, merge `className`, and accept `ref` as a prop (React 19). Give stateful props a controlled + uncontrolled trio. Visual options are string enums.
- Style only from tokens and `--parley-<component>-*` variables. Select on `data-part` / `data-state` / `aria-*`. Use logical properties.
- Route every user-visible or screen-reader string through `messages`, and add the key to both `en` and `cs`.
- Ship each component with a keyboard test, an axe test in every state that changes the DOM or ARIA, a story per state, a docs page and a changeset.
- Bug fixes: show the test failing on the old code and passing on the new.
- Run `pnpm check` before saying something is done. Say what was tested (which browsers and screen readers) and what was not.

## MUST NOT
- `div` or `span` with `onClick`, positive `tabindex`, or `outline: none` without a `:focus-visible` replacement.
- `role="menu"` for site navigation, or `role="grid"` for card layouts.
- Raw colours, px values or z-index outside `tokens.css` (exceptions in conventions.md §4).
- String literals in JSX that a user sees or hears.
- `dangerouslySetInnerHTML`, or URLs rendered without the protocol allowlist (`http:`, `https:`, `mailto:`).
- Editing `vendor/` without an `UPSTREAM.md` row. Adding a runtime dependency without an ADR in plan.md.
- Default exports, or `any` outside `vendor/`.
- Claiming "WCAG compliant" or "accessible" without listing what was tested.
- Using props or APIs that the types, README or stories don't document.
