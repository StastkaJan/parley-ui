import { expect, test } from "@playwright/test"
import { gotoStory } from "../helpers"

const stories = [
  "dialog--open",
  "dialog--open-dark",
  "dialog--open-right-to-left",
  "alertdialog--open",
  "drawer--open",
  "drawer--bottom",
  "drawer--open-dark",
  "popover--open",
  "popover--open-dark",
  "tooltip--open",
  "hovercard--open",
  "menu--open",
  "menu--open-dark",
  "menu--context-menu-open",
]

for (const story of stories) {
  test(story, async ({ page }) => {
    await gotoStory(page, `components-${story}`)
    await expect(
      page.locator('[data-scope][data-state="open"]:is([data-part="content"], [data-part="root"])').first(),
    ).toBeVisible()
    await expect(page).toHaveScreenshot(`${story}.png`, { animations: "disabled" })
  })
}

for (const story of ["toast--default", "toast--dark"]) {
  test(story, async ({ page }) => {
    await gotoStory(page, `components-${story}`)
    await page.getByRole("button", { name: "Save" }).click()
    await page.getByRole("button", { name: "Delete" }).click()
    await expect(page.getByRole("status", { name: "Message deleted" })).toBeVisible()
    await expect(page).toHaveScreenshot(`${story}.png`, { animations: "disabled" })
  })
}
