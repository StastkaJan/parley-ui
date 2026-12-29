# parley-ui

## 2.0.0

### Major Changes

- [#14](https://github.com/StastkaJan/parley-ui/pull/14) [`0f71717`](https://github.com/StastkaJan/parley-ui/commit/0f71717efa1ef94c6dbf756d69c404b735abe62c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `RadioGroup.Root` and `CheckboxGroup` take `description` and `error` props next to `legend`. The fieldset's `aria-describedby` lists your own ids, then the description, then the error; the error renders only while the group is invalid. Groups no longer read a surrounding `Field.Root`: `invalid`, `disabled` and `required` are group props only. `RadioGroup.Root` is now `role="radiogroup"` (named by its legend) with `aria-invalid` while invalid. `CheckboxGroup` puts `aria-invalid` and the error id on every checkbox, select all included, and has a new `required` prop: every item is `required` while none is checked. Radios get a generated `id` unless you pass one.
  
  **Why:** a Field is made for one control. Wrapping a group in one gave two ways to describe a group and only worked by special cases in both groups. Props keep CheckboxGroup flat (conventions.md §3). ARIA 1.3 allows `aria-invalid` on `radiogroup` but not on `group`, hence the radiogroup role and the per-checkbox marks.
  
  **How to migrate:** move `<Field.Description>` around a group into its `description` prop and `<Field.Error>` into `error`, then remove the `Field.Root` and put its `invalid`, `disabled` and `required` on the group. Replace `required` on one checkbox of a group with `required` on the `CheckboxGroup`. Tests that query a RadioGroup with `getByRole("group")` use `"radiogroup"`.

- [#14](https://github.com/StastkaJan/parley-ui/pull/14) [`0f71717`](https://github.com/StastkaJan/parley-ui/commit/0f71717efa1ef94c6dbf756d69c404b735abe62c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `ContextMenu` is removed. Its trigger is now a `Menu` part, `Menu.ContextTrigger`; every other part was already `Menu`'s. The trigger class is `parley-menu-context-trigger` (was `parley-context-menu-trigger`) and its CSS moved into `menu.css`, so `parley-ui/css/context-menu.css` is gone. `ContextMenuRootProps` is gone; use `MenuRootProps`. Error messages of parts used outside a root now say "must be used inside Menu.Root".
  
  **Why:** `ContextMenu` was `Menu` with another trigger. One component with two trigger kinds gives one documented way to build a menu, and one size budget.
  
  **How to migrate:** replace `ContextMenu.Root` with `Menu.Root`, `ContextMenu.Trigger` with `Menu.ContextTrigger`, and every other `ContextMenu.X` with `Menu.X`. Rename `parley-context-menu-trigger` in your CSS to `parley-menu-context-trigger`, and drop any `parley-ui/css/context-menu.css` import (`menu.css` has the rule).

- [#15](https://github.com/StastkaJan/parley-ui/pull/15) [`ff7a5d3`](https://github.com/StastkaJan/parley-ui/commit/ff7a5d3f7a26571ecbef9c1f762b73a3e73b6b87) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** components are styled out of the box. Each component renders its CSS, plus the shared tokens and base styles, as a React 19 `<style href precedence>` that React moves into `<head>` once per page, also during server rendering. `ParleyProvider` gets three props: `layerOrder` (the cascade layer order, default `"parley.base, parley.components"`), `injectStyles` (default `true`) and `nonce` (for a nonce-based Content Security Policy). `parley-ui/styles.css` and `parley-ui/css/*.css` still ship. Each component's size now includes its CSS (Button 1.0 → 3.0 kB gzip, of which 1.1 kB is the shared base).
  
  **Why:** components rendered as bare HTML until the app found and imported the stylesheet.
  
  **How to migrate:**
  - Nothing to do if you import `parley-ui/styles.css` and do not use Tailwind: the injected CSS is the same, so the import can go.
  - To keep loading the CSS file yourself (for example under a strict CSP in Next.js), wrap the app in `<ParleyProvider injectStyles={false}>`.
  - With Tailwind CSS v4, pass `layerOrder="theme, base, parley, components, utilities"` to `ParleyProvider` and keep `@layer theme, base, parley, components, utilities;` as the first line of your CSS. Without the prop, React puts parley's layer order first and Tailwind's reset removes button backgrounds and borders.
  - With a nonce-based `style-src`, pass the nonce to `ParleyProvider`, and on the server to React's streaming render as `nonce: { style }`. See the Getting started guide.

- [#14](https://github.com/StastkaJan/parley-ui/pull/14) [`0f71717`](https://github.com/StastkaJan/parley-ui/commit/0f71717efa1ef94c6dbf756d69c404b735abe62c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `ToggleGroup.Root` is `role="toolbar"` with `aria-orientation` in both modes, and every item is a `<button>` with `aria-pressed`. Single mode no longer renders `role="radiogroup"`, `role="radio"` or `aria-checked`. The wrapper overrides Zag's roles; the vendored code is unchanged.
  
  **Why:** single mode allows nothing to be on, and arrow keys move focus without selecting. The radio pattern forbids both, so radio roles told screen-reader users something the widget does not do. A toolbar of toggle buttons (APG Toolbar) matches the behaviour.
  
  **How to migrate:** tests that query items by `radio` / `radiogroup` or read `aria-checked` use `button` / `toolbar` and `aria-pressed`. CSS on `[aria-checked]` moves to `[aria-pressed]` or `[data-state="on"]`. Use RadioGroup where real radio semantics are needed.

### Minor Changes

- [#14](https://github.com/StastkaJan/parley-ui/pull/14) [`0f71717`](https://github.com/StastkaJan/parley-ui/commit/0f71717efa1ef94c6dbf756d69c404b735abe62c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Form` shows validation errors on RadioGroup and CheckboxGroup. Groups register with `Form` by `name` (a CheckboxGroup needs one). When a `required` group fails native validation on submit, `Form` marks it invalid and shows the message, named by the group's legend ("Size is required"), as the group's `error`, unless the app passes its own. `ErrorSummary` lists one entry per group, linked to its first enabled control, formatted with the same `formValidation` messages as other entries. Choosing an option or checking an item clears it; reset clears everything.
  
  **Why:** with groups no longer reading `Field`, this is the way a required radio or checkbox group shows its error inside a `Form`. It was planned for 1.x.
  
  **How to migrate:** nothing is required. Drop `invalid` and error text you set by hand for an empty required group inside `Form`.

### Patch Changes

- [#19](https://github.com/StastkaJan/parley-ui/pull/19) [`3dfc8b5`](https://github.com/StastkaJan/parley-ui/commit/3dfc8b5a1dee79f8d14e38afeb35f8a8b9f3f135) Thanks [@StastkaJan](https://github.com/StastkaJan)! - Internal refactor, no behaviour change: Popover, HoverCard and Tooltip share one floating content and arrow helper.

- [#20](https://github.com/StastkaJan/parley-ui/pull/20) [`0a71e74`](https://github.com/StastkaJan/parley-ui/commit/0a71e747afb349b6699fd9d00d9c7d1710254dab) Thanks [@StastkaJan](https://github.com/StastkaJan)! - Internal refactor, no behaviour change: Select and Combobox share one listbox content, group and item helper.

- [#17](https://github.com/StastkaJan/parley-ui/pull/17) [`aa2d172`](https://github.com/StastkaJan/parley-ui/commit/aa2d172f7addee72b4a5c3fdb377e15f56e59467) Thanks [@StastkaJan](https://github.com/StastkaJan)! - Internal refactor, no behaviour change: Checkbox, Switch and RadioGroup.Item share one label, description and id wiring helper.

- [#18](https://github.com/StastkaJan/parley-ui/pull/18) [`694553a`](https://github.com/StastkaJan/parley-ui/commit/694553a9839e5d13f2697c7e34826b52dc7f95cd) Thanks [@StastkaJan](https://github.com/StastkaJan)! - Internal refactor, no behaviour change: Progress and Meter share one field wiring, accessible-name warning, percent format and label/value layout helper.

## 1.0.0

### Major Changes

- [#7](https://github.com/StastkaJan/parley-ui/pull/7) [`54d1811`](https://github.com/StastkaJan/parley-ui/commit/54d18112eeb9d99ebcf33bf852c71e3701c81753) Thanks [@StastkaJan](https://github.com/StastkaJan)! - First stable release. The public API (props, parts, data attributes, CSS custom properties and message keys) is now covered by semver; component CSS variables follow one grammar (text colour is `-color`, states use ARIA state names, docs/conventions.md §4): breaking changes follow the deprecation steps in CONTRIBUTING.md §3. Every optional prop accepts `undefined` (`exactOptionalPropertyTypes`), `messages` keys included through the new `MessageOverrides<K>` type, which `PartialMessages` uses per slice.
  
  Wrapper components follow one prop rule (docs/conventions.md §3). `style` moved from the control to the wrapper on Checkbox, Switch, RadioGroup.Item, NumberField, PasswordInput, NativeSelect, Meter and Progress, next to `className`; `ref`, `id`, `aria-*` and the other props stay on the control. `aria-label`, `aria-labelledby` and `aria-describedby` on `Select.Root`, `Combobox.Root` and `Slider` now name and describe the trigger, the input and every thumb instead of the root `div`; `ref` and `style` stay on the root. Inside a `Field`, your own description ids come first, then the Field's description, and a visible `Field.Label` names the control over a root `aria-label`.
  
  `Tone` (`neutral | primary | info | success | warning | danger`) is exported as one shared list. Each `tone` prop accepts its subset of it (`ToneOf<…>`; table in docs/conventions.md §3), so an unsupported tone is a type error.

### Minor Changes

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`c6f8a77`](https://github.com/StastkaJan/parley-ui/commit/c6f8a778408367460ebd824ed471e15ee6ae0988) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Accordion` (`Root`, `Item`, `Trigger`, `Content`) on the Zag `accordion` machine: one or several open, `collapsible`, disabled items, `headingLevel`, and a CSS height animation on open.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`a94c875`](https://github.com/StastkaJan/parley-ui/commit/a94c875a411e3441223ace53054355fc81f10b44) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Alert` (`Root`, `Title`, `Description`): a static message box with `info`, `success`, `warning` and `danger` tones, an icon per tone and a visually hidden tone name from the new `alert` messages. No live region by default; pass `role="alert"` or `role="status"` for alerts you insert dynamically.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`47907b2`](https://github.com/StastkaJan/parley-ui/commit/47907b28e54f8a6a9f2519486ef7a1ea5893d109) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Badge`, a non-interactive label with `solid` / `soft` / `outline` variants, five tones including `warning`, and two sizes.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`2ae38b5`](https://github.com/StastkaJan/parley-ui/commit/2ae38b5da80e0f0d0abbfa8b3c065159c01876bf) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Breadcrumb` (`Root`, `Item`, `Link`): a `<nav>` named from the new `breadcrumb` messages around an `<ol>` of links, `aria-current="page"` on the current link, and a CSS-only separator that screen readers skip and that flips in right-to-left.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`a79b18f`](https://github.com/StastkaJan/parley-ui/commit/a79b18f5f7aeb84bf31fd874e1706044f9d5e9fa) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Card` (`Root`, `Header`, `Title`, `Description`, `Body`, `Footer`): a plain-markup content surface with `outline`, `elevated` and `filled` variants and a `headingLevel` on the title.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`4742c38`](https://github.com/StastkaJan/parley-ui/commit/4742c38bac9edc9f33c66c695d70feb6e1d3a56c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `CheckboxGroup`: checkboxes in a `<fieldset>` with a shared value list and an optional "select all" parent. `invalid` (defaults to the surrounding `Field`) sets `data-invalid` on the fieldset and `aria-invalid` on every item; `disabled` also defaults to the `Field`. A native form reset returns it to its mount-time default (not a `defaultValue` changed later) and reports that through `onValueChange` in both modes: uncontrolled, it follows; controlled, the parent decides, and if it keeps its value the DOM is set back to match the prop.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`4742c38`](https://github.com/StastkaJan/parley-ui/commit/4742c38bac9edc9f33c66c695d70feb6e1d3a56c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Checkbox`: a native checkbox inside its label, with an indeterminate state, an optional description and `invalid`. A native form reset returns it to its mount-time default (not a `defaultChecked` changed later) and reports that through `onCheckedChange` in both modes: uncontrolled, it follows; controlled, the parent decides, and if it keeps its value the DOM is set back to match the prop. A reset back to mixed reports `false`.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`0c070cf`](https://github.com/StastkaJan/parley-ui/commit/0c070cf8e216b1911794baac48bd589b2f9a6a32) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Collapsible` (`Root`, `Trigger`, `Content`) on native `<details>` and `<summary>`: controlled or uncontrolled through `open` and the `toggle` event, with a fade through `::details-content`.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`c121c05`](https://github.com/StastkaJan/parley-ui/commit/c121c058d7aa622f7902b8cf08041c060e57728d) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Combobox` (`Root`, `Control`, `Input`, `Trigger`, `ClearTrigger`, `Content`, `Item`): an editable input with a filtered listbox popup on the Zag `combobox` machine. Focus stays in the input (`aria-activedescendant`). Single and `multiple` values, disabled items, groups (`groupBy`), an empty state, clear and toggle buttons, hidden inputs for form submission, and `Field` integration. `required` checks the picked value through the form (typed text alone does not count; message `combobox.required`), and a native form reset restores the uncontrolled `defaultValue` and `defaultInputValue`. New `combobox` messages; `Field` gains an internal label-id hook.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#5](https://github.com/StastkaJan/parley-ui/pull/5) [`7b44854`](https://github.com/StastkaJan/parley-ui/commit/7b448543a01d410f16573b49287dcdc6056bff9e) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `ContextMenu` (`Root`, `Trigger`, plus the `Menu` parts), opened at the pointer by right-click, long press or Shift+F10.
  **Why:** Tier B, docs/plan.md phase 2.
  **How to migrate:** nothing to migrate; new component.

- [#5](https://github.com/StastkaJan/parley-ui/pull/5) [`64838f1`](https://github.com/StastkaJan/parley-ui/commit/64838f103d4617f0f7b5ad8510bd3ecec1241079) Thanks [@StastkaJan](https://github.com/StastkaJan)! - Add `Drawer`: a modal panel that slides in from any edge, with swipe to close. `onOpenChange` fires once per open or close. `Drawer.CloseButton` has `data-part="close-button"` and its own id, apart from `Drawer.CloseTrigger` (`close-trigger`).

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`0d7d6fb`](https://github.com/StastkaJan/parley-ui/commit/0d7d6fbf8ab71dbd96b3b50342087c75b09d6c20) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Fieldset` (`Root`, `Legend`, `Description`, `Error`): a native `<fieldset>` that groups controls, with a group description and error linked by `aria-describedby`.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`d72624c`](https://github.com/StastkaJan/parley-ui/commit/d72624c26247b6b9470357eba6dd239458c95783) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Form` and `ErrorSummary`. `Form` is a native `<form noValidate>` that runs `checkValidity()` on submit and shows the errors through `Field` (a failed control makes its `Field.Root` invalid; an empty `Field.Error` shows the message). `ErrorSummary` lists every `Field.Error` as a link to its control after a failed submit and takes focus (GOV.UK pattern); an invalid control with an `id` but no `Field.Error` (a required `Checkbox`, a `Field` without `Field.Error`) is listed with its validation message. Its heading level is set with `headingLevel` (2–6, default 2). New `formValidation` messages. `Field.Error` now reports its text to a surrounding `Form`; outside a `Form` it behaves as before.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new components.

- [#5](https://github.com/StastkaJan/parley-ui/pull/5) [`fc73822`](https://github.com/StastkaJan/parley-ui/commit/fc73822d5511562fdf754b49efb16430b83b3a82) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `HoverCard` (`Root`, `Trigger`, `Content`, `Arrow`): a preview card for a link, shown on hover and focus.
  **Why:** Tier B, docs/plan.md phase 2.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`8f9de07`](https://github.com/StastkaJan/parley-ui/commit/8f9de07da07c487f0a9e80afe088924943e64280) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Kbd`, a `<kbd>` styled as a key cap, in two sizes; nest it for shortcuts.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#5](https://github.com/StastkaJan/parley-ui/pull/5) [`a710697`](https://github.com/StastkaJan/parley-ui/commit/a710697a089ae1bf50d4a44b2d1f89e3676e7690) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Menu` (`Root`, `Trigger`, `Content`, `Item`, `TriggerItem`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Group`, `GroupLabel`, `Separator`), a menu button with submenus on the Zag `menu` machine. `closeOnSelect` (default `true`) applies to `Menu.Item`; checkbox and radio items always keep the menu open, so several options can be set in one go.
  **Why:** Tier B, docs/plan.md phase 2.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`fa2cbc7`](https://github.com/StastkaJan/parley-ui/commit/fa2cbc7eaf7a9dc9c9a6c5531d4973fd031cb43f) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Meter`, a styled native `<meter>` named by its `label` or, inside a `Field`, by `Field.Label` (the field's description joins after its own ids), `low` / `high` / `optimum` shown as a success, warning or danger tone, and an optional value shown as a locale percent or `formatValue` text.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`4742c38`](https://github.com/StastkaJan/parley-ui/commit/4742c38bac9edc9f33c66c695d70feb6e1d3a56c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `NativeSelect`, a styled native `<select>` with a CSS chevron and `size`, that joins `Field` like `Input`.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`eb6020a`](https://github.com/StastkaJan/parley-ui/commit/eb6020a6bf5a6df412c955f7d0f0c5bd2ee52bfc) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `NumberField` on the Zag `number-input` machine: locale formatting and parsing from the provider locale (`@internationalized/number`), `formatOptions`, min/max (steps stop at them; a typed value outside them is kept, the input is `aria-invalid` and a form can't submit until it is fixed; messages `numberField.tooHigh` / `tooLow`), `invalid` (defaults to the surrounding `Field`, then to the range check), step, arrow and Page keys, − and + buttons named from the new `numberField` messages, `Field` support, and a hidden input that submits the plain number.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#5](https://github.com/StastkaJan/parley-ui/pull/5) [`64838f1`](https://github.com/StastkaJan/parley-ui/commit/64838f103d4617f0f7b5ad8510bd3ecec1241079) Thanks [@StastkaJan](https://github.com/StastkaJan)! - Add `Dialog`, `AlertDialog` and `Popover`: overlays on the Zag machines with one shared layer stack, focus trap, `inert` outside and exit animations. Content portaled out of a `ParleyProvider` keeps its theme (`data-parley-theme`), as do Drawer, Tooltip, HoverCard, Menu, Toast and the Select and Combobox lists. An `alertdialog` (AlertDialog, or Dialog with `role="alertdialog"`) does not close on an outside click unless `closeOnInteractOutside` is set. `Dialog.CloseButton` has `data-part="close-button"` and its own id, so it and `Dialog.CloseTrigger` (`close-trigger`) can be rendered together. A Popover without a Title (or an `aria-label` on Content) is named by its trigger.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`9117f25`](https://github.com/StastkaJan/parley-ui/commit/9117f25081d2e000a9b2509163f0b220bc20d2b4) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Pagination` on the Zag `pagination` machine: a `<nav>` named from the new `pagination` messages, previous and next, page buttons with `aria-current="page"` and ellipses. `page` / `defaultPage` / `onPageChange`, and `getHref` to render links instead of buttons. Messages can now be functions for interpolation (`pagination.page(n)`).
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`7e825ec`](https://github.com/StastkaJan/parley-ui/commit/7e825ec554d8076545a60b15f843734626704136) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `PasswordInput`, a native password input with a show/hide toggle button (`visible` / `defaultVisible` / `onVisibleChange`) and a `passwordInput.show` message. It joins `Field` like `Input`.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#3](https://github.com/StastkaJan/parley-ui/pull/3) [`cdb5e53`](https://github.com/StastkaJan/parley-ui/commit/cdb5e53abc7774b9d0dcc52db843d85e62a7615a) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** first package skeleton: `ParleyProvider` (messages, locale, direction, theme scope), `useMessages`, `useLocale`, `useControllableState`, the `en` and `cs` message sets, and `parley-ui/styles.css` with the global tokens.
  **Why:** the foundation every component builds on (docs/plan.md phase 0).
  **How to migrate:** nothing to migrate; first release.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`c47b001`](https://github.com/StastkaJan/parley-ui/commit/c47b001f7929813c6681f06755f8e0a64d2b5d49) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Progress`, a styled native `<progress>` with determinate and indeterminate states, a label (or `Field.Label`), and an optional value shown as a locale percent or `formatValue` text. The indeterminate bar stands still under reduced motion.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`4742c38`](https://github.com/StastkaJan/parley-ui/commit/4742c38bac9edc9f33c66c695d70feb6e1d3a56c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `RadioGroup` (`Root`, `Item`): native radios in a `<fieldset>`, with the browser's own arrow-key behaviour. `value`, `defaultValue` and `onValueChange` take `string | null`; `null` means nothing selected. A native form reset returns it to its mount-time default (not a `defaultValue` changed later) and reports that through `onValueChange` in both modes: uncontrolled, it follows; controlled, the parent decides, and if it keeps its value the DOM is set back to match the prop. The reset reports `null` if nothing was selected at mount. Inside a `Field`, the fieldset is described by the field's description and error after its own ids, and `invalid`, `disabled` and `required` fall back to the field.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`476e344`](https://github.com/StastkaJan/parley-ui/commit/476e34482c8c3ccb97602a4a9b425bd4a4fcd9d4) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `ScrollArea` on the Zag `scroll-area` machine: custom scrollbars over native scrolling; while it overflows, the viewport is a named, focusable region so the keyboard can scroll it.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`125bb35`](https://github.com/StastkaJan/parley-ui/commit/125bb35e687b4adb91f12c01028389de1c05db66) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Select` (`Root`, `Trigger`, `Content`, `Item`): a button (`role="combobox"`) that opens a custom listbox, on the Zag `select` machine, backed by a hidden native `<select>` so form submission, `required` and form reset work. Single and `multiple` values, groups (`groupBy`), disabled items, typeahead, a placeholder from the new `select` messages, and `Field` integration.
  **Why:** Tier C, docs/plan.md phase 3. Use `NativeSelect` for plain forms and mobile; `Select` when options need custom rendering.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`bddfc8e`](https://github.com/StastkaJan/parley-ui/commit/bddfc8e49d315fe4f5858f2dec646bc6a7fbe258) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Separator`, a horizontal `<hr>` or vertical `role="separator"` line, with a `decorative` form hidden from assistive technology.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`8f9de07`](https://github.com/StastkaJan/parley-ui/commit/8f9de07da07c487f0a9e80afe088924943e64280) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Skeleton`: an `aria-hidden` placeholder block in text, rect and circle shapes.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`6d0105a`](https://github.com/StastkaJan/parley-ui/commit/6d0105ac09bd0daf6429561a308fd993e1881f83) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Slider` on the Zag `slider` machine: one thumb or a range, `min` / `max` / `step`, vertical, marks, `formatValue` for `aria-valuetext`, disabled, `invalid` (`aria-invalid` on every thumb; defaults to the surrounding `Field`), hidden inputs for forms, and `Field` support. Every arrow key works in both orientations and follows `dir`. New `slider` messages name the range thumbs.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component. The v0.1 draft API (`value: number`, native `<input type="range">`) is replaced by `value: number[]` on the machine.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`4742c38`](https://github.com/StastkaJan/parley-ui/commit/4742c38bac9edc9f33c66c695d70feb6e1d3a56c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Spinner`: a `role="status"` loading indicator with a translatable label (`spinner.loading`), in three sizes.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`4742c38`](https://github.com/StastkaJan/parley-ui/commit/4742c38bac9edc9f33c66c695d70feb6e1d3a56c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Switch`: a native `<input type="checkbox" role="switch">` with a track and thumb, in two sizes, and `invalid` (`aria-invalid`, `data-invalid`; defaults to the surrounding `Field`). A native form reset returns it to its mount-time default (not a `defaultChecked` changed later) and reports that through `onCheckedChange` in both modes: uncontrolled, it follows; controlled, the parent decides, and if it keeps its value the DOM is set back to match the prop.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`c238b65`](https://github.com/StastkaJan/parley-ui/commit/c238b651607946fa6159a1312a29d8c20df4600e) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Table` (`Root`, `Caption`, `Head`, `Body`, `Footer`, `Row`, `HeaderCell`, `Cell`): styled HTML table in a scroll container that becomes a focusable region named by the caption when it overflows. `density`, `striped` and `stickyHeader` on the root, `numeric` alignment on cells, `scope` defaults per section. No sorting logic; the README shows how to set `aria-sort`.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#6](https://github.com/StastkaJan/parley-ui/pull/6) [`f13c4ac`](https://github.com/StastkaJan/parley-ui/commit/f13c4ac008da63f10413bead68e06beaa2032468) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Tabs` (`Root`, `List`, `Trigger`, `Indicator`, `Content`) on the Zag `tabs` machine: automatic or manual activation, horizontal or vertical, RTL-aware arrows, disabled tabs, an optional sliding indicator and lazily mounted panels.
  **Why:** Tier C, docs/plan.md phase 3.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`4742c38`](https://github.com/StastkaJan/parley-ui/commit/4742c38bac9edc9f33c66c695d70feb6e1d3a56c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Textarea`, a native multi-line input with `size` and `resize`, that joins `Field` like `Input`.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`0b55483`](https://github.com/StastkaJan/parley-ui/commit/0b55483d803d3d95a1cfa3e9e3cb47bb5f86ea6e) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Button`, `Field` (`Root`, `Label`, `Description`, `Error`, plus `useField`), `Input` and `Avatar`. `Field.Label` names the control through both `<label for>` and `aria-labelledby` (so server HTML is named before hydration); a control's own `id` becomes the label target and its own `aria-describedby` joins the Field's description and error, first and without duplicates. `Avatar.Root` reports `onStatusChange("loaded" | "error")`. The package now ships one module per file, so unused components and machines drop out of your bundle.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new components.

- [#5](https://github.com/StastkaJan/parley-ui/pull/5) [`f7f4353`](https://github.com/StastkaJan/parley-ui/commit/f7f4353f852013e3ab266d6f2bef4dfcac358cf5) Thanks [@StastkaJan](https://github.com/StastkaJan)! - Add `createToaster` and `<Toaster>`: toasts in a polite live region, with actions, pause on hover and focus, and Alt+T to reach them. The region is named from `toast.region` plus the hotkey, e.g. "Notifications (Alt+T)". `<Toaster>` takes div props (except `id`) and `ref`, which go on the region. `ToasterStore` is branded, so only `createToaster` makes one.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`7ff3c25`](https://github.com/StastkaJan/parley-ui/commit/7ff3c25790f17858d8247db485285a8cae1f0541) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `ToggleGroup` (`Root`, `Item`) on the Zag `toggle-group` machine: one or several items on, one Tab stop, arrow keys (RTL-aware), Home/End.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`ef83877`](https://github.com/StastkaJan/parley-ui/commit/ef8387741bfb8bcdc87db4968f9011db5b4fe7ba) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Toggle`, an on/off `<button aria-pressed>` with `pressed` / `defaultPressed` / `onPressedChange`, `outline` and `ghost` variants and three sizes.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.

- [#5](https://github.com/StastkaJan/parley-ui/pull/5) [`c33cca4`](https://github.com/StastkaJan/parley-ui/commit/c33cca4adb40d8068ab37844e5818bfa40c60e3c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `Tooltip` (`Root`, `Trigger`, `Content`, `Arrow`): a short text label for a control, shown on hover after a delay and at once on keyboard focus. Escape hides it; inside a Dialog, Drawer or Popover it closes only the tooltip, and the next Escape closes the layer.
  **Why:** Tier B, docs/plan.md phase 2.
  **How to migrate:** nothing to migrate; new component.

- [#4](https://github.com/StastkaJan/parley-ui/pull/4) [`4742c38`](https://github.com/StastkaJan/parley-ui/commit/4742c38bac9edc9f33c66c695d70feb6e1d3a56c) Thanks [@StastkaJan](https://github.com/StastkaJan)! - **What:** `VisuallyHidden`, a `span` that screen readers read but that is not shown.
  **Why:** Tier A, docs/plan.md phase 1.
  **How to migrate:** nothing to migrate; new component.
