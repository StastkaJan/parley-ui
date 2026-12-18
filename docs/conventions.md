# Conventions (apply to every component)

Each component README only lists what is specific to it. Everything here applies to all of them.

## Folder layout

```
src/
  index.ts                      public exports (snapshot-tested)
  styles/
    tokens.css                  global tokens (--parley-*), light + dark
    base.css                    @layer order, reset for our parts, .parley-visually-hidden
    index.css                   imports tokens, base, every component CSS → dist/styles.css
  provider/
    ParleyProvider.tsx          messages + optional theme scope
    messages.ts                 Messages type, en defaults, useMessages(component, override)
    cs.ts                       Czech example set
  hooks/                        shared behaviour (see hooks/README.md)
  utils/
    cx.ts                       className join (falsy-skipping), ~5 lines, no dependency
    composeRefs.ts              merge a forwarded ref with an internal one
    composeHandlers.ts          call the consumer handler, then ours unless defaultPrevented
  components/<Name>/
    README.md                   instructions for this component
    <Name>.tsx                  component(s)
    <Name>.css                  styles, inside @layer parley.components
    <Name>.test.tsx             Jest + RTL + jest-axe
    <Name>.stories.tsx          one story per variant and state
    <Name>.mdx                  docs page
    index.ts                    re-exports
  demo/Assistant.stories.tsx
e2e/                            Playwright tests (see e2e/README.md)
```

## Component API

- Render the semantic element (`<button>`, `<input>`, `<dialog>`…). Spread rest props onto it, merge `className` with `cx()` from `src/utils/cx.ts`, accept `ref` (React 19, no `forwardRef`).
- Inputs with a wrapper (Switch, Select, Slider, NumberField, Checkbox): `className` goes on the wrapper, rest props and `ref` on the native control. State it in the component README.
- Root class `parley-<name>`; every part has `data-slot="<part>"`, set before `{...rest}` so a component built on it can override it. CSS selects on classes + `data-*` / `aria-*` state, never on DOM depth.
- Stateful props come as a trio: `value` / `defaultValue` / `onValueChange` (or `open`/`defaultOpen`/`onOpenChange`, `checked`/…). Use `useControllableState`. `undefined` = uncontrolled.
- Visual options are string enums (`variant`, `size`) with one default, never boolean piles.
- Ids via `useId()`, overridable with an `id` prop.
- Compound parts read context through a `use<Name>Context()` helper that throws `"<Part> must be used inside <Name>"`.
- Every exported component and prop has a one-line JSDoc comment (Storybook shows it).

## Theming: CSS variables

Three levels, each overridable from outside without touching our CSS:

1. **Global tokens** in `tokens.css` on `:root` (and on any `[data-parley-theme]` scope):
   - colour: `--parley-color-bg`, `-surface`, `-surface-raised`, `-text`, `-text-muted`, `-primary`, `-primary-text`, `-danger`, `-success`, `-border`, `-ring`. In `oklch`, light/dark via `light-dark()`, `color-scheme: light dark`.
   - shape: `--parley-radius-sm|md|lg|full`; space: `--parley-space-1..8`; type: `--parley-font-family`, `--parley-font-size-sm|md|lg`, `--parley-line-height`; motion: `--parley-duration-fast|normal`, `--parley-ease`; layer: `--parley-shadow-overlay`; focus: `--parley-ring-width`, `--parley-ring-offset`.
2. **Component variables**: each component reads `--parley-<component>-<property>` with the global token as fallback, e.g. `background: var(--parley-button-bg, var(--parley-color-primary));`. Each README lists its variables.
3. **Plain CSS**: all our CSS lives in `@layer parley`, so any unlayered consumer CSS wins without `!important`.

Rules: no raw colours or px values outside `tokens.css` (exceptions: 1px borders, and 0); derive hover/active shades with `color-mix(in oklch, …)` from the variable so overrides carry through. The docs page for each component shows its variables table, and the "Theming" docs page shows a full custom theme written only with CSS variables.

## Text: messages

- **No string literals in JSX** that a user can see or hear (including visually hidden text, `aria-label`s and live-region announcements). Lint: `react/jsx-no-literals` on `src/components/**`.
- Each component has a messages slice in `messages.ts`, e.g. `dialog: { close: 'Close' }`. Functions are allowed for dynamic text: `slider: { valueText: (v) => \`${v}\` }`.
- Resolution order: component `messages` prop → `<ParleyProvider messages>` → English default. `useMessages('dialog', props.messages)` merges them.
- Content text (labels, titles, placeholders, option labels) is a normal prop or children: the consumer always passes it.
- Each README lists its message keys with the English default.
- `cs.ts` translates every key; a test fails if a key is missing from `cs`.

## Tests (Jest, `<Name>.test.tsx`)

Per component, at minimum:
1. **Renders** with the accessible name and role (`getByRole(role, { name })`).
2. **Keyboard script** from the README: drive it with `user-event`, assert `document.activeElement` and `aria-*` after each key. Assert the start state first.
3. **Controlled + uncontrolled** both work (for stateful components).
4. **Passes through** `className`, rest props and `ref`.
5. **Messages**: overriding one key via the prop and via the provider changes the output.
6. **axe**: `expect(await axe(container)).toHaveNoViolations()` in each meaningful state (e.g. open).
7. **Mutation check** when writing the test: break the behaviour in the source, see the test fail, revert.

Also: `src/index.test.ts` snapshots the list of public exports. jsdom gaps (`showModal`, `popover`, anchor positioning) are polyfilled in `jest.setup.ts` and covered for real by Playwright.

## Docs page (`<Name>.mdx`)

Sections in this order: **What it is** (one sentence) · **When to use / when not to** · **Example** (primary story) · **Props** (`<ArgTypes>`) · **Anatomy** (`data-slot` parts) · **Keyboard** (table) · **Screen readers** (what is announced) · **CSS variables** (table) · **Messages** (table) · **Known limits**.

## Definition of done

- [ ] Follows web-guidance.md and this file; README instructions met.
- [ ] Unit tests (all 7 points) pass; e2e added if the README lists one.
- [ ] Stories: one per variant and state, including dark, rtl and cs.
- [ ] Docs page complete.
- [ ] Exported from `src/index.ts`; export snapshot updated.
- [ ] `npm run check` (types + lint + tests), `npm run build` and `npm run size` are green.
