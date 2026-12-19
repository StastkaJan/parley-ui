import { expect, test } from "@playwright/test"
import { expectNoAxeViolations, gotoStory } from "./helpers"

test.describe("NumberField: spinbutton keyboard in a real browser", () => {
  test("arrows ± step, Page ± 10 steps, Home/End, presses in quick succession, Tab skips the buttons", async ({
    page,
  }) => {
    await gotoStory(page, "components-numberfield--default")
    const input = page.getByRole("spinbutton", { name: "Keep history (days)" })
    await expect(input).toHaveValue("30")
    await input.focus()

    await page.keyboard.press("ArrowUp")
    await expect(input).toHaveValue("31")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    await expect(input).toHaveValue("29")
    await expect(input).toHaveAttribute("aria-valuenow", "29")
    await page.keyboard.press("PageUp")
    await expect(input).toHaveValue("39")
    await page.keyboard.press("PageDown")
    await page.keyboard.press("PageDown")
    await expect(input).toHaveValue("19")
    await page.keyboard.press("Home")
    await expect(input).toHaveValue("1")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("PageDown")
    await expect(input).toHaveValue("1")
    await page.keyboard.press("End")
    await expect(input).toHaveValue("90")
    await page.keyboard.press("PageUp")
    await expect(input).toHaveValue("90")
    await expect(input).toBeFocused()

    await page.keyboard.press("Shift+Tab")
    await expect(input).not.toBeFocused()
    await expect(page.getByRole("button", { name: "Decrease" })).not.toBeFocused()
  })

  test("axe: default and at the maximum", async ({ page }) => {
    await gotoStory(page, "components-numberfield--default")
    await expectNoAxeViolations(page)
    await gotoStory(page, "components-numberfield--at-maximum")
    await expectNoAxeViolations(page)
  })
})
