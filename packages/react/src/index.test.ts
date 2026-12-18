import { expect, test } from "vitest"
import * as api from "."

// The public surface. Adding or removing a name here is an API change: it needs a changeset (CONTRIBUTING.md §3).
const EXPORTS = [
  "AlertDialog",
  "Avatar",
  "Button",
  "Dialog",
  "Drawer",
  "Field",
  "HoverCard",
  "Input",
  "ParleyProvider",
  "Popover",
  "Toaster",
  "createToaster",
  "Tooltip",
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
