# Tabs

Switches between panels of one view without leaving it (settings: General / Voice / Privacy). Built on the Zag `tabs` machine.

## When to use
- **Use** for a few peer sections of one view where only one is shown at a time.
- **Don't use** for page navigation (use links), for steps that must be done in order, or for sections a user may want to read together (use Accordion or headings).

## API
`<Tabs.Root value? defaultValue? onValueChange? activationMode? orientation? loopFocus? lazyMount?>` > `<Tabs.List>` > `<Tabs.Trigger value disabled?>`, `<Tabs.Indicator>`; `<Tabs.Content value>`

| Part | Props | Notes |
|---|---|---|
| `Tabs.Root` | `value?: string`, `defaultValue?: string`, `onValueChange?(value: string)`, `activationMode?: "automatic" \| "manual"` (`"automatic"`), `orientation?: "horizontal" \| "vertical"` (`"horizontal"`), `loopFocus?: boolean` (`true`), `lazyMount?: boolean` (`false`) | `div`. `value` is controlled; `undefined` means uncontrolled |
| `Tabs.List` | div props | `role="tablist"`. Give it `aria-label` or `aria-labelledby` when no heading names it |
| `Tabs.Trigger` | `value: string`, `disabled?: boolean` | `<button type="button" role="tab">`. Children are the label |
| `Tabs.Indicator` | div props | Optional bar that slides to the selected tab. Place it inside `Tabs.List`; with it, the selected tab's own underline is hidden |
| `Tabs.Content` | `value: string` + div props | `role="tabpanel"`, `hidden` unless selected. With `lazyMount`, it mounts on first selection and then stays mounted (keeps form values) |

Every part accepts `className`, rest props and `ref`; consumer event handlers are merged with the machine's. Arrow keys follow the `dir` from `ParleyProvider`.

## Anatomy
`div.parley-tabs[data-scope="tabs"][data-part="root"][data-orientation]` > `[data-part="list"][role="tablist"][aria-orientation]` > `button[data-part="trigger"][role="tab"][aria-selected][data-selected][data-disabled]`, `[data-part="indicator"]`; `[data-part="content"][role="tabpanel"][data-selected]`

## Keyboard
| Key | Action |
|---|---|
| Tab | Into the tab list at the selected tab, then into the panel (or the panel's first focusable element) |
| ArrowRight / ArrowLeft | Next / previous tab (horizontal; swapped in RTL). Wraps unless `loopFocus={false}`. Disabled tabs are skipped |
| ArrowDown / ArrowUp | Next / previous tab (vertical) |
| Home / End | First / last tab |
| Enter / Space | Selects the focused tab (`manual`; in `automatic` focus already selects) |

## Accessibility
- APG Tabs pattern: `tablist` / `tab` / `tabpanel`, `aria-selected`, `aria-controls` on the selected tab, the panel named by its tab, `aria-orientation`.
- Roving `tabindex` from the machine. A panel is a Tab stop (`tabindex="0"`) only when it holds no focusable element; the machine checks after each selection.
- The selected tab has a non-colour cue (a bar under it, or at the inline end when vertical); in `forced-colors` the bar uses `Highlight`.
- The indicator slides only under `prefers-reduced-motion: no-preference`.

## Screen readers
- "<label>, tab, selected, 1 of 3", then on Tab "<label>, tab panel". Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-tabs-gap`, `--parley-tabs-border`, `--parley-tabs-indicator-bg`, `--parley-tabs-indicator-size`, `--parley-tabs-tab-padding`, `--parley-tabs-tab-color`, `--parley-tabs-tab-color-selected`

## Messages
None. The list name and tab labels come from the consumer.

## Tests
- Unit: roles, names and `aria-controls`; keyboard script (Tab in, arrows with wrap, Home/End, Tab into the panel and back); a panel with focusable content is not a Tab stop; manual activation; RTL; vertical, `loopFocus={false}` and a disabled tab; click; controlled and uncontrolled; `lazyMount`; indicator size; pass-through; parts outside the root throw; axe default, selected and vertical with indicator.
- e2e (`e2e/tabs.spec.ts`, Chromium, Firefox, WebKit): the keyboard script, manual activation, RTL, focus ring and axe on the built stories.
