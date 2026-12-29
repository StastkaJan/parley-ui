# Styled by default, and API cleanup (2.0)

Status: decisions taken by the owner, 2026-12-29. Reviewed by two fresh reviewers (design, codebase fit); their findings are folded in.

## 1. Problem and how we know it is solved

1. **Unstyled until you find the CSS import.** A component renders bare HTML unless the app also imports `parley-ui/styles.css`.
   *Solved when* a Vite app, a Next.js App Router page and a Node `renderToString` script render `<Button>` styled with no CSS import, and the Tailwind v4 recipe still shows Parley beating preflight in both Vite and Next.
2. **Overlapping APIs**, found by a fresh audit:
   - `ContextMenu` is `Menu` with another trigger (`context-menu/ContextMenu.tsx:6`).
   - A group gets its description and error from a `Field.Root` wrapped around it, a pattern Field was not made for. Field is meant for one control.
   - Single-mode `ToggleGroup` claims radio roles without radio behaviour.
   *Solved when* each job has one documented way and roles match behaviour.
3. **Copy-pasted internals** (floating panel, list, dialog parts, label wiring, Progress/Meter). *Solved when* each helper exists once, with no API or screenshot change.

## 2. Non-goals

- No new components. No visual redesign beyond what the group change forces (§4).
- No CSS-in-JS runtime.
- No npm publishing (#12).

## 3. Styled by default

### Design
- **Delivery.** Each component renders `<style href="parley-<name>" precedence="parley">` with its minified CSS. React 19 hoists it into `<head>`, renders it once per href, and emits it during SSR. Every component also renders the shared `parley-base` chunk (tokens.css + base.css). The build is unbundled per component, so an app ships only the CSS of the components it uses.
- **Layer order (the reason for the next two points).** React inserts the first precedence style at the top of `<head>` (react-dom-client `insertStylesheet`, verified). The first `@layer` statement in a document fixes layer order. So an injected `@layer parley…` would come before the app's `@layer theme, base, parley, components, utilities;`, and Tailwind preflight would beat Parley.
- **Fix: `ParleyProvider layerOrder`.**
  - ParleyProvider renders the first style, `<style href="parley-layer-order" precedence="parley-order">@layer <order>;</style>`.
  - The default order is `parley.base, parley.components`.
  - The Tailwind recipe passes `layerOrder="theme, base, parley, components, utilities"`.
  - A component rendered without a provider is still styled, but its chunk declares the default order. If it renders before the provider, that order comes first in `<head>` and the provider's `layerOrder` is ignored for the whole page (with Tailwind: preflight wins everywhere). So the whole app goes inside the provider, and nothing from parley renders above it.
  - The href is fixed, so the first provider's `layerOrder` wins; a nested provider's `layerOrder` is ignored.
- **`ParleyProvider injectStyles={false}`.** Renders no styles at all. For apps that import `styles.css` themselves, and for strict CSP without nonce plumbing. The default is `true`.
- **`ParleyProvider nonce`.** Passed to every style on the client. On the server, React adds a nonce to precedence styles only when the app also passes `nonce: { style }` to `renderToReadableStream`/`renderToPipeableStream`. `renderToString` has no such option. The CSP guide documents this per framework.
  - The nonce comes from the first render that creates each href. A component rendered outside the provider first gets no nonce, so under strict CSP every component must sit inside the provider.
- **Generated strings.**
  - `scripts/build-css.mjs --modules` writes `packages/react/src/styles/generated/<name>.ts` (`export default "<minified css>"`), plus `base.ts` for tokens + base. Each chunk starts with `@layer parley.base, parley.components;` and is minified with lightningcss.
  - The files are checked in, and `pnpm check` regenerates them and fails if anything changed (`git diff --exit-code`).
  - They are excluded in `.prettierignore`, `eslint.config.js` and `scripts/css-names.mjs`.
  - The `.css` outputs stay: `dist/styles.css` and `dist/css/*.css` keep shipping. `sideEffects` is unchanged, because injection happens in JSX, not through an import.
- **Tests stop masking injection.** `vitest.setup.ts` and the Storybook preview stop importing `index.css`. One Storybook story keeps an "injectStyles off + file" check.

### Alternatives that lost
- **`import "./button.css"` in each built component.** Plain Node SSR and Jest break without config, so it fails metric 1.
- **ParleyProvider injects all CSS once.** Every app pays for all 45 components, and components outside a provider stay unstyled.
- **Opt-in CSS with better docs.** Doesn't meet "styled out of the box".

### Size
CSS moves into JS. Button grows by about 2.4 kB gzip (base 1.2 kB, shared across components, plus button 1.1 kB). Per-component budgets are re-measured and raised in the same PR, with the old and new numbers in the PR description. The "phase 0 probe (no CSS)" fixtures stay as they are.

## 4. API cleanup

- **ContextMenu → `Menu.ContextTrigger`.**
  - Add the existing `ContextTrigger` to the `Menu` object (`menu/Menu.tsx:313,344`). It gets no `aria-haspopup` or `aria-expanded`. One Root has one trigger kind.
  - Delete `context-menu/` and `ContextMenu.mdx`. Move the stories into Menu, and update `index.test.ts`, `ParleyProvider.test.tsx:7`, `.size-limit.js`, `Accessibility.mdx:40,90` and `conventions.md:39`.
  - The CSS rule moves to `menu.css`, and the class becomes `parley-menu-context-trigger`.
  - The e2e ids and the `contextmenu--open` baseline move to Menu ids.
- **Groups: description and error as props.**
  - `CheckboxGroup` (flat, as conventions §3 says) and `RadioGroup.Root` get `description?: ReactNode` and `error?: ReactNode` next to `legend`. The error renders only while `invalid`.
  - Both ids go into the fieldset's `aria-describedby`: own ids first, then description, then error.
  - Groups stop reading a surrounding `Field`; `invalid`, `disabled` and `required` (RadioGroup) are group props.
  - CheckboxGroup also puts `aria-invalid` and the error id on each checkbox, because ARIA 1.3 does not allow `aria-invalid` on role `group`. RadioGroup is `role="radiogroup"`, where it is allowed.
  - Fieldset keeps its parts for mixed controls.
  - Docs that show Field around a group get rewritten: the READMEs of radio-group, checkbox-group, checkbox, field and native-select, and the matching tests.
- **Form → group errors (was 1.x).**
  - Groups register with Form by `name`, as controls do today (`form/Form.tsx:26,157`).
  - When a required group fails native validation on submit, Form sets the group invalid and shows the validation message as the group's error, unless the app passes its own `error`.
  - ErrorSummary links to the group's first enabled control.
- **ToggleGroup roles.**
  - Both modes use `role="toolbar"` on the root, which is the APG Toolbar pattern for arrow-key roving, with `aria-pressed` items.
  - The wrapper overrides Zag's roles in its `mergeProps` calls (`ToggleGroup.tsx:82,113`; Zag sets them at `toggle-group.connect.ts:40,81-83`). UPSTREAM.md is unchanged.
  - Radix and React Aria use radio roles in single mode. We don't, because our single mode allows nothing pressed and arrow keys don't select, which the radio pattern forbids.
  - `ToggleGroup.test.tsx:27-33` and `e2e/toggle-group.spec.ts:4` change.
- **Internals** (after the above, one PR per helper):
  - floating content + arrow (Popover, HoverCard, Tooltip)
  - list, group and item (Select, Combobox)
  - backdrop, presence and dialog parts (Dialog, Drawer)
  - label, input and description wiring (Checkbox, Switch, RadioGroup.Item)
  - the Progress/Meter body

## 5. Decisions (ADR)

- **ADR-1. CSS through React 19 `<style href precedence>`**, with `layerOrder`, `injectStyles` and `nonce` on ParleyProvider. It can be reversed, because the CSS files stay exported.
- **ADR-2. Groups take `description` and `error` props; Field is for one control only.** This keeps CheckboxGroup flat. The cost: Fieldset (parts) and the groups (props) differ in shape.
- **ADR-3. Version 2.0.0.** Normal changesets major bumps. The first npm release will be 2.0.0.

## 6. Order of work

1. Merge #12 and #13. Story ids don't change in #13: each story sets `id: "components-<name>"`.
2. Styling, in one PR.
3. API cleanup, in one PR: ContextMenu, groups with Form errors, ToggleGroup.
4. Internals, one PR per helper.

## 7. How each requirement is verified

| Requirement | Check |
|---|---|
| Styled with no CSS import | New e2e fixtures: a Vite app and a Next App Router page, with computed Button background equal to the token. Node `renderToString` output contains `data-href` with `parley-button` |
| Tailwind order | Vite and Next fixtures with Tailwind v4 and the recipe's `layerOrder`: Parley Button keeps its background and border under preflight. Without `layerOrder` the Vite fixture fails, documenting why the prop exists |
| Hydration | New test: SSR with `renderToString`, then `hydrateRoot`, with no hydration error. Head order checked in the browser |
| Strict CSP | Streaming SSR page with `style-src 'nonce-x'` and `nonce: { style }`: no CSP violation |
| injectStyles off | No `<style data-precedence>` is rendered; the styles.css path still styles |
| Stale strings | `pnpm check` regenerates and diffs |
| Size | size-limit passes with the re-measured budgets |
| ContextMenu fold | Ported unit and e2e tests pass; the export test shows `ContextMenu` gone |
| Group props | Unit tests: name, description and error order, `aria-invalid` per checkbox, props instead of Field; axe clean; group baselines unchanged or deliberately updated |
| Form → group | Form + required RadioGroup and CheckboxGroup submitted empty: the error is shown on the group, ErrorSummary links to it, focus lands on the first control |
| ToggleGroup | Unit: `toolbar` role, `aria-pressed`, no `radio`; the e2e keyboard spec is ported |
| Internals | No test or screenshot changes; a mutation check per helper |
