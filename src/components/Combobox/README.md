# Combobox

A text input that filters a list and lets you pick one option. Use for long lists (languages, countries) where typing is faster than scrolling.

## API
`<Combobox options={Option[]} value? defaultValue? onValueChange?(value: string|null) filter?={(option, query) => boolean} name? placeholder? required? disabled? messages?>`
- `type Option = { value: string; label: string; description?: string; disabled?: boolean }`
- Default `filter`: label contains the query, case- and accent-insensitive (`normalize('NFD')`, strip diacritics), so "cest" matches "Čeština".
- Hidden `<input type="hidden" name value>` submits the selected **value**; the visible input shows the label.
- Reads `useField()`.

## Behaviour
- The popup is a `role="listbox"` in `popover="manual"` (top layer), positioned with `useAnchorPosition` under the input, same width (`anchor-size(width)`; fallback: measured).
- Opens on typing, ↓/↑, or clicking the toggle button. Closes on Esc, Tab, selection, outside click.
- Focus **stays in the input**; the active option is tracked with `useActiveDescendant` → `aria-activedescendant`.
- On blur: the input text reverts to the selected option's label (no free text in v0.1).
- No matches → a `role="status"` row with `messages.combobox.noResults(query)`.

## Anatomy
`div.parley-combobox[data-state="open|closed"]` > `input[data-slot="input"][role="combobox"]`, `button[data-slot="toggle"]`, `[data-slot="listbox"][role="listbox"]` > `[data-slot="option"][role="option"][aria-selected][data-active]`, `[data-slot="empty"]`

## Keyboard
| Key | Action |
|---|---|
| typing | Filter, open, first match active |
| ↓ / ↑ | Open; move the active option (wraps) |
| Home / End | Caret to start/end of text (not the list) |
| Enter | Select the active option, close |
| Esc | Close; second Esc clears the text |
| Tab | Close, keep the selection, move on |

## Accessibility
- `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant`.
- Options are `role="option"` with `aria-selected` on the chosen one; `data-active` is styled as the highlight.
- A results count is announced politely after filtering (debounced 300ms): `messages.combobox.results(n)`.

## CSS variables
`--parley-combobox-listbox-bg`, `--parley-combobox-listbox-max-height`, `--parley-combobox-option-active-bg`, `--parley-combobox-option-selected-color`, `--parley-combobox-radius`, `--parley-combobox-shadow`

## Messages
- `combobox.toggle` = `"Show options"`
- `combobox.noResults` = `(query) => \`No results for "${query}"\``
- `combobox.results` = `(n) => \`${n} results available\``
- `combobox.clear` = `"Clear"`

## Tests
- Typing filters (incl. diacritics); ↓ moves `aria-activedescendant`; Enter selects, closes and calls `onValueChange` with the value.
- Esc closes, a second Esc clears; blur restores the label; disabled options are skipped.
- Hidden input submits the value; axe while open.

## E2E
`e2e/combobox.spec.ts`: real positioning under the input, outside click closes.
