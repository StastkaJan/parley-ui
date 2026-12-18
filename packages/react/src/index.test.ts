import { expect, test } from "vitest"
import * as api from "."

// The public surface. Adding or removing a name here is an API change: it needs a changeset (CONTRIBUTING.md §3).
const EXPORTS = [
  "Accordion",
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
  "Collapsible",
  "CheckboxGroup",
  "Fieldset",
  "Input",
  "Kbd",
  "ParleyProvider",
  "Popover",
  "Toaster",
  "createToaster",
  "Tooltip",
  "ScrollArea",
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
  "Tabs",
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
