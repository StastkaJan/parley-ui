import { expect, test } from "vitest"
import * as api from "."

// The public surface. Adding or removing a name here is an API change: it needs a changeset (CONTRIBUTING.md §3).
const EXPORTS = [
  "AlertDialog",
  "Alert",
  "Avatar",
  "Badge",
  "Button",
  "ContextMenu",
  "Combobox",
  "Select",
  "Dialog",
  "Drawer",
  "Field",
  "HoverCard",
  "Card",
  "Checkbox",
  "CheckboxGroup",
  "Fieldset",
  "Input",
  "Kbd",
  "Menu",
  "ParleyProvider",
  "Popover",
  "Toaster",
  "createToaster",
  "Tooltip",
  "Separator",
  "Toggle",
  "ToggleGroup",
  "VisuallyHidden",
  "NativeSelect",
  "PasswordInput",
  "Textarea",
  "RadioGroup",
  "Skeleton",
  "Spinner",
  "Switch",
  "cs",
  "en",
  "useControllableState",
  "useField",
  "useLocale",
  "useMessages",
]

test("public exports", () => {
  expect(Object.keys(api).sort()).toEqual([...EXPORTS].sort())
})
