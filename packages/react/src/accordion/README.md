# Accordion

Stacked sections, each under a heading button that shows or hides its content. Built on the Zag `accordion` machine.

## When to use
- **Use** to shorten a long page of sections people scan by title: FAQs, settings groups, filters.
- **Don't use** when people need to compare sections side by side, or for content most people need (just show it). For one standalone show/hide use Collapsible; to switch between peer views use Tabs.

## API
`<Accordion.Root multiple? collapsible? value? defaultValue? onValueChange? disabled? headingLevel?>` > `<Accordion.Item value disabled?>` > `<Accordion.Trigger>`, `<Accordion.Content>`

| Part | Props | Notes |
|---|---|---|
| `Accordion.Root` | `multiple?: boolean` (`false`), `collapsible?: boolean` (`false`), `value?: string[]`, `defaultValue?: string[]` (`[]`), `onValueChange?(value: string[])`, `disabled?: boolean`, `headingLevel?: 1–6` (`3`) | `div`. `value` is controlled; `undefined` means uncontrolled. Without `multiple` or `collapsible`, the open item can't be closed by its own button |
| `Accordion.Item` | `value: string`, `disabled?: boolean` + div props | One section |
| `Accordion.Trigger` | button props | Renders `<h{headingLevel}>` around a `<button type="button">`; props, `className` and `ref` go on the button. Children are the title |
| `Accordion.Content` | div props | `role="region"` named by its trigger, `hidden` while closed. Children sit in an inner `[data-part="item-body"]` that carries the padding |

Every part accepts `className`, rest props and `ref`; consumer event handlers are merged with the machine's.

## Anatomy
`div.parley-accordion[data-scope="accordion"][data-part="root"]` > `[data-part="item"][data-state="open|closed"]` > `h3[data-part="item-heading"]` > `button[data-part="item-trigger"][aria-expanded][data-state]`; `[data-part="item-content"][role="region"][data-state]` > `[data-part="item-body"]`

The chevron is the trigger's `::after`.

## Keyboard
| Key | Action |
|---|---|
| Tab / Shift+Tab | Next / previous trigger, and into the content of open items |
| Enter / Space | Opens or closes the focused item |
| ArrowDown / ArrowUp | Next / previous trigger (wraps). Disabled items are skipped |
| Home / End | First / last trigger |

## Accessibility
- APG Accordion pattern: each trigger is a button with `aria-expanded` and `aria-controls` inside a heading of `headingLevel`; each panel is a `region` labelled by its trigger.
- In single, non-collapsible mode the open item's button gets `aria-disabled="true"` (APG), because pressing it does nothing.
- Opening animates the height (`grid-template-rows` from `0fr` keyframes) and fades in, only under `prefers-reduced-motion: no-preference`. Closing is instant: the machine sets `hidden` at once. The Zag accordion exposes no content-height variable (only Zag `collapsible` sets `--height`), so the height animation is CSS-only.
- Content is clipped while it animates; the body padding leaves room for focus rings of controls inside.

## Screen readers
- "<title>, heading level 3", "<title>, button, collapsed/expanded". Known AT issues: not tested with a screen reader yet (phase AT gate, web-guidance.md §3).

## CSS variables
`--parley-accordion-border`, `--parley-accordion-padding-inline`, `--parley-accordion-trigger-color`

## Messages
None. Titles and content come from the consumer.

## Tests
- Unit: heading level, `aria-expanded`, `aria-controls`, region name; keyboard script (Tab, Enter/Space, arrows with wrap, Home/End); Tab into open content only; single, collapsible and multiple; `aria-disabled` on the locked item; RTL; disabled item and root; controlled and uncontrolled; the open keyframes; pass-through; parts outside their parents throw; axe closed, open and disabled.
- e2e (`e2e/accordion.spec.ts`, Chromium, Firefox, WebKit): the keyboard script, RTL, focus ring and axe on the built stories.
