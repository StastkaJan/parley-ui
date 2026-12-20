import { expect, test } from "@playwright/test"
import { expectNoAxeViolations, focused, gotoStory } from "./helpers"

test.describe("RadioGroup: native radio keyboard in a real browser", () => {
  test("Tab enters at the checked radio, arrows move and select, Tab and Shift+Tab leave and return", async ({
    page,
  }) => {
    await gotoStory(page, "components-radiogroup--in-form")
    const radio = (name: string) => page.getByRole("radio", { name })
    await page.getByRole("textbox", { name: "Topic" }).focus()
    await expect(radio("Balanced")).toBeChecked()

    await page.keyboard.press("Tab")
    await expect(radio("Balanced")).toBeFocused()

    await page.keyboard.press("ArrowDown")
    await expect(radio("Detailed")).toBeFocused()
    await expect(radio("Detailed")).toBeChecked()
    await expect(radio("Balanced")).not.toBeChecked()

    await page.keyboard.press("ArrowUp")
    await expect(radio("Balanced")).toBeFocused()
    await expect(radio("Balanced")).toBeChecked()

    await page.keyboard.press("ArrowRight")
    await expect(radio("Detailed")).toBeFocused()
    await expect(radio("Detailed")).toBeChecked()

    await page.keyboard.press("Tab")
    await expect(page.getByRole("button", { name: "Ask" })).toBeFocused()

    await page.keyboard.press("Shift+Tab")
    await expect(radio("Detailed")).toBeFocused()
  })

  test("with nothing checked, Tab enters at the first radio and Space selects it", async ({ page }) => {
    await gotoStory(page, "components-radiogroup--default")
    const first = page.getByRole("radio", { name: "Short" })
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0)

    await page.keyboard.press("Tab")
    await expect(first).toBeFocused()
    await expect(first).not.toBeChecked()

    await page.keyboard.press("Space")
    await expect(first).toBeChecked()
    await expect(focused(page)).toHaveAccessibleName("Short")
  })

  test("a disabled option is skipped by the arrow keys", async ({ page }) => {
    await gotoStory(page, "components-radiogroup--disabled-option")
    await page.getByRole("radio", { name: "Short" }).focus()
    await page.keyboard.press("ArrowDown")
    await expect(page.getByRole("radio", { name: "Detailed" })).toBeFocused()
    await expect(page.getByRole("radio", { name: "Detailed" })).toBeChecked()
  })

  test("axe: unchecked, checked, invalid, disabled, dark", async ({ page }) => {
    for (const [id, globals] of [
      ["default", {}],
      ["checked", {}],
      ["invalid", {}],
      ["disabled", {}],
      ["dark", { scheme: "dark" as const }],
    ] as const) {
      await gotoStory(page, `components-radiogroup--${id}`, globals)
      await expectNoAxeViolations(page)
    }
  })
})
