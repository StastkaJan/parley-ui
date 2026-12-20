import { expect, test } from "@playwright/test"
import { gotoStory, type StoryGlobals } from "../helpers"

const variants: Array<[string, StoryGlobals, { width: number; height: number }?]> = [
  ["light", { scheme: "light" }],
  ["dark", { scheme: "dark" }],
  ["rtl", { dir: "rtl" }],
  ["mobile", {}, { width: 375, height: 667 }],
]

for (const [name, globals, viewport] of variants) {
  test(`motion proof dialog, ${name}`, async ({ page }) => {
    if (viewport) await page.setViewportSize(viewport)
    await gotoStory(page, "foundation-motion-proof--default", globals)
    await page.getByRole("button", { name: "Open dialog" }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    await expect(page).toHaveScreenshot(`motion-proof-${name}.png`)
  })
}
