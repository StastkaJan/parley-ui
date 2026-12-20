# Collapsible

One section that shows or hides its content under an always-visible label. Native `<details>` and `<summary>`; no Zag machine (plan §6, conventions.md §2).

## When to use
- **Use** for one optional block of detail: order details, advanced options, a long explanation.
- **Don't use** for a set of sections (Accordion: heading levels, arrow keys), for content that floats over the page (Popover), or to hide content most people need.

## API
`<Collapsible.Root open? defaultOpen? onOpenChange?>` > `<Collapsible.Trigger>`, `<Collapsible.Content>`

| Part | Props | Notes |
|---|---|---|
| `Collapsible.Root` | `open?: boolean`, `defaultOpen?: boolean` (`false`), `onOpenChange?(open: boolean)` + details props | `<details>`. `open` is controlled; `undefined` means uncontrolled. State follows the native `toggle` event, so find-in-page opening the section is reported too. Pass `name` to make several Collapsibles exclusive (native) |
| `Collapsible.Trigger` | summary props | `<summary>`. Children are the label |
| `Collapsible.Content` | div props | The body, hidden by the browser while closed |

Every part accepts `className`, rest props and `ref`; `onToggle` on the root still runs.

Controlled: when the browser opens or closes the `<details>` and the parent does not change `open`, the element is set back to `open`, so it always matches the prop.

## Anatomy
`details.parley-collapsible[data-scope="collapsible"][data-part="root"][data-state="open|closed"]` > `summary[data-part="trigger"][data-state]`, `div[data-part="content"][data-state]`

`data-state` follows the `toggle` event, which the browser fires after the `open` attribute changes; style on `[open]` for the instant state.

## Keyboard
| Key | Action |
|---|---|
| Tab | To the summary, then into the content while open |
| Enter / Space | Opens or closes (native summary) |

## Accessibility
- The browser exposes the summary as a button-like control with expanded / collapsed state and the `<details>` as a group.
- The native disclosure marker stays; it flips in RTL and stays visible in `forced-colors`.
- Motion: the content fades in and out through `::details-content` (Baseline 2025), only under `prefers-reduced-motion: no-preference`. There is no height animation: animating to `auto` needs `interpolate-size`, which is not Baseline yet.

## Screen readers
- "<label>, button, collapsed/expanded" (exact wording differs per browser and AT). Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-collapsible-color`, `--parley-collapsible-padding-block`, `--parley-collapsible-indent`

## Messages
None. The label and content come from the consumer.

## Tests
- Unit: native elements and closed start; keyboard (Tab, real Enter and Space through Playwright, Tab into content); uncontrolled with `defaultOpen` and an outside open (find-in-page stand-in); controlled stays as the parent says; controlled through state; pass-through incl. `name` and `onToggle`; parts outside the root throw; axe closed and open.
- e2e: none of its own; `<details>` keyboard is native.
