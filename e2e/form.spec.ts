import { expect, test } from "@playwright/test"
import { expectNoAxeViolations, gotoStory } from "./helpers"

test.describe("Form + ErrorSummary in a real browser", () => {
  test("a failed submit shows the summary, focuses it, and its links focus the fields", async ({ page }) => {
    await gotoStory(page, "components-form--default")
    const summary = page.locator(".parley-error-summary")
    const name = page.getByRole("textbox", { name: /^Name/ })
    const email = page.getByRole("textbox", { name: /^Email/ })
    await expect(summary).toHaveCount(0)

    await page.getByRole("button", { name: "Create account" }).click()
    await expect(summary).toBeFocused()
    await expect(page.getByRole("heading", { name: "There is a problem" })).toBeVisible()
    const links = summary.getByRole("link")
    await expect(links).toHaveText(["Name is required", "Enter an email address like name@example.com"])
    await expect(name).toHaveAttribute("aria-invalid", "true")
    await expect(page.locator("output")).toHaveText("")

    await links.nth(1).click()
    await expect(email).toBeFocused()

    await links.nth(0).focus()
    await page.keyboard.press("Enter")
    await expect(name).toBeFocused()
    await expect(page).not.toHaveURL(/#/)
  })

  test("fixing the fields clears the errors; a valid submit goes through", async ({ page }) => {
    await gotoStory(page, "components-form--default")
    await page.getByRole("button", { name: "Create account" }).click()
    await page.getByRole("textbox", { name: /^Name/ }).fill("Ada")
    await expect(page.locator(".parley-error-summary").getByRole("link")).toHaveCount(1)
    await page.getByRole("textbox", { name: /^Email/ }).fill("ada@example.com")
    await expect(page.locator(".parley-error-summary")).toHaveCount(0)
    await page.getByRole("button", { name: "Create account" }).click()
    await expect(page.locator("output")).toHaveText("Ada")
  })

  test("axe: before submit, with the summary, dark, right-to-left", async ({ page }) => {
    for (const id of ["default", "submitted", "submitted-dark", "submitted-right-to-left"]) {
      await gotoStory(page, `components-form--${id}`)
      if (id !== "default") await expect(page.locator(".parley-error-summary")).toBeFocused()
      await expectNoAxeViolations(page)
    }
  })
})
