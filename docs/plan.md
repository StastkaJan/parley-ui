# parley-ui: plan for a general-purpose UI library (v1.0)

Status: **approved direction**.

**Current phase: 4 (1.0).** Phases 0–3 are done (2026-12-18). This line is the single place that tracks the current phase; update it when a phase is done.

**Owner decisions (2026-12-18):**
- A maintained library, not a portfolio piece.
- General-purpose.
- Behaviour copied into the repo from an upstream headless library, not used as a dependency, so that more languages can be supported later.
- npm name `parley-ui`.

**Also decided (2026-12-18):**
- "More languages" means other **frameworks** (Vue, Svelte, web components), so behaviour is copied from Zag.js (ADR-1).
- 1.0 ships before the chat module.
- No npm org; later framework packages get unscoped names (e.g. `parley-ui-vue`).

Related documents:
- [chat-module.md](chat-module.md): detail for the chat and voice module.
- The v0.1 docs (spec.md, conventions.md, web-guidance.md, the component READMEs) stay the base for conventions. §9 lists the edits they need.

## 1. Where we are

The repo has docs only and no code: 29 Markdown files from 2026-12-01.

- **Still valid from v0.1:**
  - CSS-variable theming in `@layer parley`.
  - Every string goes through `messages` (en and cs).
  - The test bar: keyboard script, axe, controlled and uncontrolled state, a mutation check.
  - `data-*` state styling (the anatomy attribute changes to `data-part`, ADR-3).
  - Playwright in 3 browsers.
  - A size budget.
  - Most of the 21 component READMEs, as API drafts.
- **Replaced:**
  - "Own hooks, no behaviour library" becomes a vendored behaviour core (ADR-1).
  - The chat-only scope becomes general-purpose, with chat as a module.
  - The single 15 kB budget becomes a budget per component.
  - The browser target becomes **Baseline 2025** (the old one contradicted itself; details in chat-module.md §1).

## 2. Problem and success metric

**Problem.** React teams that want a styled, accessible component set without Tailwind can pick Mantine (React only) or MUI (Material look, Emotion runtime). Headless sets (Base UI, Radix, React Aria, Ark) need you to write all the CSS. shadcn needs Tailwind and copy-in. None of them gives all of the following together:
- a finished look you theme with plain CSS variables
- translatable built-in strings
- published screen-reader test results
- a path to other frameworks with the same CSS and anatomy

**Success at 1.0:**

| Metric | Target | How it is measured |
|---|---|---|
| Coverage | The Tier A–C components in §6 ship with docs, stories and tests | The definition of done in conventions.md |
| Accessibility | axe 0 violations in every open state. Every README keyboard table passes. The AT gate passes per phase (§7). | Vitest + axe-core, Playwright, dated manual results |
| Theming | One full custom theme using only CSS variables | `theme.spec.ts` + screenshot diff |
| i18n | Every built-in string exists in `en` and `cs`. RTL stories pass. | A key-parity test, screenshot diffs |
| Size | Each component's import stays inside its budget (§5) | size-limit in CI |
| Portable core | The phase 2 Vue spike renders Dialog, Menu, a native Checkbox and a translated string from the same core, CSS and messages | The spike's own tests |
| Upstream drift | Every vendored file records its upstream commit. The drift report runs monthly. | `scripts/upstream-diff`, run in CI |

## 3. Market

Numbers come from the component-library KB (npm downloads, week 2026-12-09).

| Library | Kind | Frameworks | Styling | Where parley differs |
|---|---|---|---|---|
| Base UI (36 M/wk) | headless | React | you write it | parley is styled and multi-framework |
| Radix (31 M/wk) | headless | React | you write it | as above |
| shadcn (19 M/wk) | copy-in | React (+ community Vue/Svelte ports) | Tailwind | parley needs no Tailwind and is versioned |
| MUI (16 M/wk) | styled | React | Emotion, Material look | parley is plain CSS and brand-neutral |
| React Aria (9 M/wk) | headless | React | you write it | parley is styled |
| Mantine (5 M/wk) | styled | React | plain CSS files | **closest rival on styling.** parley adds multi-framework, published AT results and the chat module |
| Chakra UI v3 (2.6 M/wk) | styled, built on Ark/Zag | React | Emotion runtime | **closest precedent on architecture.** It proves "styled on Zag" works. parley uses plain CSS instead of a runtime and isn't limited to React |
| Ark UI (1.7 M/wk React) | headless, built on Zag | React, Vue, Svelte, Solid | you write it (Park UI: Panda/Tailwind) | parley is styled with plain CSS |

**No general-purpose library ships accessible AI chat and voice components.** That is parley's second differentiator (chat-module.md).

## 4. Positioning

**parley-ui: an accessible, styled component library you theme with plain CSS. React first, same CSS and anatomy for other frameworks later, with AI chat built in.**

1. **Styled, but brand-neutral.** Tokens, then component variables, then `@layer`. No Tailwind and no CSS-in-JS runtime.
2. **Accessibility with proof.** Each release publishes its AT and browser results. The docs never claim "WCAG compliant".
3. **i18n built in.** No hard-coded strings, RTL, `Intl`. MUI and React Aria also ship locales, so this is table stakes done well, not a unique point.
4. **One behaviour core.** Vanilla TypeScript, with framework bindings on top. CSS, anatomy and tokens are shared across frameworks.
5. **Chat and voice module.** Streaming, tool calls and voice, built on the same primitives.

## 5. Architecture

```mermaid
C4Context
  title Context
  Person(dev, "App developer", "React today; Vue/Svelte later")
  Person(user, "End user", "Mouse, keyboard, touch, screen reader")
  System(parley, "parley-ui", "Styled components, tokens, i18n")
  System_Ext(upstream, "Upstream headless lib", "Zag.js, source copied in")
  System_Ext(browser, "Browser platform", "focus, Intl, native form controls")
  Rel(dev, parley, "npm install, theme with CSS variables")
  Rel(user, parley, "uses the UI")
  Rel(parley, upstream, "vendored source, monthly drift report")
  Rel(parley, browser, "focus, Intl, native form controls")
```

```mermaid
C4Container
  title Containers (pnpm monorepo)
  System_Boundary(repo, "parley-ui repo") {
    Container(core, "packages/core", "Vanilla TS", "Vendored state machines, DOM utils, positioning, i18n messages")
    Container(styles, "packages/styles", "CSS @layer parley", "Tokens + one CSS file per component, framework-free")
    Container(react, "packages/react -> npm parley-ui", "React 19", "Bindings + components, chat module at parley-ui/chat")
    Container(docs, "apps/docs", "Storybook", "Docs, stories, AT results; Cloudflare Pages")
    Container(future, "packages/vue, svelte, wc", "later", "Same core + styles")
  }
  Rel(react, core, "useMachine(machine) -> prop getters")
  Rel(react, styles, "class names + data-* anatomy")
  Rel(future, core, "same machines")
  Rel(future, styles, "same CSS")
```

**Publishing.** The npm package `parley-ui` is the React package. It bundles `core` and re-exports `parley-ui/styles.css` and per-component CSS. There is no npm org; later framework packages get unscoped names (`parley-ui-vue`, …), and `core` stays private inside the monorepo until a second framework ships.

**Size budgets.** Gzipped JS for a single named import, including the shared core it pulls in (paid once per page). Measured in phase 0 (2026-12-18, `.size-limit.js` probes on the vendored 1.49.4 code): a native component 0.3 kB, the smallest machine (Avatar) 5.7 kB, Dialog 18.5 kB, Combobox 32.6 kB (it includes `@floating-ui/dom`). The starting caps were 3 / 10 / 20 kB; machines alone exceed the last two, so the caps are set from the measurements plus about 15 % headroom:
- native or plain-markup component (Button, Switch): ≤ 3 kB
- simple machine (Avatar, ToggleGroup, Accordion, Pagination): ≤ 8 kB; ToggleGroup ≤ 8.5 kB since 2.0 (7.99 kB before, 8.03 kB with the toolbar roles that replace Zag's radio roles)
- machine that tracks the DOM or formats numbers (Tabs, ScrollArea, Slider, NumberField): ≤ 16 kB. Measured in phase 3: Tabs 10.1 kB, ScrollArea 10.9 kB (resize and scroll observers), Slider 14.0 kB (pointer tracking), NumberField 14.8 kB (includes `@internationalized/number`)
- overlay without positioning (Dialog, AlertDialog, Toast): ≤ 22 kB
- positioned or swipeable overlay (Popover, Menu, ContextMenu, Tooltip, HoverCard, Drawer): ≤ 36 kB. Measured in phase 2: Popover 31.7 kB (Floating UI, focus trap, scroll lock), Menu 34.3 kB, Drawer 29.9 kB (swipe and snap points), Tooltip 22.1 kB
- the whole package, as a guard against accidental growth rather than a per-page cost: ≤ 140 kB after phase 3 (125.3 kB measured; 77.5 kB after phase 2); raise it per phase with the measured value
- complex component (Combobox, Select, DatePicker): ≤ 38 kB
- full CSS: ≤ 30 kB

From 2.0 each component injects its own CSS plus the shared tokens and base (docs/specs/styled-by-default-and-api-cleanup.md §3), so a component's budget includes its CSS. Re-measured 2026-12-29: Button 1.0 → 3.0 kB (base 1.1 kB, shared, plus button 1.0 kB). The caps above became: native or plain-markup 5 kB (Form 4.4 kB and CheckboxGroup 4.4 kB after the 2.0 group errors), simple machine 11 kB (ToggleGroup 9.9 kB, so its own 8.5 kB cap folds back into the tier), DOM-tracking machine 19 kB, overlay without positioning 26 kB, positioned overlay 40 kB, complex component 41 kB, whole package 160 kB (149.2 kB measured). The phase 0 probes measure the core without CSS and keep their caps.

### Decisions (ADRs)

| # | Decision | Alternatives, and why they lost |
|---|---|---|
| ADR-1 | **Copy behaviour from Zag.js (MIT) into `packages/core`**: framework-agnostic machines, pinned to a release tag (1.49.4 to start). **Copy the `@zag-js/react` binding as-is** (about 12.5 kB unminified). It relies on core internals that are not semver-stable, so writing our own would mean re-deriving them. Base UI stays the **reference** for React API shape, docs structure and test cases. | **Copying Base UI** (MIT): it is React hooks on `@floating-ui/react-dom`, so every new framework means rewriting all behaviour. It is also missing a date picker, file upload, tree view and tags input; Zag has them. **Our own hooks (v0.1):** we would re-solve focus, typeahead, dismiss and positioning ourselves, the slowest path to a general set. **Ark UI as a dependency:** ruled out by the owner. Base UI would win if the goal were React only. |
| ADR-2 | **Vendor, don't fork.** Copy the machines we use plus everything they import (about 9 internal packages per overlay), together with Zag's own machine tests, into `packages/core/src/vendor/zag/`. Each file gets an `UPSTREAM.md` row with the upstream path, tag and any local edits. **Upgrade only to tagged releases, once per parley minor (at most quarterly), budget one day each.** | **Git submodule or subtree:** it pulls in the whole repo and its build. **A full fork:** too much to maintain. |
| ADR-3 | **Styled components with plain CSS**: tokens → `--parley-<component>-*` → `@layer parley`. **Anatomy is Zag's `data-scope` / `data-part` / `data-state` only.** `data-slot` from v0.1 is dropped, so no part carries two attributes. Native components set the same attributes by hand. | **Tailwind:** that is shadcn's lane, and it ties the CSS to one toolchain. **CSS-in-JS:** has a runtime cost and isn't framework-neutral. |
| ADR-4 | **Native where the platform is enough**: Input, Textarea, PasswordInput, Checkbox, CheckboxGroup (`<fieldset>`), RadioGroup (native radios), Switch (`<input type=checkbox role=switch>`), Toggle (`<button aria-pressed>`), simple Select, Collapsible (`<details>`), Progress, Meter, Separator. Everything else uses a machine. Native components are plain markup, so porting them is cheap. | **Machines everywhere:** adds bytes and diverges from native form behaviour. |
| ADR-5 | **Positioning: Zag's `popper` (vendored) with `@floating-ui/dom` as a runtime npm dependency** (MIT, framework-agnostic, 162 M/wk, so fixes keep arriving). The phase 0 dependency inventory found three more that the vendored packages import: `proxy-compare` (MIT, Zag `store`), `@internationalized/number` (Apache-2.0, `number-input`) and `csstype` (MIT, types only). They are runtime dependencies too, at the ranges Zag's tag expects (`vendor/zag/UPSTREAM.md`). Tier D adds `@internationalized/date` (Apache-2.0) for dates. | **Vendor floating-ui too:** more drift for no portability gain. **Anchor positioning only:** only Baseline Newly since 2026-12-08. |
| ADR-7 | **Overlays use Zag's DOM model**: a portal, `role=dialog` on a `div`, focus trap, `aria-hidden` on siblings, scroll lock, and a z-index scale from tokens. **No `<dialog>`, `popover` or top layer.** This is the same model as Base UI, Ark and Chakra. | **Patching the machines to use `showModal`/`popover`:** these are local edits to the most complex code, re-merged on every upgrade, which defeats vendoring. Revisit when the platform versions are Baseline Widely and Zag adopts them. **One local patch (phase 0):** the outside of a modal is marked `inert` instead of `aria-hidden`, using upstream's own `suppressOthers`; `aria-hidden` left focusable elements behind the modal (axe `aria-hidden-focus`). |
| ADR-6 | **Messages for every built-in string**: v0.1's design, kept. Where a copied machine has a `translations` prop, `messages` feeds it. Any English string hard-coded in copied code is replaced and noted in `UPSTREAM.md`. | **English hard-coded in the copied code:** blocks i18n. |

**Licence duty.** Keep Zag's MIT notice in `packages/core/src/vendor/zag/LICENSE`, and list it in `THIRD_PARTY_NOTICES.md` (generated by `scripts/notices.mjs` at build time), shipped in the npm tarball. `@internationalized/number` is an npm dependency, not bundled, so its Apache-2.0 notice ships with it. The same applies to any Base UI code copied as reference tests. Tier D adds the Apache-2.0 notice for `@internationalized/date`.

**Folder layout:** see conventions.md §1.

## 6. Component inventory

Tiers decide the order. Each component starts with its README (API, anatomy, keyboard, messages, CSS variables, tests) before any code.

| Tier | Components | Source |
|---|---|---|
| **A: actions, form, display** | Button, Toggle, ToggleGroup, Field (Label, Description, Error), Fieldset, Input, Textarea, PasswordInput, Checkbox, CheckboxGroup, RadioGroup, Switch, NativeSelect, Separator, Avatar, Badge, Card, Spinner, Skeleton, Kbd, VisuallyHidden, Alert | Native or plain markup per conventions.md §2; machines for ToggleGroup and Avatar |
| **B: overlays** | Dialog, AlertDialog, Drawer, Popover, Tooltip, HoverCard, Menu (ContextMenu folded into `Menu.ContextTrigger` in 2.0), Toast | Zag: dialog, popover, tooltip, hover-card, menu, toast, presence, dismissable, focus-trap |
| **C: selection, navigation, structure** | Combobox, Select (custom listbox), Slider, NumberField, Tabs, Accordion, Collapsible, Progress, Meter, Pagination, Breadcrumb, ScrollArea, Form + ErrorSummary, Table (styled HTML) | Zag: combobox, select, slider, number-input, tabs, accordion, collapsible, pagination, scroll-area |
| **D: advanced (1.x)** | DatePicker + Calendar, FileUpload, TagsInput, PinInput, TreeView, NavigationMenu, Menubar, Splitter, Toolbar | Zag; Toolbar has no Zag machine (checked 1.49.4), so it needs an ADR before work starts |
| **Chat module** | MessageList, Message, Composer, MessageActions, Suggestions, Reasoning, ToolCall, Sources, CodeBlock, Attachments, VoiceButton, AudioVisualizer, Transcript | chat-module.md |

## 7. Roadmap

Each phase ends releasable on npm (0.x). Effort is a rough estimate for one developer working with coding agents.

| Phase | Content | Effort |
|---|---|---|
| 0 Foundation | Monorepo (pnpm). The **dependency inventory**: every Zag internal package that Tiers A–C need, pinned to the tag. Vendoring, `UPSTREAM.md`, `scripts/upstream-diff`, the copied React binding. **Motion proof:** a Dialog exit animation through `presence` + keyframes. **Measure gzip** for Button, Dialog and Combobox, then fix the budgets in §5. Tokens (colour, space, size, radius, type, motion), messages (en, cs), Storybook, **Vitest browser mode** (real focus and layout, no jsdom polyfills), LICENSE, SECURITY.md, CODE_OF_CONDUCT.md, `.github` templates, Renovate, lint, changesets, npm trusted publishing, `attw` + `publint`, size-limit, visual regression (Chromium, pinned Playwright image), the doc edits in §9 | 1–1.5 weeks |
| 1 Tier A | **Step 0:** write the 13 missing READMEs (Toggle, ToggleGroup, Fieldset, PasswordInput, Separator, Avatar, Badge, Card, Spinner, Skeleton, Kbd, VisuallyHidden, Alert) and update the 8 existing ones: Behaviour, Anatomy and Tests change to Zag anatomy or native. Then Button → Field + Input + Textarea → Checkbox / Switch / Radio → the rest. | 3 weeks |
| 2 Tier B + portability spike | Shared layer stack (Esc / outside press reach only the topmost layer), then Dialog → Popover → Menu → Tooltip → Toast → the rest. **Spike:** in Vue, using the vendored `@zag-js/vue` binding, render Dialog and Menu (machines), Checkbox (native) and one translated string through `messages`. Ark already proves that the machines run in Vue; the spike tests our own layer: CSS, messages and native markup. Each README's Behaviour, Anatomy and Tests sections are rewritten as each component is built. | 3.5 weeks |
| 3 Tier C | Combobox first (the riskiest), then the rest. AT gate on Combobox before moving on. READMEs are rewritten as each component is built. | 4 weeks |
| 4 1.0 | API freeze review, full AT matrix, docs site (Getting started, Theming, i18n, Accessibility results, Migration guide); deprecation per CONTRIBUTING.md §3 | 2 weeks |
| 5 Chat module | `parley-ui/chat`: chat core, AI parts, adapters, voice, per chat-module.md phases 2–4 | 4–5 weeks |
| 6 1.x | Tier D, then `parley-ui-vue` on the same core | open |

1.0 lands in about 14–16 weeks; the chat module comes after it in about 4–5 weeks. The owner chose 1.0 first (2026-12-18).

## 8. Rules

The rules live in one place each:
- AGENTS.md: the hard rules.
- conventions.md: component rules, including motion and i18n.
- web-guidance.md: browser, accessibility and performance rules.
- CONTRIBUTING.md: workflow and versioning.

Accessibility target and the AT gate: web-guidance.md §3. Overlay behaviour: ADR-7 and conventions.md §2.

## 9. Changes to the existing docs (done 2026-12-18)

Repo rules now live in AGENTS.md (hard rules), CONTRIBUTING.md (workflow), conventions.md (components) and web-guidance.md (browser rules). The list below records what changed:

- **spec.md:** purpose (library, general-purpose), scope, out-of-scope, decisions table (Vitest, monorepo, vendored core), component index → §6.
- **AGENTS.md:**
  - Rewritten as the hard-rules file.
  - Behaviour comes from `packages/core`.
  - Never edit `vendor/` without updating `UPSTREAM.md`.
  - "No third-party behaviour libraries" becomes "no behaviour **dependencies**".
  - `CLAUDE.md` imports it.
- **conventions.md:** the monorepo folder mapping (§5), anatomy `data-scope` / `data-part` instead of `data-slot`, Vitest, motion tokens, budgets per component.
- **e2e/README.md:** the Dialog spec checks the focus trap and `aria-hidden` on siblings, not the top layer or `inert`.
- **web-guidance.md:** target Baseline 2025.
  - §2 platform table: overlays use ADR-7, not `<dialog>`/`popover`.
  - §4: runtime dependencies become React plus `@floating-ui/dom` (plus `@internationalized/date` in Tier D).
- **hooks/README.md:** marked superseded. `useControllableState` stays exported.
- **Component READMEs:** still to do, per phase. They move to `packages/react/src/<name>/`, and their Behaviour, Anatomy and Tests sections are rewritten when the component is built.
- **Chat READMEs** (MessageList, Composer, TypingIndicator, VoiceButton): move under the chat module, per chat-module.md.

## 10. Non-goals for 1.0

- Frameworks other than React. The core is ready for them; the packages come in 1.x.
- A data grid, a rich text editor, charts, a layout system (Box/Stack/Grid: plain CSS covers it).
- Tailwind presets, a shadcn registry, a Figma kit.
- Pulling upstream changes automatically. Drift is reviewed by hand each month.

## 11. Verification

| Requirement | Verified by |
|---|---|
| Behaviour, keyboard, controlled and uncontrolled state, messages, pass-through | Vitest browser mode + Testing Library + user-event, mutation-checked |
| Real focus trap, positioning, light dismiss in 3 engines | Playwright on Storybook: Chromium, Firefox, WebKit |
| Screen-reader behaviour | Phase AT gate, dated results |
| Look, themes, RTL, 375 px | Chromium screenshot diffs |
| Portable core | Phase 2 Vue spike tests |
| Vendored code stays traceable, licensed and tested | Zag's copied machine tests run in CI; a CI check that every file in `vendor/` has an `UPSTREAM.md` row, and that `THIRD_PARTY_NOTICES.md` is in the tarball (`npm pack --dry-run`) |
| Public API | Export snapshot, changesets, `attw`, `publint` |

## 12. Open questions

None at the moment. New ones are added here with a date.
