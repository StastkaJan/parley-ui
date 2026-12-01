# parley-ui v0.1: spec

A React + TypeScript component library for **chat and voice assistant interfaces**. The platform handles the top layer, Esc and dismiss; our own hooks handle state, keyboard and focus. Every colour, size and piece of text can be changed from outside.

Purpose: a portfolio project showing UI-library work, testing, linting and CI/CD. Anything not in this spec is out of scope.

## Docs map

| File | What it defines |
|---|---|
| [web-guidance.md](web-guidance.md) | Google's web guidance: Baseline target, platform features, accessibility, performance |
| [conventions.md](conventions.md) | Shared rules for every component: folder layout, API, theming (CSS variables), text (messages), tests, docs page, definition of done |
| `src/components/<Name>/README.md` | Instructions for one component: API, anatomy, behaviour, keyboard, CSS variables, messages, tests |
| [../src/hooks/README.md](../src/hooks/README.md) | The shared behaviour hooks |
| [../e2e/README.md](../e2e/README.md) | Playwright real-browser tests |

## Decisions

| Topic | Choice | Why |
|---|---|---|
| Framework | React 19 + TypeScript (strict) | `ref` as a prop, `useId`, `<Context>` as a provider |
| Behaviour | Own hooks in `src/hooks/` on top of the platform (`<dialog>`, `popover`, anchor positioning, native inputs) | Every line is ours to explain; no behaviour library |
| Styling | Plain modern CSS in `@layer parley`. Global tokens + per-component CSS variables, all overridable | Works with any consumer stack (Tailwind, SCSS, plain CSS) |
| Text | Every string comes from `messages`: defaults in English, overridable globally (`<ParleyProvider>`) or per component (`messages` prop). A Czech set (`cs`) ships as an example | No hard-coded text |
| Unit tests | Jest + React Testing Library + `user-event` + `jest-axe` | Matches the target job ad |
| Browser tests | Playwright on the built Storybook, in Chromium, Firefox and WebKit | jsdom can't do real focus, `<dialog>`, `popover` or anchor positioning |
| Docs | Storybook 9 (react-vite): an MDX docs page + stories for each component | Deployed to Cloudflare Pages |
| Lint | ESLint (typescript-eslint, react-hooks, jsx-a11y) + Prettier | |
| Build | Vite library mode: ESM + `.d.ts`, CSS as a separate `parley-ui/styles.css` | React is a `peerDependency` |
| Size | `size-limit` in CI: JS ≤ 15 kB gzipped, CSS ≤ 8 kB gzipped | Cheap performance guard |
| CI | GitHub Actions: check → build → size → Playwright → deploy Storybook (main only) | |

## Components

| Group | Component | Folder |
|---|---|---|
| Actions | Button | `src/components/Button` |
| Form | Field (label, hint, error) | `src/components/Field` |
| | Input | `src/components/Input` |
| | Textarea | `src/components/Textarea` |
| | Checkbox + CheckboxGroup | `src/components/Checkbox` |
| | RadioGroup + Radio | `src/components/RadioGroup` |
| | Switch | `src/components/Switch` |
| | Select | `src/components/Select` |
| | Combobox | `src/components/Combobox` |
| | Slider | `src/components/Slider` |
| | NumberField | `src/components/NumberField` |
| | Form + ErrorSummary | `src/components/Form` |
| Overlays | Dialog | `src/components/Dialog` |
| | Tooltip | `src/components/Tooltip` |
| | Menu | `src/components/Menu` |
| | Toast + Toaster | `src/components/Toast` |
| Navigation | Tabs | `src/components/Tabs` |
| Chat | MessageList + MessageBubble | `src/components/MessageList` |
| | Composer | `src/components/Composer` |
| | TypingIndicator | `src/components/TypingIndicator` |
| | VoiceButton | `src/components/VoiceButton` |
| Infra | ParleyProvider (messages, theme scope) | `src/provider` |

## Demo

`src/demo/Assistant.stories.tsx`: a fake assistant built only from the kit.
- A chat with a "⋯" Menu on each message (Copy / Regenerate / Delete), a typing indicator, a composer, and a voice button with a Tooltip.
- A settings Dialog containing a `<Form>` with Tabs:
  - **General:** name (Input, required), language (Combobox), response style (RadioGroup)
  - **Voice:** voice (Select), speed (Slider), voice input (Switch)
  - **Privacy:** consent checkboxes with "select all", history retention (NumberField 1–365)
- A failed save shows the ErrorSummary. A valid save closes the Dialog and shows a Toast.
- Storybook toolbar: **Theme** (default / example custom theme defined only via CSS variables), **Language** (en / cs), **Direction** (ltr / rtl), **Color scheme** (light / dark).

## Out of scope for v0.1

Multi-select combobox, date picker, file upload, submenus, streaming text animation, npm publishing, changesets, visual regression tests, a Figma file, real speech recognition.

## Build plan (~3.5 hours, commit after every step)

1. Scaffold: Vite lib, TS, Jest, ESLint, Storybook, Playwright, size-limit, tokens, ParleyProvider + messages (20 min)
2. Hooks + tests (15 min)
3. Button, Field, Input, Textarea, Switch (15 min)
4. Checkbox, RadioGroup, Select, Slider, NumberField (20 min)
5. Combobox (15 min)
6. Form + ErrorSummary (15 min)
7. Dialog, Tooltip, Toast (15 min)
8. Tabs, Menu (15 min)
9. MessageList, Composer, TypingIndicator, VoiceButton (15 min)
10. Docs pages (MDX) for all components (20 min)
11. Demo, theme/language/direction toolbar (15 min)
12. Playwright tests, CI, Storybook deploy, README (25 min)
