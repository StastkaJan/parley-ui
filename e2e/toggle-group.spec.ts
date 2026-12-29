import { expect, test, type Page } from "@playwright/test"
import { expectNoAxeViolations, focused, gotoStory } from "./helpers"

const item = (page: Page, name: string) => page.getByRole("toolbar").getByRole("button", { name })

test.describe("ToggleGroup keyboard in a real browser", () => {
  test("one Tab stop, arrows wrap, Home/End, Space/Enter toggle, Tab leaves", async ({ page }) => {
    await gotoStory(page, "components-togglegroup--default")
    await page.getByRole("button", { name: "Before" }).focus()
    await expect(page.getByRole("button", { name: "Before" })).toBeFocused()

    await page.keyboard.press("Tab")
    await expect(item(page, "Left")).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(item(page, "Center")).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(item(page, "Right")).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(item(page, "Left")).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await expect(item(page, "Right")).toBeFocused()
    await page.keyboard.press("Home")
    await expect(item(page, "Left")).toBeFocused()
    await page.keyboard.press("End")
    await expect(item(page, "Right")).toBeFocused()

    await page.keyboard.press("Space")
    await expect(item(page, "Right")).toHaveAttribute("aria-pressed", "true")
    await page.keyboard.press("ArrowLeft")
    await expect(item(page, "Center")).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(item(page, "Center")).toHaveAttribute("aria-pressed", "true")
    await expect(item(page, "Right")).toHaveAttribute("aria-pressed", "false")
    await expect(focused(page)).toHaveCSS("outline-style", "solid")
    await expectNoAxeViolations(page)

    await page.keyboard.press("Tab")
    await expect(page.getByRole("button", { name: "After" })).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(item(page, "Center")).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(page.getByRole("button", { name: "Before" })).toBeFocused()
  })

  test("RTL flips ArrowLeft and ArrowRight", async ({ page }) => {
    await gotoStory(page, "components-togglegroup--right-to-left", { dir: "rtl" })
    await page.getByRole("button", { name: "Before" }).focus()
    await page.keyboard.press("Tab")
    await expect(item(page, "Left")).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await expect(item(page, "Center")).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(item(page, "Left")).toBeFocused()
    await expectNoAxeViolations(page)
  })

  test("axe: multiple, vertical, disabled and dark stories", async ({ page }) => {
    for (const [id, globals] of [
      ["components-togglegroup--multiple", {}],
      ["components-togglegroup--vertical", {}],
      ["components-togglegroup--disabled", {}],
      ["components-togglegroup--dark", { scheme: "dark" }],
    ] as const) {
      await gotoStory(page, id, globals)
      await expectNoAxeViolations(page)
    }
  })

  test("forced colors: the on item is not shown by author colour alone", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" })
    await gotoStory(page, "components-togglegroup--selected")
    const bg = (name: string) => item(page, name).evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(await bg("Center")).not.toBe(await bg("Left"))
  })
})
