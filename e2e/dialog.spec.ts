import { expect, test } from "@playwright/test"
import { expectNoAxeViolations, focused, gotoStory } from "./helpers"

test.describe("Dialog", () => {
  test("focus trap, inert outside, Escape returns focus", async ({ page }) => {
    await gotoStory(page, "components-dialog--default")
    const trigger = page.getByRole("button", { name: "Edit profile" })
    await trigger.focus()
    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: "Edit profile" })
    await expect(dialog).toBeVisible()
    await expect(focused(page)).toHaveAccessibleName("Close")
    await expect(page.locator("#storybook-root")).toHaveAttribute("inert")
    for (let i = 0; i < 5; i++) await page.keyboard.press("Tab")
    await expect(dialog.locator(":focus")).toHaveCount(1)
    await expectNoAxeViolations(page)
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test("Escape closes a nested popover first, then the dialog", async ({ page }) => {
    await gotoStory(page, "components-dialog--with-popover")
    await page.getByRole("button", { name: "Open settings" }).click()
    await page.getByRole("button", { name: "Filters" }).click()
    await expect(page.getByRole("dialog", { name: "Filters" })).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog", { name: "Filters" })).toHaveCount(0)
    await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog", { name: "Settings" })).toHaveCount(0)
  })
})

test.describe("Popover", () => {
  test("positions below the trigger, flips near the bottom edge, closes on outside click", async ({
    page,
  }) => {
    await gotoStory(page, "components-popover--default")
    const trigger = page.getByRole("button", { name: "Share" })
    await trigger.click()
    const panel = page.getByRole("dialog", { name: "Share link" })
    await expect(panel).toBeVisible()
    const t = await trigger.boundingBox()
    const p = await panel.boundingBox()
    expect(p!.y).toBeGreaterThanOrEqual(t!.y + t!.height)
    await expectNoAxeViolations(page)
    await page.mouse.click(5, 5)
    await expect(panel).toHaveCount(0)

    await page.setViewportSize({ width: 600, height: Math.round(t!.y + t!.height + 40) })
    await trigger.click()
    await expect(panel).toBeVisible()
    await expect(panel).toHaveAttribute("data-placement", /^top/)
  })
})
