# Conventions (apply to every component)

Each component README lists only what is specific to it; everything here applies to all components. Workflow rules (branches, versioning, vendored code) are in [../CONTRIBUTING.md](../CONTRIBUTING.md).

## 1. Folder layout

```
packages/
  core/src/
    vendor/zag/                 copied Zag.js packages (src + their tests), UPSTREAM.md, LICENSE
  core/vendor-patches/          local edits to vendor/, one .patch each (CONTRIBUTING.md §5)
    messages/                   Messages type, en.ts, cs.ts, resolve(component, override)
    utils/                      cx (className join), composeRefs, safeUrl (protocol allowlist)
  styles/src/
    tokens.css                  global tokens (--parley-*), light + dark
    base.css                    declares `@layer parley.base, parley.components;`, .parley-visually-hidden
    <name>.css                  one per component, inside `@layer parley.components`
    index.css                   imports all → parley-ui/styles.css
  react/src/
    provider/                   ParleyProvider (messages, locale, dir, theme scope), useMessages
    utils/                      useControllableState (exported), usePresence (exit animations, internal), useFormReset (native form reset in both modes, internal)
    test/                       test helpers (expectNoAxeViolations)
    styles/generated/           <name>.ts minified CSS strings, written by `scripts/build-css.mjs --modules` (checked in; `pnpm check` fails when stale)
    <name>/                     <Name>.tsx, <Name>.test.tsx, <Name>.stories.tsx, README.md, index.ts
    index.ts                    public exports (snapshot-tested)
apps/docs/                      Storybook config, MDX docs pages, Theming / i18n / Accessibility pages
e2e/                            Playwright specs
```

- Folders and CSS files use kebab-case (`radio-group/`, `radio-group.css`). Components use PascalCase (`RadioGroup.tsx`).
- Exports are named only. Each component folder has an `index.ts` that re-exports, and `src/index.ts` re-exports those.
- Machines are imported as `import * as dialog from "@zag-js/dialog"` and the binding as `@zag-js/react`. These resolve to `vendor/zag/` (tsconfig `paths`, `vite.shared.ts`, the tsdown alias); `@zag-js` is never an npm dependency.

## 2. Behaviour: machine or native

| Use | When | Components |
|---|---|---|
| **Plain markup** | No interactive behaviour (may wire ids through React context) | Card, Badge, Kbd, Spinner, Skeleton, Alert, VisuallyHidden, Field (Label, Description, Error), Fieldset, Table, Breadcrumb |
| **Native element** | The platform covers keyboard, focus and semantics | Button, Toggle (`aria-pressed`), Input, Textarea, PasswordInput, Checkbox, CheckboxGroup (`<fieldset>`), RadioGroup (native radios), Switch (`<input type="checkbox" role="switch">`), NativeSelect (`<select>`), Collapsible (`<details>`), Progress, Meter, Separator |
| **Zag machine** | Exactly these | Avatar, ToggleGroup, Dialog, AlertDialog, Drawer, Popover, Tooltip, HoverCard, Menu (with `ContextTrigger`), Toast, Combobox, Select (custom listbox), Slider, NumberField, Tabs, Accordion, Pagination, ScrollArea; Tier D per plan §6 |

A component not in this table needs its row added (owner OK) before work starts. `NativeSelect` and `Select` are two separate components on purpose: use `NativeSelect` for plain forms and mobile, `Select` when options need custom rendering.

- **Using a machine:** `const service = useMachine(machine, props)` then `const api = connect(service, normalizeProps)`, and spread `api.get<Part>Props()` on each part. Our props are mapped onto the machine props; never expose Zag's API object directly.
- **Native components** set the same anatomy attributes by hand (`data-scope`, `data-part`, `data-state`), so the CSS stays the same across frameworks.
- **Overlays** use Zag's model (plan ADR-7): a portal, a focus trap, `aria-hidden` on siblings, scroll lock, and z-index from `--parley-z-*` tokens.

## 3. Component API

- **Root:** render the semantic element. Spread rest props on the root and merge `className` with `cx()`. Accept `ref` as a prop (React 19, no `forwardRef`).
- **Compound parts:** `Dialog.Trigger`, `Dialog.Content`… Each part accepts `className`, rest props and `ref`. Parts read context through `use<Name>Context()`, which throws `"<Part> must be used inside <Name>"`.
- **Inputs with a wrapper** (Checkbox, Switch, RadioGroup.Item, NumberField, PasswordInput, NativeSelect, Meter, Progress): `className` and `style` go on the wrapper; `ref`, `id`, `aria-*` and every other prop (`name`, `value`, `required`, `onChange`, …) go on the control. Layout props style the box you see; everything a form, a script or assistive tech reads goes to the element that holds the value.
- **Roots whose control is a separate part or several elements** (Select.Root, Combobox.Root, Slider, ScrollArea): `className`, `style`, `ref`, `id` and the other div props stay on the root; `aria-label`, `aria-labelledby` and `aria-describedby` go to the control (Select's trigger, Combobox's input, every Slider thumb; ScrollArea moves only the name, to its viewport). The Trigger and Input parts take their own `ref` and `id`; a range Slider has more than one thumb, so no single control could own the ref.
- Compound roots (Select.Root, Combobox.Root, Slider) keep their own element for `ref`, `id`, `style` and `className`; only the name and description are routed to the control.
- **Description order:** one order everywhere: the control's own `aria-describedby` ids first, then the Field's description and error (`useField` joins them and drops duplicates). A visible `Field.Label` names the control over a root `aria-label`.
- State the rule in the component README ("Wrapper rule").
- **Groups:** RadioGroup is compound (`RadioGroup.Root` + `RadioGroup.Item`) and CheckboxGroup is flat (`CheckboxGroup` around plain `Checkbox`es) on purpose: a Checkbox stands alone and is reused inside the group, while a radio only exists inside a group.
  - Both take `description` and `error` props next to `legend`; the fieldset's `aria-describedby` lists own ids, then description, then error, and the error renders only while `invalid`. `invalid`, `disabled` and `required` are group props: groups don't read a surrounding `Field`, which is for one control. Fieldset keeps its parts for mixed controls.
  - `aria-invalid` goes where ARIA allows it: on the `role="radiogroup"` fieldset of RadioGroup, and on every checkbox of CheckboxGroup (not on role `group`), with the error id.
  - Inside `Form`, groups register by `name`: a required group that fails on submit gets the validation message as its error and one `ErrorSummary` entry, linked to its first enabled control.
- **Stateful props** come as a trio: `value` / `defaultValue` / `onValueChange`, or `open` / `defaultOpen` / `onOpenChange`, `checked` / …. `undefined` means uncontrolled.
- **Events:**
  - Change handlers are named `on<Thing>Change` and receive the new value only (Select and Combobox also pass the picked items). A details argument may be added later; that is not a breaking change.
  - `Menu.Root onSelect(value)` and `Menu.Item onSelect()` differ on purpose: the item already knows its value.
  - Other events are `on<Action>`.
- **Visual options** are string enums (`variant`, `size`) with one default, never piles of booleans.
  - Shared sizes: `sm | md | lg`.
  - Shared variants: `solid | soft | outline | ghost`.
  - Tones: one list, `Tone` = `neutral | primary | info | success | warning | danger`, exported from `parley-ui`. Each component accepts a subset typed as `ToneOf<…>` (`ToneOf<T extends Tone> = T`), so a tone outside the list is a type error in our own code, and a tone the component does not render is a type error for consumers. Add a tone to a subset only together with its CSS.

    | Component | Accepted tones | Default |
    | --- | --- | --- |
    | Alert | `info`, `success`, `warning`, `danger` | `info` |
    | Badge | `neutral`, `primary`, `success`, `warning`, `danger` | `neutral` |
    | Button (and AlertDialog Action / Cancel) | `neutral`, `primary`, `success`, `danger` | `primary` |
    | Menu.Item | `neutral`, `danger` | `neutral` |
    | Meter (computed from `low` / `high` / `optimum`, not a prop) | `success`, `warning`, `danger` | none |

  - `tone` is a colour role and says `danger` (Alert, Badge, Button, Menu). A toast's `type` says what happened (`info | success | warning | error | loading`, as in the toast APIs people know), so `toaster.error()` and `data-type="error"` stay, and an `error` toast renders in the danger tone. The split is deliberate: a kind of event is not renamed to match a colour.
- **`invalid`** on a form control defaults to the surrounding `Field` (groups: to `Form`); an explicit prop wins. `invalid={false}` suppresses the invalid marks (`aria-invalid`, `data-invalid`); native validity still blocks submit and the message stays described.
- **Ids** come from `useId()` and can be overridden with an `id` prop. Exception: `Toaster` takes no `id`, because the toast machine finds its region by its own id (Alt+T).
- **JSDoc:** every exported component and prop gets one line of JSDoc (Storybook shows it).
- **Source of truth for the API:** the README is the design until the code exists. After that, the TypeScript types + JSDoc are the truth, the MDX page renders them (`<ArgTypes>`), and the README keeps behaviour, keyboard and anatomy only.

**Prop-explosion smells (fail review):**
- booleans that contradict each other
- an `options` object that bundles settings
- a prop only one consumer needs
- a mode prop that changes the DOM structure

Split these into parts or slots.

## 4. Anatomy and styling

- **Root class:** `parley-<name>`.
- **Style delivery:** the root (flat components: the component itself) renders `<Styles name="<name>" css={<name>Css} />` first, which injects the shared base and its CSS file as React 19 `<style href precedence>`. A component whose CSS file has another name renders that one; one without a CSS file renders `<Styles />` (base only). React inserts styles in render order, not in `index.css` order, so when a part also carries another file's rules (a Dialog close button is a Button, a ToggleGroup item uses `toggle.css`), the root renders that file's `<Styles>` before its own. `StyleOrder.test.tsx` checks this.
- **Parts and state:**
  - Parts carry `data-scope="<name>"` and `data-part="<part>"`; machines produce these. Spread them before `{...rest}`, so a component built on top can override them.
  - State is shown with `data-state`, `data-disabled`, `data-invalid`… and ARIA attributes.
  - CSS selects on those attributes, never on DOM depth.
- **Three theming levels**, each overridable without touching our CSS:
  1. **Global tokens** in `tokens.css` on `:root`. A `[data-parley-theme="<name>"]` scope overrides only the tokens it changes; the rest inherit:
     - colour: `--parley-color-bg|surface|surface-raised|surface-sunken|text|text-muted|border|border-strong|ring|backdrop`, and `primary|info|success|warning|danger` each with a `-text` pair. All in `oklch`, with `light-dark()`
     - shape: `--parley-radius-sm|md|lg|full`
     - space: `--parley-space-1..8`
     - type: `--parley-font-family|family-mono`, `--parley-font-size-xs|sm|md|lg|xl`, `--parley-font-weight-normal|medium|bold`, `--parley-line-height|line-height-tight`
     - motion: `--parley-duration-fast|normal|slow`, `--parley-ease|ease-in|ease-out`
     - layer: `--parley-z-overlay|popover|toast|tooltip`, `--parley-shadow-sm|overlay`
     - focus: `--parley-ring-width|offset`
     - size: `--parley-size-control-sm|md|lg` (control heights), `--parley-size-icon-sm|md|lg`, `--parley-size-target-min` (24px), `--parley-size-target-touch` (44px)
     - Nested `<ParleyProvider theme>`s combine on the page, but portaled overlays (Dialog, Popover, Menu, Toast…) render in the innermost theme only: put shared tokens on `:root` or repeat them in the inner theme.
  This list is complete and frozen at 1.0: removing or renaming a token is a major change.
  2. **Component variables:** `--parley-<component>[-<part>]-<property>[-<state>]`, with the global token as fallback. Examples: `--parley-button-color`, `--parley-toggle-bg-pressed`, `--parley-switch-track-bg-checked`, `--parley-menu-item-bg-highlighted`, `--parley-meter-fill-bg-danger`.
     - **component:** the name of its CSS file in `packages/styles/src` (`radio-group`, not `radio`); a part styled in another component's CSS takes that prefix (`--parley-form-error-summary-bg`).
     - **part:** an anatomy part of that component (`item`, `track`, `thumb`, `title`…), or none.
     - **property:** exactly one CSS property word: `bg`, `color` (text colour), `border`, `border-color`, `border-width`, `border-block-end-width`, `radius`, `shadow`, `font-size`, `font-weight`, `size`, `width`, `height` and their `min-`/`max-` forms, `length`, `gap`, `indent`, `padding`, `padding-block`, `padding-inline`, `duration`, `thickness`. A name that ends in a part (a meter's bare `fill`) is not allowed.
     - **state or variant**, optional and last: an ARIA state (`checked`, `pressed`, `selected`, `current`, `expanded`, `disabled`, `invalid`), a Zag `data-*` state (`highlighted`, `dragging`), a CSS pseudo-class (`hover`, `focus`), or a tone (`primary`, `neutral`, `info`, `success`, `warning`, `danger`).
     - **`-text`** appears only in the global on-tone tokens: `--parley-color-<tone>-text` is the text colour on that tone. Only the global tokens defined in `tokens.css` are exempt from this grammar; they keep their names.
     - `pnpm lint` runs `scripts/css-names.mjs`: it parses every `--parley-*` name in the styles, READMEs, docs, stories and changesets against this grammar, and fails on a `var(--parley-…)` that has neither a definition nor a fallback. Component variable names are public API under the same rule as tokens.
  3. **Plain CSS:** our CSS sits in `@layer parley` (sub-layers `parley.base`, `parley.components`), so unlayered consumer CSS always wins. These layer names are public API.
- **No raw values outside `tokens.css`:** no colour, px or z-index. Exceptions: 1px borders, 0, and px inside `@media` / `@container` conditions (custom properties don't work there). Hover and active shades use `color-mix(in oklch, …)` from the variable.
- **Logical properties only:** `margin-inline-start`, not `margin-left`.
- **Tap targets** are at least 24×24 CSS px. The focus ring is `--parley-ring-width` (≥ 2px) at ≥ 3:1 contrast. A native checkbox or radio inside a label row is itself 24×24 (draw the visible box with `::before`/`::after`): axe `target-size` checks the input, not the label.

## 5. Motion

- **Opening and closing** (mount/unmount): CSS **keyframes** keyed on `[data-state="open"]` / `[data-state="closed"]`. Zag's `presence` waits for `animationend`, not `transitionend`. Use `usePresence` and spread its `props` **after** the machine's part props: machines set `hidden` on closed parts, and `usePresence` lifts it until the exit animation ends (proved in `usePresence.test.tsx`).
- **State changes on a mounted element** (hover, press, check): **transitions**, so they can be interrupted.
- **Durations:** overlays ≤ 200 ms (`--parley-duration-normal`). Ease-out on enter. Popovers scale from the trigger (`transform-origin: var(--transform-origin)` from Zag's popper).
- **Reduced motion:** every animation and transition sits inside `@media (prefers-reduced-motion: no-preference)`. Continuous motion (spinner, skeleton shimmer) has a still state.

## 6. Text: messages

- **No string literals in JSX** that a user can see or hear. That includes `aria-label`s, visually hidden text and live-region announcements.
- **Each component has a slice** in `packages/core/src/messages/en.ts`, e.g. `dialog: { close: 'Close' }`. Dynamic text uses functions: `pagination: { page: (n) => \`Page ${n}\` }`.
- **Resolution order:** the component's `messages` prop, then `<ParleyProvider messages>`, then `en`.
- **Content text** (labels, titles, option labels) is a normal prop or children; the consumer passes it.
- **Machine `translations` props** are fed from `messages`. Hard-coded English in vendored code is replaced (CONTRIBUTING.md §5).
- **Dates and numbers** use `Intl` with the provider's `locale`. Arrow keys follow `dir`.
- **`cs` must have every key `en` has.** A test checks this.

## 7. Tests

**Unit tests** (Vitest browser mode + Testing Library + `user-event`, in `<Name>.test.tsx`). After a native form reset, wait (`vi.waitFor` or a tick) before asserting: form controls handle `reset` in a timer, so a bare `act(() => form.reset())` also warns about an update outside `act`. Each component, at minimum:
1. **Renders** with its accessible name and role (`getByRole(role, { name })`).
2. **Keyboard:** runs the README keyboard table with `user-event`, asserting `document.activeElement` and `aria-*` after each key. The start state is asserted first.
3. **Controlled + uncontrolled:** both work (stateful components).
4. **Pass-through:** `className`, rest props and `ref` reach their element.
5. **Messages:** overriding a key through the prop and through the provider changes the output.
6. **axe:** no violations in every state that changes the DOM or ARIA (closed, open, invalid, disabled, …).
7. **Mutation check** when the test is written: break the behaviour in the source, watch the test fail, revert.

**Also:**
- `index.test.ts` snapshots the public export names.
- Vendored Zag machine tests run as they are.
- **Playwright** (`e2e/`) covers what needs a real layout: positioning, light dismiss, focus trap, the theme override, `:focus-visible`. It runs in Chromium, Firefox and WebKit.
- **Visual diffs** run in Chromium (pinned Playwright image) for light, dark, RTL and 375 px.

## 8. Docs page (`apps/docs/<name>.mdx`)

Sections, in this order:
1. What it is (one sentence)
2. When to use, and when not to
3. Example
4. Props (`<ArgTypes>`)
5. Anatomy (`data-part` list)
6. Keyboard (table)
7. Screen readers: what is announced, and known AT issues
8. CSS variables (table)
9. Messages (table)
10. Changelog link

**Stories:** one per variant and state, including dark, RTL and `cs`. Open states (open menus, expanded panels) get their own stories, so scanners can reach them.

## 9. Definition of done

- [ ] The README is final (API, anatomy, keyboard, messages, CSS variables, tests) and matches the code.
- [ ] Unit tests (all 7 points) pass. Every e2e spec the README lists passes in 3 browsers.
- [ ] Stories and the docs page are complete.
- [ ] The size budget (plan §5) holds.
- [ ] The component is exported, and the export snapshot is updated.
- [ ] A changeset is present.
- [ ] `pnpm check`, `pnpm build` and `pnpm size` are green.
- [ ] Tested browser and screen-reader pairs are listed with the date.

## 10. How the rules are enforced (set up in phase 0)

| Rule | Enforced by |
|---|---|
| Semantic elements, labels, no `div onClick`, no positive tabindex | `eslint-plugin-jsx-a11y` (strict) |
| No JSX string literals | `react/jsx-no-literals` with `{ noStrings: true, ignoreProps: true }` for text children, plus `no-restricted-syntax` banning string literals in `aria-label`, `aria-description`, `title`, `alt`, `placeholder` |
| No default exports, no `any`, no `dangerouslySetInnerHTML` | `import/no-default-export`, `@typescript-eslint/no-explicit-any`, `react/no-danger` |
| Hooks rules | `eslint-plugin-react-hooks` |
| Tokens only, logical properties, no raw z-index or px | Stylelint: `scale-unlimited/declaration-strict-value` (colour, z-index), `unit-disallowed-list: ["px"]` (ignoring `@media`/`@container` and `border*: 1px`), `liberty/use-logical-spec`, `color-no-hex`; all off for `tokens.css` |
| Baseline 2025 CSS | Stylelint `plugin/use-baseline`, with the documented enhancements allowed |
| `en` / `cs` key parity | unit test |
| Public API | export snapshot test, `attw --pack`, `publint` |
| Vendored code is traceable | CI script: every `vendor/` file has an `UPSTREAM.md` row, and `LICENSE` + `THIRD_PARTY_NOTICES.md` are in `npm pack --dry-run` |
| Changeset present | changesets bot / CI check |
| Size | `size-limit`, with budgets from plan §5 |
| Formatting | Prettier (excluding `vendor/`) |
