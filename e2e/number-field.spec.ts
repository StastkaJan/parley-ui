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

  test("in a Form, a value out of range blocks the submit from Enter and from the button", async ({
    page,
  }) => {
    await gotoStory(page, "components-numberfield--in-form")
    const input = page.getByRole("spinbutton", { name: "Guests" })
    const submitted = page.getByText(/^Submitted \d+ times$/)
    await expect(submitted).toHaveText("Submitted 0 times")

    await input.pressSequentially("500")
    await page.keyboard.press("Enter")
    await expect(input).toHaveAccessibleDescription("Enter 10 or less")
    await page.getByRole("button", { name: "Book" }).click()
    await expect(input).toHaveAccessibleDescription("Enter 10 or less")
    await expect(submitted).toHaveText("Submitted 0 times")

    await input.fill("")
    await input.pressSequentially("1")
    await page.keyboard.press("Enter")
    await expect(input).toHaveAccessibleDescription("Enter 2 or more")
    await expect(submitted).toHaveText("Submitted 0 times")

    await input.fill("")
    await input.pressSequentially("7")
    await page.getByRole("button", { name: "Book" }).click()
    await expect(submitted).toHaveText("Submitted 1 times")
  })

  test("typing a decimal keeps the separator", async ({ page }) => {
    await gotoStory(page, "components-numberfield--decimal")
    const input = page.getByRole("spinbutton", { name: "Keep history (days)" })
    await input.fill("")
    await input.pressSequentially("2.75")
    await expect(input).toHaveValue("2.75")
    await page.keyboard.press("Tab")
    await expect(input).toHaveAttribute("aria-valuenow", "2.75")
  })

  test("axe: default and at the maximum", async ({ page }) => {
    await gotoStory(page, "components-numberfield--default")
    await expectNoAxeViolations(page)
    await gotoStory(page, "components-numberfield--at-maximum")
    await expectNoAxeViolations(page)
  })
})
