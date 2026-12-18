# React chat / AI-assistant UI libraries: comparison (as of 2026-12-18)

Method: npm registry + npm downloads API (last-week window 2026-12-11..12-17), GitHub REST API (stars, licence, pushed_at), package tarballs (grep of shipped code), official docs via fetch. GitHub API rate limit (60/h) hit midway, so some repo-tree checks are missing; marked "unverified".
"Stars" = GitHub stargazers at fetch time. "Last push" = repo pushed_at (not always a release).

## 1. Summary table

| Library | Distribution | Licence | Styling | Primitives | Runtime coupling | Stars | npm dl/wk | Latest release |
|---|---|---|---|---|---|---|---|---|
| assistant-ui | npm (`@assistant-ui/react`) primitives + CLI copy-in shadcn components | MIT | Unstyled primitives; copied components use Tailwind/shadcn | Own primitives + `radix-ui` dep | Headless runtime + adapters (AI SDK, LangGraph, AG-UI, A2A, ADK, custom) | 13,683 | 3,925,615 | 0.15.41, 2026-12-18 |
| Vercel AI Elements (`ai-elements`) | shadcn-style copy-in registry (`npx ai-elements@latest`) | Apache-2.0 (npm); GitHub API says NOASSERTION; LICENSE file is Apache 2.0 | Tailwind, CSS-variables mode only | shadcn/ui (Radix-based) + `use-stick-to-bottom`, `streamdown`, `motion` | Typed against AI SDK `UIMessage` parts; `ai` is a dep | 2,550 | 97,505 (CLI pkg) | 1.9.1, 2026-10-14; **being deprecated end Nov 2026 -> shadcn/ui AI Elements** |
| shadcn/ui AI Elements (successor) | copy-in, no package | shadcn/ui (MIT, unverified in this run) | Tailwind | Base UI / React Aria / Radix variants | Not tied to AI SDK (examples use it) | n/a | n/a | Oct 2026 |
| CopilotKit | npm (`@copilotkit/react-core`, `react-ui`, v2 = `next` 2.0.0-rc.80) | MIT | Tailwind-based v2 (`tw-animate-css`, cva), CSS in v1 react-ui | Radix (slot, popover, tooltip, dropdown) + headlessui in v1 | AG-UI protocol + CopilotKit runtime; A2UI, MCP apps | 39,331 | react-core 1,172,891; react-ui 412,774 | 1.93.0, 2026-12-16 |
| prompt-kit | shadcn registry (`npx shadcn@latest add "https://prompt-kit.com/c/[X].json"`) | MIT | Tailwind (shadcn) | Radix + `use-stick-to-bottom` | None (AI SDK / OpenAI used in demo site only) | 3,215 | no npm package | last push 2026-09-28 |
| OpenAI ChatKit | CDN script (web component) + `@openai/chatkit-react` wrapper | Apache-2.0 repo; npm says MIT | Theme options object (colour scheme, radius, density, typography, colour) | Closed (CDN-hosted) | OpenAI-hosted sessions (client secret) or self-hosted ChatKit server protocol (Python SDK) | 1,973 | chatkit-react 134,994; chatkit 150,778 | chatkit 1.9.0 / react 1.6.1, 2026-07-31 |
| LlamaIndex chat-ui | npm | MIT | Tailwind + shadcn CSS vars | shadcn/ui, `vaul` | Examples use AI SDK `useChat`; **repo archived** (read-only, Nov 2026) | 597 | 3,017 | 0.6.1, 2025-08-28 |
| chatscope chat-ui-kit-react | npm + separate CSS pkg | MIT | Prebuilt CSS (SCSS) `chat-ui-kit-styles` | Own components, FontAwesome | None (pure UI) | 1,789 | 79,681 | 2.1.1, 2025-05-15 |
| NLUX | npm (`@nlux/react`, `@nlux/core`) | Modified MPL-2.0 | Theme CSS (`nova.css`) | Own | Adapters (LangServe, HF, custom, Vercel AI) | 1,391 | react 9,832; core 10,366 | 2.17.1, 2024-08-15 (repo push 2026-10-14) |
| Stream Chat React | npm | Proprietary Stream source-code licence | CSS variables + `WithComponents` overrides | Own + `@react-aria/focus`, `@floating-ui/react`, `react-virtuoso` | Requires `stream-chat` client + Stream backend | 846 | 394,144 | 15.2.0, 2026-12-10 |

Other 2025-2026 entries (not deep-dived):
| Name | Facts | URL |
|---|---|---|
| streamdown (Vercel) | streaming-markdown drop-in for react-markdown; 5,824 stars; 13.6M dl/wk | https://github.com/vercel/streamdown ; https://api.npmjs.org/downloads/point/last-week/streamdown |
| use-stick-to-bottom | scroll-anchoring hook, 7.5M dl/wk, used by AI Elements, prompt-kit, CopilotKit | https://api.npmjs.org/downloads/point/last-week/use-stick-to-bottom |
| llm-ui (richgill) | React library for LLMs, 1,750 stars, MIT, `@llm-ui/react` 91,400 dl/wk | https://github.com/richardgill/llm-ui |
| assistant-ui tool-ui | UI components for AI interfaces, 803 stars, MIT | https://github.com/assistant-ui/tool-ui |
| shadcn-chatbot-kit | shadcn chatbot components, 806 stars, MIT, last push 2026-02-26 | https://github.com/Blazity/shadcn-chatbot-kit |
| @openai/apps-sdk-ui | OpenAI Apps SDK UI kit, 338,076 dl/wk (not inspected) | https://api.npmjs.org/downloads/point/last-week/@openai/apps-sdk-ui |
| @ant-design/x | Ant Design AI chat kit, 193,515 dl/wk (not inspected) | https://api.npmjs.org/downloads/point/last-week/@ant-design/x |
| @lobehub/ui | 620,766 dl/wk (not inspected; general UI) | https://api.npmjs.org/downloads/point/last-week/@lobehub/ui |
| A2UI (@a2ui/react) | declarative generative-UI spec/renderer, 697,331 dl/wk; peer dep of Stream, dep of CopilotKit | https://api.npmjs.org/downloads/point/last-week/@a2ui/react |
| Thesys C1/Crayon | `@thesysai/genui-sdk` 4,424, `@crayonai/react-ui` 9,388 dl/wk | https://api.npmjs.org/downloads/point/last-week/@crayonai/react-ui |

Sources for the table: npm registry https://registry.npmjs.org/<pkg>; downloads https://api.npmjs.org/downloads/point/last-week/<pkg>; GitHub https://api.github.com/repos/<owner>/<repo>.

## 2. Per library

### 2.1 assistant-ui
- Docs: https://www.assistant-ui.com/docs ; architecture https://www.assistant-ui.com/docs/architecture ; repo https://github.com/assistant-ui/assistant-ui (MIT, 13,683 stars, pushed 2026-12-18).
- Model: components (`Thread`, `ThreadList`) are copied into your project by the CLI so you own/edit them; built from unstyled primitives such as `ThreadPrimitive.Viewport`; components read runtime state and never call backend (architecture page). npm package `@assistant-ui/react` 0.15.41 deps: zod, zustand, radix-ui, assistant-cloud, assistant-stream, @assistant-ui/tap/core/store, safe-content-frame, react-textarea-autosize (https://registry.npmjs.org/@assistant-ui/react).
- Pre-1.0 (0.15.x), 3.9M downloads/week.
- Surfaces: React, React Native, React Ink (terminal), Vue/Nuxt (docs landing page). Repo `packages/` also has svelte, solid, vue, react-native, react-ink (https://github.com/assistant-ui/assistant-ui/tree/main/packages).
- Runtimes: `useChatRuntime` (AI SDK), `useLangGraphRuntime`, `useLocalRuntime`, `useExternalStoreRuntime`; docs list AI SDK, LangGraph, LangChain, Google ADK, AG-UI, A2A, OpenCode, custom server. Assistant Cloud (threads storage) is optional; own DB via thread list adapter.
- Primitive directories (repo tree, packages/react/src/primitives): actionBar, actionBarMore, assistantModal, attachment, branchPicker, chainOfThought, composer, error, message, messagePart, queueItem, reasoning, selectionToolbar, suggestion, thread, threadList, threadListItem, threadListItemMore. Core also has generativeUI, part.
- ThreadPrimitive parts (https://www.assistant-ui.com/docs/api-reference/primitives/thread): Root, Viewport, ViewportProvider, ViewportFooter, Messages, MessageByIndex, Row, ScrollToBottom, LoadEarlier, Suggestions, Suggestion, Resume (plus deprecated Empty/If; `AuiIf` replaces).
- Primitive hooks (core): useBranchPickerNext/Previous, useComposerAddAttachment/Cancel/Dictate/Resume/Send, useEditComposerCancel/Send, useMessageBranching, useMessageReload, useMessageError, useThreadIsRunning, etc. => branching, edit, reload, dictation, attachments, resume are first-class.
- Streaming/scroll: `Viewport.autoScroll` (default true; false when `turnAnchor="top"`), `turnAnchor` bottom|top (ChatGPT-style user message pinned at top), `topAnchorMessageClamp`, `scrollToBottomOnRunStart/Initialize/ThreadSwitch`, `ViewportFooter` heights summed for sticky footer. Smooth text via `useSmooth` (src/utils/smooth/useSmooth.ts in tarball). Markdown is separate packages: react-markdown, react-streamdown, react-syntax-highlighter.
- A11y: docs page documents no ARIA roles/live regions (thread primitive page). Source: example in `ThreadViewport.thread-scope.test.tsx` uses `role="region" aria-label="Conversation"`. Tarball grep (`@assistant-ui/react` 0.15.41 dist/src): 0 files with `aria-live`, `role="log"`, `role="status"`, `role="alert"`; 17 with `aria-label`; 4 with `prefers-reduced-motion`. (The copy-in `ui` registry components were not inspected, so live regions may exist there: unverified.) Issues show an active a11y triage in 2026, all closed: #7281 skeleton rows announced once each https://github.com/assistant-ui/assistant-ui/issues/7281 ; #7293 Lexical composer labels https://github.com/assistant-ui/assistant-ui/issues/7293 ; #7482 mcp-config status changes not announced https://github.com/assistant-ui/assistant-ui/issues/7482 ; #10283 demo icon contrast https://github.com/assistant-ui/assistant-ui/issues/10283.
- Escape stops speech synthesis inside a thread (thread primitive docs).
- Motion: `tw-shimmer` package; reduced-motion check in MessagePartText and useSmooth.

### 2.2 Vercel AI Elements (ai-sdk.dev/elements -> elements.ai-sdk.dev)
- Repo https://github.com/vercel/ai-elements (2,550 stars, Apache-2.0 LICENSE; GitHub API shows NOASSERTION). `ai-elements` npm = installer CLI (1.9.1, 2026-10-14, 97,505 dl/wk).
- **Deprecation**: README: "AI Elements is moving to shadcn/ui ... will be deprecated at the end of November 2026" (https://github.com/vercel/ai-elements). shadcn changelog Oct 2026: AI Elements (21 patterns), Trace, Code Block; "replaces AI SDK Elements"; existing installs keep working; exports keep names/props (https://ui.shadcn.com/docs/changelog/2026-10-ai-elements). InfoQ framing: not a forced rewrite (https://infoq.com/news/2026/08/shadcn-conversational-primitives, only seen via search snippet). Today (2026-12-18) the deprecation date has passed: unverified whether package has been marked deprecated on npm.
- Install: `npx ai-elements@latest [add <name>]` or `npx shadcn@latest add https://elements.ai-sdk.dev/api/registry/all.json`. Requires Node 18+, Next.js + AI SDK, shadcn/ui init, Tailwind with CSS-variables mode only (repo README).
- Components (packages/elements/src filenames): agent, artifact, attachments, audio-player, canvas, chain-of-thought, checkpoint, code-block, commit, confirmation, connection, context, controls, conversation, edge, environment-variables, file-tree, image, inline-citation, jsx-preview, message, mic-selector, model-selector, node, open-in-chat, package-info, panel, persona, plan, prompt-input, question, queue, reasoning, sandbox, schema-display, shimmer, snippet, sources, speech-input, stack-trace, suggestion, task, terminal, test-results, tool, toolbar, transcription, voice-selector, web-preview (https://github.com/vercel/ai-elements/tree/main/packages/elements/src).
- Message exports: Message, MessageContent, MessageActions, MessageAction, MessageBranch, MessageBranchContent, MessageBranchSelector, MessageBranchPrevious/Next/Page, MessageResponse (memo(Streamdown)), MessageToolbar (ai-elements message.tsx).
- Attachments: Attachments (grid|inline|list), Attachment, AttachmentPreview, AttachmentInfo, AttachmentRemove, AttachmentHoverCard*, AttachmentEmpty; typed on AI SDK `FileUIPart`/`SourceDocumentUIPart` (https://elements.ai-sdk.dev/components/attachments).
- Deps (packages/elements/package.json): streamdown + @streamdown/{cjk,code,math,mermaid}, shiki, katex, use-stick-to-bottom, motion, @xyflow/react, media-chrome, ai, tokenlens, @radix-ui/react-use-controllable-state, rive webgl.
- Streaming: `Conversation` wraps `StickToBottom` with `role="log"` (conversation.tsx line 18); `ConversationScrollButton` via useStickToBottomContext. `MessageResponse` memoised on children + isAnimating.
- A11y: role="log" on conversation; aria-labels "Previous branch"/"Next branch", "Upload files", "Stop"/"Submit". No aria-live set explicitly (grep of conversation/message/reasoning/prompt-input). Issue search for a11y found only unrelated issues (#209, #113).
- Reasoning: Collapsible, auto-close 1000 ms after stream ends, `Shimmer` while thinking, duration tracking.
- Motion: `motion` dependency, Shimmer component.
- Coupling: tight to AI SDK part types (tool, reasoning, source-url, file parts); not usable without mapping layer.

### 2.3 shadcn/ui AI Elements (successor, Oct 2026)
- https://ui.shadcn.com/docs/ai-elements : patterns Chain of Thought, Chat, Checkpoint, Confirmation, Context, File Tree, Inline Citation, Message, Model Selector, Plan, Prompt Input, Queue, Reasoning, Sources, Stack Trace, Subagent, Suggestion, Task, Terminal, Test Results, Tool. Built on new primitives Trace, Message Scroller, Code Block.
- Copy-in, "the code is yours", no package. Trace/Code Block available for Base UI, React Aria, Radix across 8 styles (changelog). Trace: keyboard + screen-reader support "provided by the trigger that wraps each line". Message Scroller "keeps your place while the reply streams". No a11y statement on page.
- Significance: shadcn is now the de-facto home of "chat patterns", with Base UI / React Aria variants. A new library cannot win on "shadcn-style copy-in chat parts" alone.

### 2.4 CopilotKit
- Repo https://github.com/CopilotKit/CopilotKit (MIT, 39,331 stars). README: stack for agents + generative UI, AG-UI protocol authors, React/Angular/Vue/React Native/Slack/Teams (https://github.com/CopilotKit/CopilotKit#readme). Commercial "Intelligence"/cloud upsell in README.
- npm: `@copilotkit/react-core` 1.93.0 (1,172,891 dl/wk), `react-ui` 412,774; dist-tag `next` 2.0.0-rc.80 (v2 rewrite). react-core deps include @ag-ui/client+core, @a2ui/web_core, @copilotkit/mcp-apps-renderer, lit + @copilotkit/web-components, rxjs, streamdown, react-markdown 8, use-stick-to-bottom, @tanstack/react-virtual, Radix slot/popover/tooltip/dropdown, cva, tailwind-merge, tw-animate-css, katex, recharts, @jetbrains/websandbox (https://registry.npmjs.org/@copilotkit/react-core).
- v1 react-ui deps: react-markdown, remark-gfm/math, rehype-raw/sanitize, react-syntax-highlighter, @headlessui/react (https://registry.npmjs.org/@copilotkit/react-ui).
- Components (v1): CopilotChat, CopilotSidebar, CopilotPopup (names from my knowledge; docs fetch failed for exact pages: unverified here). 
- Streaming: v2 uses virtualized list (tanstack virtual) + stick-to-bottom. Open issues: virtualized chat jumps when older history prepended #8149; scrollbar drag stutter #8663; rows laid out a frame late, overlaps/gaps, scroll writes unlock stick-to-bottom #8660; overlap during fast scroll #5979 (all open; https://github.com/CopilotKit/CopilotKit/issues/8660 etc.). Evidence that virtualization + streaming auto-scroll is hard.
- A11y: tarball has `aria-live` in 2 files (a `sr-only` polite span in a generative-UI host; `GenerativeUIAriaAttributes` with aria-hidden/aria-live for node fallbacks), `aria-busy` 3 files, no role=log/status/alert strings. Chat-level live region: not found (unverified for v2 chat source).
- Coupling: strongly AG-UI/CopilotKit runtime (own GraphQL runtime-client in v1). Not headless-agnostic.

### 2.5 prompt-kit
- https://www.prompt-kit.com/docs ; repo https://github.com/ibelick/prompt-kit (MIT, 3,215 stars, pushed 2026-09-28). No npm package (npm lookup 404).
- Install: shadcn CLI per component URL; needs Node 18+, React 19+, shadcn/ui first (https://www.prompt-kit.com/docs/installation).
- 19 components: Chain of Thought, Chat Container, Code Block, Feedback Bar, File Upload, Image, Loader, Markdown, Message, Prompt Input, Prompt Suggestion, Reasoning, Scroll Button, Source, Steps, System Message, Text Shimmer, Thinking Bar, Tool.
- Source (raw main): `ChatContainer` = `StickToBottom` with `role="log"`, scroll anchor `aria-hidden`; `Markdown` uses marked block-splitting + memoised `react-markdown` blocks + remark-gfm/breaks (per-block memo avoids re-render of settled blocks); Shiki code. Site deps: Radix (collapsible, dialog, dropdown, hover-card, scroll-area, tabs, tooltip, tooltip), motion, ai SDK. https://raw.githubusercontent.com/ibelick/prompt-kit/main/components/prompt-kit/chat-container.tsx
- No branch picker, no edit/regenerate state, no runtime: pure presentational.

### 2.6 OpenAI ChatKit
- https://github.com/openai/chatkit-js (Apache-2.0 repo; npm MIT; 1,973 stars; last push 2026-07-31). Docs https://openai.github.io/chatkit-js/ .
- Distribution: JS loaded from OpenAI CDN (`cdn.platform.openai.com/deployments/chatkit/chatkit.js`) + `@openai/chatkit-react` wrapper (1.6.1) (README). Core code is CDN-hosted, i.e. not open-source UI in the repo (inference from the README; repo contents not inspected).
- Backend: either OpenAI-managed (client secrets via `openai.chatkit.sessions.create`, Agent Builder workflows) or self-hosted ChatKit server (Python SDK, custom fetch for auth) (docs overview).
- Features: streaming, tool/workflow visualisation, chain-of-thought, widgets, attachments, threads, source annotations, entity tagging. Self-hosted-only: composer @-mentions, tool menu, model picker, cancel, client effects.
- Option types in API ref: `ThemeOption`, `SupportedLocale`, `ComposerOption`, `StartScreenOption`, `WidgetsOption`, `TypographyOption`, `ColorOption` => locale support exists (list of locales not read); theming via options object, not CSS.
- A11y: not documented in what was fetched. Not inspectable.

### 2.7 LlamaIndex chat-ui
- https://github.com/run-llama/chat-ui : archived Nov 3 2026 (README), 597 stars, MIT, `@llamaindex/chat-ui` 0.6.1 (2025-08-28), 3,017 dl/wk.
- Components: ChatSection, ChatMessages, ChatInput (+ form, field, upload, submit, preview), useChatUI hook; widgets for documents; highlight.js, KaTeX, Mermaid custom renderer. shadcn + Tailwind, CSS vars.
- Example wired to AI SDK `useChat`. Tarball grep: 0 aria-label/aria-live/role strings. Effectively dead: do not build on.

### 2.8 chatscope chat-ui-kit-react
- https://github.com/chatscope/chat-ui-kit-react (MIT, 1,789 stars, last push 2025-05-15), v2.1.1, 79,681 dl/wk.
- Exports (built ES index): MainContainer, ChatContainer, ConversationHeader, MessageList, Message, MessageGroup, MessageSeparator, MessageInput, TypingIndicator, ConversationList, Conversation, Sidebar, Search, ExpansionPanel, Avatar, AvatarGroup, Status, StatusList, Loader, Overlay, Buttons (Send, Attachment, Star, Info, Ellipsis, VideoCall, VoiceCall, AddUser, Arrow), InputToolbox.
- Messaging-style (human chat), not AI: no streaming markdown, reasoning, tool UI, branches. Separate stylesheet package; FontAwesome dependency; prop-types. 
- A11y: tarball 0 aria-live/role strings, 5 files with aria-label, 1 prefers-reduced-motion. No React 19 peer verification (peer `react` range not printed: unverified).

### 2.9 NLUX
- https://github.com/nlkitai/nlux (1,391 stars, modified MPL-2.0 / NOASSERTION), docs https://docs.nlkit.com/nlux . `@nlux/react` 2.17.1 published 2024-08-15; repo pushed 2026-10-14 (so releases may be unpublished/or moved: unverified).
- `AiChat` component; adapters (LangServe, Hugging Face, custom batch/stream), themes (nova.css), markdown streaming + syntax highlighter built; "Enhanced Accessibility" listed on roadmap, not ticked (docs page). Open issue: StreamingAdapterObserver auto-completes #143.
- Tarball: 0 aria-live; 3 aria-label.

### 2.10 Stream Chat React
- https://github.com/GetStream/stream-chat-react (846 stars; proprietary Stream source licence in LICENSE: https://raw.githubusercontent.com/GetStream/stream-chat-react/master/LICENSE), v15.2.0 2026-12-10, 394,144 dl/wk.
- Needs `stream-chat` client and Stream backend (peer dep). Components: Chat, Channel, ChannelHeader, MessageList, VirtualizedMessageList, Message, MessageComposer, ChannelList, ThreadList, ThreadListItem, Thread, ChannelDetail (https://getstream.io/chat/docs/sdk/react/). Subpath exports: ai-components, a2ui, openui, slot-layout, channel-detail, emojis, mp3-encoder (package.json exports).
- v15: state moved into `stream-chat` store objects; layout plugin; translation keys stable identifiers; only English bundled; CSS variables theming in 3 groups; `WithComponents` overrides (docs).
- A11y: biggest of the set: 14 files with aria-live, 104 with aria-label, 16 `role: "status"`, 9 `role: "alert"`, @react-aria/focus dependency, 8 files with prefers-reduced-motion (tarball grep). No role=log found. Older issue #1022 "Accessibility" closed (https://github.com/GetStream/stream-chat-react/issues/1022).
- Human-to-human chat first; AI-streaming bits are secondary.

## 3. Cross-cutting findings

### Streaming / scroll
- Two scroll strategies in the field: `use-stick-to-bottom` (7.5M dl/wk; AI Elements, prompt-kit, CopilotKit) and assistant-ui's own viewport hook with `turnAnchor` and sticky-footer accounting. Virtualization (CopilotKit tanstack, Stream react-virtuoso) brings bugs (CopilotKit #8149/#8660/#8663).
- Markdown streaming: streamdown (13.6M dl/wk) dominates; prompt-kit uses marked block memoisation; assistant-ui has react-markdown + streamdown adapters; AI Elements wraps Streamdown. Layout shift handling is not documented by any library (not found in docs fetched).
- Smooth typing: assistant-ui `useSmooth`; nobody documents prefers-reduced-motion treatment of text reveal beyond a few files.

### Accessibility reality
- `role="log"` only seen in AI Elements and prompt-kit (both on the StickToBottom wrapper, copied from same pattern). assistant-ui docs list no roles. Because `role=log` has implicit `aria-live=polite`, token-by-token streaming into it can flood screen readers; none document throttling/announce-on-complete. (Inference from ARIA semantics; not tested here.)
- Only Stream has substantial live-region/status/alert coverage but for human chat.
- No library documents: focus management after send/stop, announcing "assistant is typing/finished", keyboard shortcuts for message navigation, WCAG 2.2 conformance statement, or screen-reader test results. (Docs searched; absence in fetched pages, not exhaustive.)

### Motion
- AI Elements: `motion` + Shimmer; prompt-kit: Text Shimmer, Loader, Thinking Bar, motion; assistant-ui: tw-shimmer; shadcn Trace: shimmer on running steps. All are decorative shimmer/loader; no shared choreography or reduced-motion tokens.

### i18n
- Stream only bundles English, but has stable-key dictionary and `@stream-io/i18n`. ChatKit has `SupportedLocale` option. Others: no i18n layer found (unverified in assistant-ui docs: strings are in copy-in components so editable).

### Voice
- AI Elements: speech-input, mic-selector, voice-selector, audio-player, transcription, persona. assistant-ui: Dictate primitive + speech synthesis; Stream: mp3-encoder voice recordings. Nobody ships an integrated live voice-conversation UI (realtime audio) with accessible controls (inference).

### Distribution trend
- Copy-in (shadcn) dominates new work (AI Elements, prompt-kit, shadcn AI Elements, assistant-ui CLI). Everything is Tailwind + Radix/shadcn. Framework-agnostic or CSS-only options: ChatKit (CDN), chatscope (CSS), NLUX (CSS).

## 4. Gaps where a new library could differentiate

1. Accessible streaming: a tested live-region strategy (announce sentence/complete, not tokens; "generating/finished/stopped/error" status; focus rules on send/stop/regenerate; keyboard nav between messages; reduced-motion text reveal), published with screen-reader test matrix. No competitor documents this.
2. Truly headless + styled-by-tokens theming without Tailwind: CSS variables / `@layer` / container-query theming that works in non-Tailwind apps and in embedded widgets (style isolation); today everything assumes Tailwind + shadcn, ChatKit is closed, chatscope is dated.
3. Backend-agnostic, vendor-neutral message model: assistant-ui is the only headless adapter approach but is pre-1.0 and large (cloud, many runtimes); AI Elements and CopilotKit are coupled to AI SDK / AG-UI; Stream is proprietary. A small typed message/part schema with adapters (AI SDK, AG-UI, OpenAI Responses, Anthropic) would fit.
4. Streaming layout stability: documented guarantees for no layout shift (reserved heights, block-level markdown commit, code-block/table placeholders), stable scroll anchoring with history prepend and virtualization (CopilotKit has open bugs here), with benchmarks/perf tests.
5. i18n and RTL as first-class: stable translation keys, plural/format hooks, RTL and bidi text in streaming markdown, CJK handling (streamdown has a cjk plugin only for rendering); ChatKit has locales but closed.
6. Voice/realtime and multimodal composer with accessible controls (push-to-talk keyboard, captions/transcript live region, barge-in) in one coherent kit.
7. Agent-run UI with accessible expandable traces (reasoning, tool calls, approvals): shadcn Trace claims keyboard/SR support; others are ad-hoc. Human-in-the-loop confirmation dialogs with focus handling.
8. Web-component / framework-agnostic build (Vue, Svelte, plain HTML) since only assistant-ui and CopilotKit have non-React ports and ChatKit is CDN-only.
9. Positioning risk: shadcn now ships first-party chat patterns on Base UI/React Aria/Radix; competing on "pretty copy-in components" is weak. Differentiate on behaviour (a11y, streaming, runtime, i18n, tests), and consider consuming Base UI/React Aria primitives.

## 5. Not verified / limitations
- CopilotKit exact v1/v2 component names, theming docs, and chat-level a11y (doc URLs 404; only package metadata and issues read).
- ChatKit theming/locale/a11y details and whether UI source is open (only README/overview read).
- assistant-ui copy-in `ui` registry a11y (not fetched); docs for markdown/streaming/styling pages not read.
- AI Elements npm deprecation flag status as of today; shadcn licence; InfoQ article only via search snippet.
- chatscope peer React 19 support; NLUX maintenance status (repo pushed 2026-10-14, npm last 2024-08-15).
- Tarball greps count files containing a string, not runtime behaviour; they are indicators only.
- Download numbers include CI/transitive installs (e.g. `@a2ui/react`, `streamdown`).
