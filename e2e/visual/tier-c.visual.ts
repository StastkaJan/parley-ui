import { expect, test } from "@playwright/test"
import { gotoStory } from "../helpers"

const overlays = [
  "combobox--open",
  "combobox--open-dark",
  "select--open",
  "select--open-dark",
  "select--open-right-to-left",
]

const stories = [
  "combobox--invalid",
  "slider--range",
  "slider--dark",
  "slider--right-to-left",
  "numberfield--default",
  "numberfield--dark",
  "progress--default",
  "progress--dark",
  "meter--tones",
  "tabs--with-indicator",
  "tabs--dark",
  "tabs--right-to-left",
  "accordion--open",
  "accordion--dark",
  "collapsible--open",
  "scrollarea--default",
  "scrollarea--dark",
  "pagination--middle-page",
  "pagination--dark",
  "pagination--right-to-left",
  "breadcrumb--default",
  "breadcrumb--right-to-left",
  "form--submitted",
  "form--submitted-dark",
  "table--striped",
  "table--dark",
]

for (const story of overlays) {
  test(story, async ({ page }) => {
    await gotoStory(page, `components-${story}`)
    await expect(page.locator('[data-scope][data-part="content"][data-state="open"]').first()).toBeVisible()
    await expect(page).toHaveScreenshot(`${story}.png`, { animations: "disabled" })
  })
}

for (const story of stories) {
  test(story, async ({ page }) => {
    await gotoStory(page, `components-${story}`)
    await page.waitForLoadState("networkidle")
    await expect(page).toHaveScreenshot(`${story}.png`, { animations: "disabled" })
  })
}
