# Tabs

Switch between sections of one view without leaving it (settings: General / Voice / Privacy). Not for page navigation (use links).

## API
`<Tabs value? defaultValue? onValueChange?(value: string) activation?="automatic|manual"="automatic" orientation?="horizontal|vertical">`
- `<TabList aria-label?>` · `<Tab value disabled?>` · `<TabPanel value forceMount?>`
- Ids from `useId` connect each Tab ↔ TabPanel (`aria-controls` / `aria-labelledby`).
- Inactive panels are `hidden` (not unmounted) **when `forceMount`** so form fields inside keep their values; the demo uses `forceMount` because the settings Form spans all three tabs. Default: unmounted.

## Behaviour
- `useRovingFocus` over the tabs (orientation from props, `dir` from provider/DOM).
- `automatic`: focusing a tab selects it. `manual`: arrows move focus only; Enter/Space selects.
- The panel itself is focusable (`tabIndex=0`) only when it has no focusable content (checked on mount).
- Form errors: if a Form error belongs to a field in an inactive panel, that Tab shows `data-invalid` (dot marker) and, on ErrorSummary link click, Tabs switches to the panel before focusing the field (Form ↔ Tabs talk through a `revealField(id)` registry in FormContext).

## Anatomy
`div.parley-tabs[data-orientation]` > `[data-slot="list"][role="tablist"]` > `button[data-slot="tab"][role="tab"][aria-selected][data-invalid]`; `[data-slot="panel"][role="tabpanel"]`

## Keyboard
| Key | Action |
|---|---|
| Tab | Into the tab list (selected tab), then into the panel |
| ← / → (horizontal), ↑ / ↓ (vertical) | Previous / next tab (wraps, skips disabled, rtl-aware) |
| Home / End | First / last tab |
| Enter / Space | Select (manual mode) |

## Accessibility
- `role="tablist|tab|tabpanel"`, `aria-selected`, `aria-orientation` when vertical.
- The selected tab has a non-colour indicator (underline bar).

## CSS variables
`--parley-tabs-border`, `--parley-tabs-indicator`, `--parley-tabs-indicator-height`, `--parley-tabs-tab-padding`, `--parley-tabs-tab-color`, `--parley-tabs-tab-color-selected`, `--parley-tabs-gap`

## Messages
`tabs.invalid` = `"contains errors"`: visually hidden suffix on a tab with `data-invalid`.

## Tests
- Arrow script asserting `document.activeElement` and `aria-selected`; wrap; Home/End; disabled skipped; rtl flips ←/→.
- Manual mode waits for Enter; controlled mode; `forceMount` keeps an input's value across switches.
- An error in an inactive panel marks the tab; `revealField` switches tabs; axe.
