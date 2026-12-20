# NativeSelect

A styled native `<select>`.

## When to use
- **Use** to pick one value from a list in a plain form, especially on mobile, where the platform picker is the best UI. Put it inside `Field.Root` for its label.
- **Don't use** when options need custom rendering (icons, descriptions): use Select. For typing to filter a long list use Combobox. For 2–5 visible choices use RadioGroup.

## API
`<NativeSelect size? …selectProps>` > `<option>`, `<optgroup>`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Height from `--parley-size-control-*` |

**Wrapper rule:** `className` and `style` go on the wrapper `span`; rest props (`value`, `defaultValue`, `onChange`, `name`, `autoComplete`, `multiple`, …) and `ref` go to the `<select>`. Inside `Field.Root` the select takes `id`, `aria-labelledby` (unless it has its own `aria-label`), `aria-describedby`, `aria-invalid`, `required` and `disabled` from `useField()`; explicit props win. Its own `id` becomes the Field's control id, so the label follows it; its own `aria-describedby` ids come first, then the description and error, without duplicates. Controlled and uncontrolled work as on a native select. Children are native `<option>` and `<optgroup>` elements. For a placeholder, add `<option value="" disabled>` and `defaultValue=""`.

## Anatomy
`span.parley-native-select[data-scope="native-select"][data-part="root"][data-size][data-disabled]` (chevron is the wrapper's `::after`) > `select[data-part="select"]`

## Keyboard
Native select. Closed: Arrow keys (Windows/Linux) change the value, Space / Alt+Arrow Down open the platform picker, typing selects by first letter. Open: Arrow keys move, Enter picks, Escape closes.

## Accessibility
- Native `<select>`: role, value, keyboard and the mobile picker come from the platform.
- The chevron is CSS-only, so it is not announced; in `forced-colors` it uses `ButtonText`.
- `:focus-visible` ring from `--parley-ring-*`. Invalid style from `[aria-invalid="true"]` and `:user-invalid`.

## Screen readers
- "<label>, combo box, <value>" (NVDA, JAWS), "<label>, <value>, pop-up button" (VoiceOver). Known AT issues: not tested with a screen reader yet.

## CSS variables
`--parley-native-select-bg`, `--parley-native-select-color`, `--parley-native-select-border`, `--parley-native-select-border-invalid`, `--parley-native-select-radius`, `--parley-native-select-height`, `--parley-native-select-padding-inline`, `--parley-native-select-chevron-color`

## Messages
None. All text comes from the consumer.

## Tests
- Role and name, options and groups; Tab focuses it, choosing an option changes the value (uncontrolled), fires `onChange` and keeps focus; controlled value. The platform picker keys are native and not re-tested.
- Takes id, description, invalid, required and disabled from Field; its own `id` wins and the label and description follow it; wrapper rule pass-through; axe in default, invalid, disabled.
