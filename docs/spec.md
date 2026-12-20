# parley-ui: scope

A general-purpose, styled, accessible React 19 + TypeScript component library, published to npm as `parley-ui`. It is meant to be maintained and used, not a demo.

- **Behaviour:** Zag.js state machines copied into the repo (no behaviour dependency), or native elements where the platform is enough.
- **Look:** plain CSS in `@layer parley`, themed entirely with CSS variables. No Tailwind, no CSS-in-JS.
- **Text:** every built-in string is translatable (`en`, `cs`), with RTL and `Intl` support.
- **Later:** other frameworks (Vue first) on the same core and CSS, and an AI chat and voice module.

## Support

| What | Supported | Changing it |
|---|---|---|
| React | `^19.0.0` (peer) | Raising the floor is a major change |
| Browsers | Baseline 2025 (docs/web-guidance.md §1) | Moving to a later Baseline year is a major change |
| TypeScript | **5.9** and newer, for consumers. CI type-checks a consumer project against 5.9 and the latest (`pnpm types:floor`). The repo itself builds with 6.0 (typescript-eslint supports < 6.1). | Raising the minimum is a major change |
| Module format | ESM only, with `.d.ts` types. Each component entry starts with `"use client"` so it works in React Server Components apps (Next.js App Router) | — |
| SSR | No `window` / `document` at module scope; ids from `useId`. Hydration is tested in phase 0 with `renderToString` + `hydrateRoot` | — |
| Contributors | Node 24 LTS, pnpm (CONTRIBUTING.md §1) | — |

## Docs map

| File | What it defines |
|---|---|
| [plan.md](plan.md) | Decisions (ADRs), component tiers, roadmap, verification. **The current phase defines what is in scope.** |
| [conventions.md](conventions.md) | How a component is built, styled, translated, tested and documented, and how each rule is enforced |
| [web-guidance.md](web-guidance.md) | Browser target, accessibility and performance rules |
| [chat-module.md](chat-module.md) | The later chat and voice module |
| [../CONTRIBUTING.md](../CONTRIBUTING.md) | Workflow: branches, commits, versioning, releases, vendored code |
| [../AGENTS.md](../AGENTS.md) | Hard rules, short form |
| `src/components/<Name>/README.md` | v0.1 API drafts. They move to `packages/react/src/<name>/README.md` and are finished when the component is built. |

## Superseded from v0.1 (2026-12-01)
- The chat-only purpose and the portfolio goal.
- Our own hooks (`src/hooks/README.md`).
- `<dialog>` / `popover` overlays.
- `data-slot` anatomy.
- Jest + jsdom.
- The single 15 kB budget.
- The 3.5-hour build plan.

The reasons are in plan.md §1 and §5.
