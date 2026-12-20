import { expect, test } from "@playwright/test"
import { expectNoAxeViolations, focused, gotoStory } from "./helpers"

test.describe("PasswordInput in a real browser", () => {
  test.beforeEach(async ({ page }) => {
    await gotoStory(page, "components-passwordinput--default")
  })

  test("keyboard: Tab to the toggle, Enter and Space toggle, focus and value stay", async ({ page }) => {
    const input = page.getByLabel("Password", { exact: true })
    const toggle = page.getByRole("button", { name: "Show password" })
    await input.focus()
    await expect(input).toHaveAttribute("type", "password")
    await page.keyboard.press("Tab")
    await expect(toggle).toBeFocused()
    await expect(toggle).toHaveAttribute("aria-pressed", "false")

    await page.keyboard.press("Enter")
    await expect(input).toHaveAttribute("type", "text")
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
    await expect(toggle).toBeFocused()
    await expectNoAxeViolations(page)

    await page.keyboard.press("Space")
    await expect(input).toHaveAttribute("type", "password")
    await expect(toggle).toHaveAttribute("aria-pressed", "false")
    await expect(focused(page)).toHaveAccessibleName("Show password")
    await expect(input).toHaveValue("correct horse")
  })

  test("pointer: a click toggles, focuses the toggle and keeps the value and caret", async ({ page }) => {
    const input = page.getByLabel("Password", { exact: true })
    const toggle = page.getByRole("button", { name: "Show password" })
    await input.click()
    await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(3, 3))

    await toggle.click()
    await expect(input).toHaveAttribute("type", "text")
    await expect(toggle).toBeFocused()
    await expect(input).toHaveValue("correct horse")
    expect(await input.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(3)

    await toggle.click()
    await expect(input).toHaveAttribute("type", "password")
    await expect(toggle).toBeFocused()
    expect(await input.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(3)
    await expectNoAxeViolations(page)
  })

  test("the toggle is at least 24×24", async ({ page }) => {
    await gotoStory(page, "components-passwordinput--sizes")
    for (const box of await page
      .getByRole("button", { name: "Show password" })
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()))) {
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24)
    }
  })
})
