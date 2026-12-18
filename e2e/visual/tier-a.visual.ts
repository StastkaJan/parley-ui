import { expect, test } from "@playwright/test"
import { gotoStory } from "../helpers"

const stories = [
  "alert--info",
  "avatar--default",
  "badge--default",
  "button--default",
  "card--outline",
  "checkbox--default",
  "checkboxgroup--default",
  "field--default",
  "fieldset--default",
  "input--default",
  "kbd--default",
  "nativeselect--default",
  "passwordinput--default",
  "radiogroup--default",
  "separator--default",
  "skeleton--text",
  "spinner--default",
  "switch--default",
  "textarea--default",
  "toggle--default",
  "togglegroup--default",
]

for (const story of stories) {
  for (const scheme of ["light", "dark"] as const) {
    test(`${story}, ${scheme}`, async ({ page }) => {
      await gotoStory(page, `components-${story}`, { scheme })
      await expect(page.locator("#storybook-root")).toHaveScreenshot(`${story}-${scheme}.png`, {
        animations: "disabled",
      })
    })
  }
}
