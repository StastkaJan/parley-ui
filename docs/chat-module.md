# parley-ui: chat and voice module (`parley-ui/chat`)

Status: **detail for phase 5 of [plan.md](plan.md)**. Written 2026-12-18 when parley was still chat-only.

The CSS custom property names in this file and in `src/` are drafts. `scripts/css-names.mjs` skips them for now (`unbuiltTierDDrafts`); they must pass it before any of this moves into `packages/`.

The main plan supersedes these parts of this file:
- §3 market and §4 positioning
- ADR-1: behaviour now comes from the vendored core, not hand-written hooks
- ADR-5 and the exports map: the package layout is now in plan.md
- the phase 1 and phase 5 primitives and form kit, and the effort table
- §11 questions: they are answered

Still valid:
- the ParleyMessage shape
- ADR-2, ADR-3, ADR-4
- the security section
- phases 2–4 (chat core, AI parts, voice)
- the announcement, focus and motion rules
- the metrics

Inputs:
- the current repo (one commit, docs only)
- the component-library knowledge base

Reviewed by two fresh reviewers (design, implementation readiness); their findings are folded in.

## 1. Where we are

- **There is no code yet.** The repo has one commit (2026-12-01) with 29 Markdown files and 1,139 lines:
  - the v0.1 spec, rules and conventions
  - 21 component READMEs
  - specs for 6 hooks, the provider and the e2e tests
- **The spec is strong. Keep these parts of it:**
  - Platform first: `<dialog>`, `popover`, anchor positioning, native inputs.
  - CSS-variable theming in `@layer parley`.
  - Every string goes through `messages`, with a Czech set included.
  - A test bar for each component: keyboard script, axe, controlled and uncontrolled modes, a mutation check.
  - A size budget, and Playwright in 3 browsers.
- **Problems found:**
  1. **The browser target contradicts itself.** It says "Baseline Widely", yet Menu and Tooltip depend on `popover`, which has only been Newly available since 2025-01, and no fallback is planned. Fix: set the target to **Baseline 2025**. Anchor positioning (Newly 2026-12-08 per webstatus.dev, not "2026-01" as the spec says) and `field-sizing` (2026-06) stay enhancements and keep the fallbacks they already have.
  2. **The 3.5-hour build plan can't meet the spec's own test and docs bar** for 21 components. §7 replaces it with sized phases.
  3. **"Out of scope" includes things a real library needs**, if that is the goal (§11 Q1): npm publishing, changesets and visual regression.
  4. **The chat basics are there; the AI-assistant parts are missing.** The spec has MessageList, Composer, TypingIndicator and VoiceButton. It has none of these: streaming text, stop and regenerate, reasoning, tool calls and approvals, sources, code blocks, attachments, suggestions, voice state, an audio visualiser.
  5. **Motion is a single line in the spec** (`@starting-style`). Nothing covers continuous motion such as voice level or the typing indicator.
  6. **Nothing covers security, although the library will render untrusted LLM output** (§6).

## 2. Problem and success metric

**The problem.** A React developer building a chat or voice assistant can pick one of three things today:
- pretty chat parts (shadcn AI Elements)
- a headless runtime (assistant-ui)
- a vendor kit (LiveKit, ElevenLabs, ChatKit)

None of them gives all four of these together, and these are the gaps the research found:
- **Tested accessibility** for streaming and voice.
- **Styling without Tailwind.**
- **i18n and RTL.**
- **Vendor-neutral data in.**

**What success looks like:**

| Metric | Target | Measured by |
|---|---|---|
| Streaming is announced sanely | No token-by-token reading. Each finished reply is announced once. Generating, stopped and error states are announced. | Per-phase AT gate (§8) |
| Streaming doesn't push things around | 0 layout shift of content **above** the streaming message and of the Composer | Playwright `layout-shift` entries, **Chromium only** |
| Input stays responsive | INP < 200 ms while a 1,000-message transcript streams, at 4× CPU throttle | Playwright + `web-vitals`, **Chromium only**. If it fails: ship a virtualisation hook or lower the target. |
| Keyboard complete | Each component's README keyboard table passes | Jest, plus Playwright for overlays |
| axe | 0 violations in every open state | jest-axe + `@axe-core/playwright` |
| Small | Budgets per entry, in §5 | size-limit in CI |
| Works without Tailwind | The demo is fully restyled with CSS variables alone | `theme.spec.ts` |

## 3. Market in one table

| Library | What it is | Why we are not it |
|---|---|---|
| shadcn/ui AI Elements (Oct 2026, replaces Vercel AI Elements) | 21 copy-in Tailwind chat patterns on Base UI, Radix or React Aria | Copy-in, Tailwind only, no documented accessibility for streaming |
| assistant-ui (3.9 M/wk, 13.7 k★) | Headless runtime plus primitives; adapters for AI SDK, LangGraph, AG-UI | Large and pre-1.0. Its npm package contains no `aria-live`. |
| CopilotKit (39 k★) | A full framework for agent apps | Coupled to its own runtime; open scroll bugs |
| OpenAI ChatKit | Closed web component served from a CDN | Closed and shaped around OpenAI |
| Stream Chat React | Human-to-human chat with the best live-region coverage | Proprietary and needs the Stream backend |
| chatscope, NLUX, LlamaIndex chat-ui | Older kits | Stale or archived |
| LiveKit Agents UI, ElevenLabs UI, Pipecat | Voice visualisers, control bars, transcripts | Tied to their SDKs. No keyboard path for hold-to-talk, and only LiveKit handles reduced motion. |

The general headless layer is solved: Base UI has 36 M/wk and `radix-ui` 31 M/wk (component-library KB, week 2026-12-09). So parley builds only the primitives its chat and voice parts need. Everything else is optional (§7, phase 5).

## 4. Positioning

**parley-ui: accessible chat and voice assistant components for React. Plain CSS, any backend, any language.**

1. **Accessible streaming, with proof.** Every component spec says what is announced, when, and where focus goes. Each release publishes the screen reader and browser pairs it was tested with.
2. **No Tailwind needed.** Styling is CSS variables in `@layer parley`, so it works in any stack, including embedded widgets.
3. **Vendor-neutral data in.** Components render a `ParleyMessage` shape. Adapters are pure reducers. Parley has no transport and does no network or LLM calls.
4. **i18n and RTL from the start.** Every string goes through `messages`. English and Czech ship, and RTL has its own stories.
5. **Voice included.** It has a keyboard path, a live status and reduced-motion states.

## 5. Architecture

```mermaid
C4Context
  title Context
  Person(dev, "App developer", "Builds a chat/voice assistant")
  Person(user, "End user", "Mouse, keyboard, touch, screen reader")
  System(parley, "parley-ui", "React components + CSS")
  System_Ext(ai, "AI backend / SDK", "AI SDK, AG-UI, OpenAI, Anthropic... owned by the app")
  System_Ext(browser, "Browser platform", "dialog, popover, anchor positioning, Web Audio")
  Rel(dev, parley, "installs from npm, passes messages + callbacks")
  Rel(dev, ai, "streams responses")
  Rel(user, parley, "reads, types, talks")
  Rel(parley, browser, "top layer, focus, audio levels")
```

```mermaid
C4Container
  title Containers (one npm package, several entry points)
  System_Boundary(pkg, "parley-ui on npm") {
    Container(core, "parley-ui", "React 19, TS", "Primitives, MessageList, Message, Composer, hooks")
    Container(ai, "parley-ui/ai", "React", "Reasoning, ToolCall, Sources, CodeBlock, Attachments")
    Container(voice, "parley-ui/voice", "React, Web Audio", "VoiceButton, AudioVisualizer, Transcript, useAudioLevel")
    Container(adapters, "parley-ui/adapters/*", "Pure TS reducers", "ai-sdk, ag-ui -> ParleyMessage[]")
    Container(md, "parley-ui/markdown", "TS + one markdown dependency", "Optional streaming markdown")
    Container(css, "parley-ui/styles.css", "CSS @layer parley", "Tokens + all component styles")
  }
  Container_Ext(docs, "Storybook site", "Cloudflare Pages", "Docs, stories, AT results")
  Rel(ai, core, "uses primitives")
  Rel(voice, core, "uses Button, status region")
  Rel(md, core, "renders inside Message")
```

**`exports` map and budgets.** Gzipped sizes, measured again after phase 1. Types come first in each entry. `styles.css` is listed in `sideEffects`.

| Subpath | Entry | JS budget |
|---|---|---|
| `.` | `src/index.ts` | 15 kB |
| `./ai` | `src/ai/index.ts` | 10 kB |
| `./voice` | `src/voice/index.ts` | 5 kB |
| `./adapters/ai-sdk`, `./adapters/ag-ui` | `src/adapters/<name>.ts` | 2 kB each |
| `./markdown` | `src/markdown/index.ts` | 25 kB, dependency included |
| `./styles.css` | `src/styles/index.css` | CSS 8 kB, then +2 kB for every entry |

**`ParleyMessage`** (public API, see ADR-4):

```ts
type ParleyMessageV1 = {
  id: string
  role: 'user' | 'assistant' | 'system'
  status: 'streaming' | 'done' | 'error' | 'stopped'
  parts: ParleyPart[]
  createdAt?: string        // ISO 8601, so it survives JSON
  errorText?: string
}
type ParleyPart =
  | { type: 'text'; text: string; state: 'streaming' | 'done' }
  | { type: 'reasoning'; text: string; state: 'streaming' | 'done'; durationMs?: number }
  | { type: 'tool'; id: string; name: string; state: 'pending' | 'running' | 'awaiting-approval' | 'done' | 'error'
      input?: unknown; output?: unknown; errorText?: string; approvalId?: string }
  | { type: 'source'; id: string; title: string; url?: string }
  | { type: 'file'; name: string; mediaType: string; url?: string }
  | { type: 'data'; name: string; data: unknown }   // escape hatch, rendered via a renderPart prop
```

- Tool results are a `tool` part on the assistant message, so there is no `tool` role.
- Branching and versions are not part of v1. Edit and regenerate are callbacks; the app owns history.
- Components also accept plain children, so consumers can skip this shape.

### Decisions (ADRs, each hard to reverse)

| # | Decision | Alternatives, and why they lost |
|---|---|---|
| ADR-1 | **Own hooks on the platform. No Base UI or Radix**, confirmed by a phase-1 spike. The spike builds Menu, Tooltip and Dialog by hand, passes the phase AT gate, and measures their gz size against the same three from Base UI. If the hand-built ones fail the gate or are not smaller, switch before phase 2. | **Base UI:** proven, but it adds a dependency. It was rejected in v0.1 on purpose ("every line is ours to explain"). The spike checks whether that still holds. |
| ADR-2 | **CSS variables + `@layer`, no Tailwind** | **A Tailwind preset** would compete with shadcn in its own lane and exclude apps that don't use Tailwind. |
| ADR-3 | **Presentational components + adapters written as pure reducers** `(messages, event) => messages`, with no transport, network or storage. Every adapter pins the vendor version range it supports. | **A runtime in the assistant-ui style** would mean owning transport, retries and branching, about three times the scope. **Pure per-message mappers** can't fold event streams such as AG-UI. |
| ADR-4 | **`ParleyMessageV1` as above.** It is frozen only after both adapters pass fixture tests built from recorded real streams (phase 3). Until then it stays unexported from `src/index.ts`. | **AI SDK types directly:** couples parley to one vendor. **Children only:** loses the semantics of tools and approvals. |
| ADR-5 | **An npm package with subpath entries**, not a copy-in registry | **A registry:** fixes don't reach users, and accessibility guarantees need a versioned, tested artifact. |

## 6. Security (untrusted LLM output)

- No component renders raw HTML. `CodeBlock`'s `highlight(code, lang)` returns a `ReactNode`, not an HTML string.
- Every URL from a part, from markdown or from a citation passes a protocol allowlist: `http:`, `https:`, `mailto:`. Anything else renders as plain text.
- `parley-ui/markdown` turns raw HTML off by default. Links get `rel="noopener noreferrer"`.
- Injection fixtures (a `javascript:` link, `<img onerror>`, a `data:` URL) are in the tests of every part that renders content. Passing them is part of the phase-3 definition of done.

## 7. Roadmap

Each phase ends releasable. Effort is a rough estimate for one developer working with coding agents. Each new component starts with its README (API, anatomy, keyboard, messages keys, CSS variables, tests) before any code; conventions.md's definition of done applies.

| Phase | Effort | Tier |
|---|---|---|
| 0 Foundation | 3–4 days | both |
| 1 Primitives chat needs | 1–1.5 weeks | both |
| 2 Chat core | 1.5–2 weeks | both |
| 3 AI parts + adapters | 2 weeks | maintained library |
| 4 Voice | 1 week | both (portfolio: VoiceButton + visualiser only) |
| 5 Form kit + 1.0 | 2–3 weeks | maintained library |

The portfolio tier comes to about 4–5 weeks; the maintained library tier to about 9–11 weeks (§11 Q1).

**Phase 0: foundation**
- Doc edits, so the repo rules allow the new scope:
  - spec.md: purpose, scope, out-of-scope, and a pointer from the build plan to this file.
  - web-guidance.md: §1 target Baseline 2025; §4 an exception for optional entries that carry one dependency.
  - conventions.md: tokens and the export rule per subpath.
  - AGENTS.md: the scope line.
  - hooks/README.md: `useAudioLevel`, `useReducedMotion`.
  - e2e/README.md: the required specs.
  - The MessageList and Composer READMEs, per phase 2.
- v0.1 build plan steps 1–2: scaffold, tokens, provider and messages, hooks.
- Motion tokens. Keep `--parley-duration-fast|normal` and `--parley-ease`, and add `--parley-duration-slow` (300 ms) and `--parley-ease-out`. The reduced-motion model stays as web-guidance says: all motion inside `prefers-reduced-motion: no-preference`.
- Release, in the maintained tier only:
  - changesets
  - npm trusted publishing
  - `attw --pack` and `publint`
  - the exports map from §5
- Visual regression: Playwright screenshots in Chromium only, run in the pinned `mcr.microsoft.com/playwright` image. Baselines live in `e2e/__screenshots__/`. Themes: light, dark, rtl and 375 px.

**Phase 1: primitives chat needs**
- Button, Textarea, Select (native, used by DeviceSelect), Dialog, Popover (generic, new), Menu, Tooltip, Toast, Avatar (new), Spinner (new; Button `loading` uses it).
- The ADR-1 spike runs first.
- The demo becomes chat only. The settings dialog moves to phase 5.

**Phase 2: chat core**
- **MessageList.** Rename `MessageBubble` to `Message`; the README is rewritten. Message features:
  - A `message` prop (`ParleyMessageV1`) or children.
  - `actions` slot.
  - `onRetry`.
  - `data-role` replaces `data-from`.
  - `system` renders as a centred note with the hidden author "System" (`message.system`).
- **Scrolling.** Scroll anchoring survives "load earlier" (prepended history). Jump-to-latest stays, and so does `content-visibility`.
- **Announcements**, following LiveKit's split:
  - The visible list is a labelled region with `aria-live="off"`.
  - A visually hidden `role="log"` mirror, owned by MessageList, receives each assistant reply **once**, when its last text part reaches `state: 'done'`.
  - One `role="status"` per list says "Assistant is responding", "Stopped" or "Failed" (messages keys).
  - Whether long replies are mirrored in full or as "Reply ready" with a first sentence is decided by the phase-2 AT spike.
- **Streaming text.** Inside `Message` there is no separate component. Text is appended without animation. Height is reserved only for placeholder code blocks and tables. The list stays anchored to the bottom only while the user is already at the bottom.
- **Composer**, on top of its current README:
  - New props `onStop`, `canStop`.
  - While `busy`, the Send button becomes **Stop** in the same element (`composer.stop`), so focus doesn't jump.
  - Esc stops generation only while busy, and calls `preventDefault()`. Otherwise Esc bubbles up, for example to close a `<dialog>`.
- **MessageActions**: the ready-made contents of the `actions` slot.
  - Copy, with a "Copied" status.
  - Regenerate.
  - Edit (user messages).
  - 👍 and 👎 as `aria-pressed` toggles with `messageActions.*` keys.
  - Extra actions go into an overflow "⋯" Menu.
- **Suggestions**: prompt chips in a toolbar with roving focus.
- **TypingIndicator**: as in its current README.
- **Message-to-message keyboard navigation** (APG `feed`): moved to phase 5 as research. Until then, the list stays one Tab stop that scrolls with the arrow keys.

**Phase 3: AI parts (`parley-ui/ai`), adapters and markdown**
- **Reasoning**: a `<details>` showing "Thought for 4 s", collapsed by default.
- **ToolCall**: name, a state badge, and collapsible input and output.
  - Approval shows Approve and Deny buttons and calls `onApprove(approvalId)` or `onDeny(approvalId)`.
  - The approval request is announced through the status region. Focus does not move.
- **Sources** and **InlineCitation**: a numbered link plus a Popover preview.
- **CodeBlock**: a copy button, a language label, and `highlight` per §6.
- **Attachments**: in the Composer (`attachments`, `onAttach`, `onRemove`) and in messages (`file` parts).
- **Adapters**: `adapters/ai-sdk` (UIMessage parts) and `adapters/ag-ui` (event reducer), with fixtures from recorded streams. ADR-4 freezes when they pass.
- **`parley-ui/markdown`**: a spike between `streamdown` and `marked` plus our own React renderer. Pass criteria:
  - no Tailwind classes
  - ≤ 25 kB gz without plugins
  - raw HTML off
  - unfinished code fences and lists render without flicker
- **Demo**: an assistant whose fake tool needs approval.

**Phase 4: voice (`parley-ui/voice`)**
- **VoiceButton**: as in its README. **Toggle mode is the accessible path for screen readers**, because NVDA browse mode captures Space and iOS has no Space key. Hold-to-talk is an extra.
- **`useAudioLevel(stream | getLevel)`**: computes RMS from an AnalyserNode and writes `--parley-voice-level` to a ref at ≤ 30 fps, never to React state.
- **AudioVisualizer**: DOM bars driven by the CSS variable. Under reduced motion they show a still level.
- **VoiceState**: idle, listening, thinking or speaking as `data-state`, announced through the status region.
- **Transcript**: a visible transcript plus the screen-reader mirror from phase 2, so interim results are never read out.
- **DeviceSelect**: the native Select over `enumerateDevices`.
- **No WebGL**: the `visual` slot lets consumers bring their own.

**Phase 5: form kit and 1.0**
- Field, Input, Checkbox, RadioGroup, Switch, Slider, NumberField, Combobox, Form and ErrorSummary, Tabs (their READMEs already exist). The settings demo returns.
- Research on `feed` navigation.
- The full AT matrix.
- An API freeze review against the component-library review checklist.
- Docs pages: "Accessibility of streaming", "Theming", "Adapters", "Security".
- A deprecation policy: `@deprecated`, then a dev warning, then a codemod, then removal in the next major.

## 8. Accessibility and motion rules (on top of web-guidance.md)

**Accessibility gate**
- **Every phase:** NVDA + Firefox, and VoiceOver + Safari on macOS.
- **For 1.0, the full matrix adds:** NVDA + Chrome, VoiceOver + Safari on iOS, TalkBack + Chrome on Android.
- **Flows tested:** send, hear the reply, stop, regenerate, approve a tool call, voice toggle.
- Results are dated in the docs.

**Focus**
- Focus never moves because new content arrives.
- Send and Stop share one element.
- After Regenerate, focus stays on the action.
- Overlays return focus to their trigger.

**Motion**
- Enter and exit use `@starting-style` + `transition-behavior: allow-discrete`, driven by `data-state`.
- Use transitions, not keyframes, so animations can be interrupted.
- Popovers and menus take ≤ 200 ms, ease out, and scale from the trigger (`transform-origin`).
- Continuous motion (typing dots, voice level) has a still state.
- View transitions are opt-in only (same-document is Baseline Newly since 2025-10).
- `useReducedMotion` reads the media query through `useSyncExternalStore`, so it updates live.

## 9. Non-goals

- A chat runtime, a state store, transport, or LLM calls (ADR-3).
- Tailwind classes or a shadcn registry in v1.
- Message branching, data grids, date pickers, a rich text editor, a multi-select combobox, submenus.
- WebGL visuals, real speech recognition or TTS.
- Frameworks other than React, and a Figma file.

## 10. Verification

| Requirement | Verified by |
|---|---|
| Keyboard, controlled and uncontrolled state, messages, attrs and ref pass-through | Jest + RTL + user-event, mutation-checked |
| Real focus, top layer, positioning, light dismiss | Playwright on the built Storybook, in Chromium, Firefox and WebKit |
| Announcements, voice, approvals | Phase AT gate (§8), dated results |
| Layout shift and INP during streaming | Playwright perf story, Chromium only |
| Adapters | Fixture tests from recorded AI SDK and AG-UI streams |
| Security | Injection fixtures (§6) |
| Public API | Export snapshot, changesets, `attw` and `publint` |
| Look | Chromium screenshot diffs: light, dark, rtl, 375 px |

## 11. Open questions for the owner

1. **Is this a portfolio piece or a library meant for real users?** The v0.1 spec says portfolio, and Jest was picked to match a job ad. Portfolio takes about 4–5 weeks: phases 0, 1, 2 and a slim phase 4, with Jest kept. A maintained library takes about 9–11 weeks: all phases, and Vitest browser mode instead of Jest plus jsdom polyfills.
2. **Focus.** The repo describes itself as "chat and voice assistant", and this plan keeps that niche and moves the generic form kit last. If you meant a general-purpose UI library, the plan changes: that market belongs to Base UI, Radix and shadcn (§3).
3. **ADR-1.** Keep own hooks, subject to the phase-1 spike, or go straight to Base UI?
4. **Package name.** `parley-ui` and `@parley/ui` are both free on npm (checked 2026-12-18). `parley` is taken.
