import { expect, test } from "vitest"
import * as api from "."

// The public surface. Adding or removing a name here is an API change: it needs a changeset (CONTRIBUTING.md §3).
const EXPORTS = [
  "AlertDialog",
  "Alert",
  "Avatar",
  "Badge",
  "Button",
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
  "Meter",
  "ParleyProvider",
  "Popover",
  "Progress",
  "Toaster",
  "createToaster",
  "Tooltip",
  "Separator",
  "Toggle",
  "ToggleGroup",
  "VisuallyHidden",
  "NativeSelect",
  "NumberField",
  "PasswordInput",
  "Textarea",
  "RadioGroup",
  "Skeleton",
  "Slider",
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
