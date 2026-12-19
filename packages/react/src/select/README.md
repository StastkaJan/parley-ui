# Select

A button that opens a list of options to pick from, with custom option rendering. Built on the Zag `select` machine, with a hidden native `<select>` so forms submit and validate it.

## When to use
- **Use** to pick one or a few values from a short list (up to about 15) when options need custom rendering, groups or a styled popup that matches the rest of the UI.
- **Don't use** for plain forms and mobile, where the OS picker is better (NativeSelect), for long lists or search (Combobox), or for actions (Menu).

## API
`<Select.Root>` > `<Select.Trigger>`, `<Select.Content>{(item) => <Select.Item item={item} />}`

| Part | Props | Notes |
|---|---|---|
| `Select.Root` | `items`, `itemToString?`, `itemToValue?`, `isItemDisabled?`, `groupBy?`, `value?` / `defaultValue?` / `onValueChange?(value, items)`, `open?` / `defaultOpen?` / `onOpenChange?(open)`, `multiple?`, `disabled?`, `readOnly?`, `invalid?`, `required?`, `name?`, `messages?` + div props | Renders the wrapper `<div>` and the hidden `<select>` |
| `Select.Trigger` | button props | `role="combobox"`. Shows the picked labels, or the `select.placeholder` message. Gets its description, invalid and disabled state from `Field`. `aria-readonly="true"` when `readOnly` |
| `Select.Content` | div props, `children?: (item) => ReactNode` | Portal, positioner and the `role="listbox"` panel. Mounted only while open or animating out |
| `Select.Item` | `item`, div props, `children?` | `role="option"` with a check mark while selected. Default content is the item's text |

- **Items:** `items` is any array. Without the mapping props an item is `{ value: string; label: string; disabled?: boolean }`. Values are always `string[]`, also for a single pick; read a single pick as `value[0]`:

  ```tsx
  const [value, setValue] = useState<string[]>([])
  const country = value[0] // undefined until something is picked

  <Select.Root items={countries} value={value} onValueChange={setValue} aria-label="Country">
    <Select.Trigger />
    <Select.Content />
  </Select.Root>
  ```
- **Groups:** `groupBy(item)` returns a group key; items render in groups with the key as a visible label that names the group.
- **`multiple`:** the list stays open after a pick; the trigger shows the picked labels joined with ", ".
- **Forms:** the hidden `<select>` carries `name`, `required`, `multiple` and the options, so `FormData`, native validation and form reset work. Inside `Field`, `Field.Label` points at it, and focusing it moves focus to the trigger.
- Controlled and uncontrolled work for `value` and `open`. Every part accepts `className`, rest props and `ref`; handlers merge with the machine's.
- **Wrapper rule:** `Select.Root` keeps `className`, `style`, `ref` and the other div props on its `div`; `aria-label`, `aria-labelledby` and `aria-describedby` on the Root go to the trigger. Inside a `Field`, the trigger is described by the Root's `aria-describedby` first, then the Field's description; a `Field.Label` names it over a Root `aria-label`. The trigger takes its own `ref` and `id` on `Select.Trigger`.

## Anatomy
`[data-scope="select"]` with `data-part` = `root` (`.parley-select`), `trigger` (`.parley-select-trigger[data-state][data-placeholder-shown][data-invalid]`), `value-text`, `indicator`, `positioner` (`.parley-select-positioner`), `content` (`.parley-select-content[data-state]`), `item-group`, `item-group-label`, `item` (`[data-highlighted][data-state="checked|unchecked"][data-disabled]`), `item-text`, `item-indicator`.

## Keyboard
| Key | Action |
|---|---|
| Enter / Space / ↓ on the trigger | Opens; focus moves to the list, the picked option (or the first) is highlighted |
| ↑ on the trigger | Opens with the picked option (or the last) highlighted |
| ← / → on the closed trigger | Picks the previous / next option (single only; mirrored in RTL) |
| Typing on the closed trigger | Picks the next option starting with the typed text (single only) |
| ↓ / ↑ in the list | Moves the highlight, skipping disabled options; no wrap |
| Home / End | First / last option |
| Typing in the list | Highlights the next option starting with the typed text |
| Enter / Space | Picks the highlighted option. Single: closes and returns focus to the trigger. `multiple`: stays open |
| Escape | Closes without picking; focus returns to the trigger |
| Tab | Ignored while the list is open (Zag keeps focus in it); close with Escape or a pick first |

## Accessibility
- The trigger is a `<button role="combobox">` with `aria-haspopup="listbox"`, `aria-expanded` and `aria-controls`, named by the `Field.Label` (`aria-labelledby`). Without a `Field`, give `Select.Root` or `Select.Trigger` an `aria-label`.
- While open, focus is on the listbox, which tracks the highlighted option with `aria-activedescendant`. `multiple` adds `aria-multiselectable`. Options carry `aria-selected` and `aria-disabled`. Groups are `role="group"` named by their label.
- The hidden `<select>` is `aria-hidden` and out of the Tab order.
- The open list shows a focus ring only while no option is highlighted; the highlighted option is the focus indicator otherwise.
- Exit uses keyframes; `prefers-reduced-motion: reduce` removes the motion.

## Screen readers
- Focus on the trigger: "<label>, <value or placeholder>, combo box / pop-up button, collapsed". On open: the highlighted option and its position. Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-select-height`, `--parley-select-radius`, `--parley-select-bg`, `--parley-select-color`, `--parley-select-border`, `--parley-select-border-invalid`, `--parley-select-padding-inline`, `--parley-select-list-bg`, `--parley-select-list-max-height`, `--parley-select-item-bg-highlighted`

## Messages
| Key | en | Use |
|---|---|---|
| `select.placeholder` | `Select an option` | Trigger text while nothing is picked |

## Tests
- A button combobox named and described by `Field`, showing the placeholder.
- Enter opens with focus in the list; arrows skip disabled; Enter picks, closes and returns focus; End and typeahead move the highlight; Escape closes without picking.
- Click open and pick; disabled can't be picked; `multiple` keeps the list open and submits every value; `required` with no value fails native validation.
- `readOnly`: the trigger is `aria-readonly`, does not open by click or keys, and the value stays. RTL: the provider's `dir` reaches the root and the portalled list.
- Groups are named; controlled `value` and `open`; invalid and disabled from `Field`; pass-through; messages from the prop and the provider; parts outside the root throw; axe closed, open with groups and a selection, invalid.
- E2E (`e2e/select.spec.ts`): keyboard, typeahead, Escape, selection, form value and axe while open, in Chromium, Firefox and WebKit.
