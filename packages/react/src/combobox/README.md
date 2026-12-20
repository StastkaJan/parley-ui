# Combobox

A text input that filters a list of options as you type, with the list in a popup. Built on the Zag `combobox` machine.

## When to use
- **Use** for long lists (languages, countries, people) where typing is faster than scrolling, or when you load options from a server as the user types.
- **Don't use** for a short list that doesn't need search (Select, or NativeSelect for plain forms and mobile), for free text with hints (Input with a `datalist`), or for a menu of actions (Menu).

## API
`<Combobox.Root>` > `<Combobox.Control>` > `<Combobox.Input>`, `<Combobox.ClearTrigger>`, `<Combobox.Trigger>`; `<Combobox.Content>{(item) => <Combobox.Item item={item} />}`

| Part | Props | Notes |
|---|---|---|
| `Combobox.Root` | `items`, `itemToString?`, `itemToValue?`, `isItemDisabled?`, `groupBy?`, `filter?`, `value?` / `defaultValue?` / `onValueChange?(value, items)`, `inputValue?` / `defaultInputValue?` / `onInputValueChange?(text)`, `open?` / `defaultOpen?` / `onOpenChange?(open)`, `multiple?`, `disabled?`, `readOnly?`, `invalid?`, `required?`, `name?`, `messages?` + div props | Renders the wrapper `<div>` |
| `Combobox.Control` | div props | Draws the input and its buttons as one box; Zag positions the popup against it |
| `Combobox.Input` | input props (no `value`) | `role="combobox"`. Gets its id, description, invalid, required and disabled state from `Field` |
| `Combobox.Trigger` | button props | Toggles the list. Named from `combobox.toggle`. `tabindex="-1"` |
| `Combobox.ClearTrigger` | button props | Clears the value. Named from `combobox.clear`. Hidden while nothing is selected. `tabindex="-1"` |
| `Combobox.Content` | div props, `children?: (item) => ReactNode` | Portal, positioner and the `role="listbox"` panel. Mounted only while open or animating out. Shows `combobox.empty` when nothing matches |
| `Combobox.Item` | `item`, div props, `children?` | `role="option"` with a check mark while selected. Default content is the item's text |

- **Items:** `items` is any array. Without the mapping props an item is `{ value: string; label: string; disabled?: boolean }`. Values are always `string[]`, also for a single pick; read a single pick as `value[0]`:

  ```tsx
  const [value, setValue] = useState<string[]>([])
  const language = value[0] // undefined until something is picked

  <Combobox.Root items={languages} value={value} onValueChange={setValue} aria-label="Language">
    <Combobox.Control>
      <Combobox.Input />
      <Combobox.Trigger />
    </Combobox.Control>
    <Combobox.Content />
  </Combobox.Root>
  ```
- **Filtering:** by default an item stays when its text contains the typed text, ignoring case and accents ("cest" finds "Čeština"). Pass your own `filter(itemText, query)`, or `filter={null}` and filter `items` yourself (server search) from `onInputValueChange`. Opening the list from the trigger after a pick shows every item again.
- **Groups:** `groupBy(item)` returns a group key; items render in groups with the key as a visible label that names the group.
- **`multiple`:** the list stays open after a pick and the input clears for the next search; selected options show a check mark. The component does not show the selected values outside the list: render them from `value` (tags, a summary line).
- **Forms:** with `name`, every selected value is submitted as `<input type="hidden" name value>`. The visible input has no name.
- **`required`:** the form can't submit until a value is picked; typed text alone does not count. The input gets `aria-required="true"` and a custom validity message (`combobox.required`) while nothing is picked, not the native `required` attribute (that would check the typed text, which `multiple` clears after each pick).
- **Form reset** (skipped when the page calls `preventDefault()` on the reset event): an uncontrolled `value` goes back to `defaultValue`; a controlled one gets `onValueChange(first value, items)` and the parent decides. With a controlled `value` that differs from the first value, nothing is said about the text: Zag re-derives it from whatever value the parent keeps. When the controlled value already is the first value (only text was typed), Zag won't re-sync, so the text is restored too (reported through `onInputValueChange` when controlled). So the input never shows something other than what the form submits. With an uncontrolled `value`, a controlled `inputValue` gets `onInputValueChange(first text)` and an uncontrolled one goes back to `defaultInputValue` (or the default value's text). Known limit: with both `defaultInputValue` and a changed value, the machine re-derives the text from the restored value.
- Controlled and uncontrolled work for `value`, `inputValue` and `open`. Every part accepts `className`, rest props and `ref`; handlers merge with the machine's.
- **Wrapper rule:** `Combobox.Root` keeps `className`, `style`, `ref` and the other div props on its `div`; `aria-label`, `aria-labelledby` and `aria-describedby` on the Root go to the input. Inside a `Field`, the input is described by the Root's `aria-describedby` first, then the Field's description; a `Field.Label` names it over a Root `aria-label`. The input takes its own `ref` and `id` on `Combobox.Input`.

## Anatomy
`[data-scope="combobox"]` with `data-part` = `root` (`.parley-combobox`), `control` (`.parley-combobox-control[data-state][data-focus][data-invalid][data-disabled]`), `input`, `trigger`, `clear-trigger`, `positioner` (`.parley-combobox-positioner`), `content` (`.parley-combobox-content[data-state][data-empty]`), `item-group`, `item-group-label`, `item` (`[data-highlighted][data-state="checked|unchecked"][data-disabled]`), `item-text`, `item-indicator`, `empty` (`.parley-combobox-empty`).

## Keyboard
Focus never leaves the input; the highlighted option is `aria-activedescendant`.

| Key | Action |
|---|---|
| Typing | Filters the list and opens it |
| ↓ / ↑ | Opens the list; moves the highlight (wraps, skips disabled options) |
| Alt+↓ / Alt+↑ | Opens / closes without moving the highlight |
| Home / End | While open: first / last option. Closed: caret to the start / end of the text |
| Enter | Picks the highlighted option. Single: closes. `multiple`: stays open |
| Escape | Closes. While closed, text that matches no option goes back to the picked option's text |
| Tab | Closes and moves focus on |

## Accessibility
- The input is `role="combobox"` with `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` (the listbox) and `aria-activedescendant`.
- The listbox is named by the `Field.Label`; `multiple` adds `aria-multiselectable`. Options carry `aria-selected` and `aria-disabled`. Groups are `role="group"` named by their label.
- The empty state sits next to the listbox, not inside it (axe `aria-required-children`), and the machine also announces it.
- Two live regions from the machine: a polite one with the result count after the text and results stop changing (`combobox.results`, `combobox.empty`), and an assertive one with the highlighted option (`combobox.highlighted`).
- The trigger and clear buttons are out of the Tab order (every action has a key in the input) but keep a 24 px target.
- Exit uses keyframes; `prefers-reduced-motion: reduce` removes the motion.

## Screen readers
**Untested.** No screen reader has been run on this component yet (plan §7 asks for an AT gate on Combobox before Tier C goes on). A tester should check each item below, with VoiceOver + Safari (macOS and iOS) and NVDA + Firefox and Chrome (Windows), on the `Default`, `Grouped`, `Multiple` and `Empty` stories, and record pass or fail with the date in this section.

1. **Focus the input** (Tab): hears the label "Language", the role ("combo box" / "edit, has autocomplete"), collapsed, the description, and "invalid entry" on the `Invalid` story.
2. **Press ↓**: hears expanded and the first option's name with its position ("Čeština, 1 of 8"). VoiceOver: check it reads the option and not only "expanded".
3. **Keep pressing ↓ / ↑**: each option is read once, the disabled "Nederlands" is skipped, and the typing caret stays in the input (type a letter after moving: it goes into the input).
4. **Type "slo"**: after a short pause hears the result count ("1 result"); the characters are echoed. Type "xyz": hears "No results".
5. **Press Enter on an option**: hears the new input value ("Slovenčina"); collapsed. In `Multiple`: hears the option as selected ("…, selected") and the list stays open.
6. **Escape**: hears collapsed; focus still on the input.
7. **Grouped story**: moving into a new group announces the group name ("Germanic") at least once (NVDA reads it; VoiceOver may not).
8. **Browse mode / rotor** (NVDA browse mode, VoiceOver rotor) while open: the listbox and its options are found, and the two hidden live regions add no stray text.
9. **iOS VoiceOver**: double-tap the input opens the keyboard; swiping right reaches the toggle and the options in the popup; double-tap an option picks it.

Known risks to watch: VoiceOver on macOS has a history of not reading `aria-activedescendant` changes in comboboxes, which is why the machine also announces the highlighted option in the assertive live region; check that the option is not read twice.

## CSS variables
`--parley-combobox-height`, `--parley-combobox-radius`, `--parley-combobox-bg`, `--parley-combobox-color`, `--parley-combobox-border`, `--parley-combobox-border-invalid`, `--parley-combobox-padding-inline`, `--parley-combobox-icon-color`, `--parley-combobox-list-bg`, `--parley-combobox-list-max-height`, `--parley-combobox-item-bg-highlighted`

## Messages
| Key | en | Use |
|---|---|---|
| `combobox.toggle` | `Show suggestions` | Name of `Combobox.Trigger` |
| `combobox.clear` | `Clear value` | Name of `Combobox.ClearTrigger` |
| `combobox.empty` | `No results` | Empty state, and its live announcement |
| `combobox.results` | `(count) => "1 result" / "3 results"` | Live result count |
| `combobox.highlighted` | `(label, selected) => "English, selected"` | Live announcement of the highlighted option |
| `combobox.required` | `Choose an option from the list` | Validation message while `required` and nothing is picked (shown by `Form`) |

## Tests
- Named and described by `Field`; ↓ opens and moves `aria-activedescendant`, skipping disabled; Enter picks, closes and keeps focus in the input.
- Typing filters ignoring case and accents; empty state; Escape closes. Reopening after a filtered pick shows every item.
- Clicking the toggle and options; disabled options can't be picked; `multiple` keeps the list open, submits hidden inputs, and the clear button empties the value.
- `required`: a pick lets the form submit in `multiple` mode although the input is empty; typed text without a pick is invalid. Form reset restores the default value and text, and `defaultInputValue` over typed text. Controlled value with uncontrolled text: the parent gets the first value and the text follows it; fully controlled reports only the value; a parent that rejects the value but would take any text keeps input and form data in step; all 8 combinations (value and text controlled or not, single and `multiple`) keep them in step after a pick and after typing without a pick; a parent that keeps its value keeps the input and the form data matching the props.
- `readOnly`: the input is read-only, the list does not open, the value stays. RTL: the provider's `dir` reaches the root, the input and the portalled list.
- Groups are named; controlled `value`, `inputValue` and `open`; invalid and disabled from `Field`; pass-through; messages from the prop and the provider; parts outside the root throw; axe closed, open with groups and a selection, empty, invalid.
- E2E (`e2e/combobox.spec.ts`): keyboard, typing, filtering, Escape, selection and axe while open, in Chromium, Firefox and WebKit.
