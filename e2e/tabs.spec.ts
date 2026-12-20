import { expect, test, type Page } from "@playwright/test"
import { expectNoAxeViolations, focused, gotoStory } from "./helpers"

const tab = (page: Page, name: string) => page.getByRole("tab", { name })

test.describe("Tabs keyboard in a real browser", () => {
  test("one Tab stop, arrows select with wrap, Home/End, Tab into the panel content and out", async ({
    page,
  }) => {
    await gotoStory(page, "components-tabs--default")
    await page.getByRole("button", { name: "Before" }).focus()

    await page.keyboard.press("Tab")
    await expect(tab(page, "General")).toBeFocused()
    await expect(focused(page)).toHaveCSS("outline-style", "solid")
    await page.keyboard.press("ArrowRight")
    await expect(tab(page, "Voice")).toBeFocused()
    await expect(tab(page, "Voice")).toHaveAttribute("aria-selected", "true")
    await page.keyboard.press("End")
    await expect(tab(page, "Privacy")).toBeFocused()
    await expect(tab(page, "Privacy")).toHaveAttribute("aria-selected", "true")
    await page.keyboard.press("ArrowRight")
    await expect(tab(page, "General")).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await expect(tab(page, "Privacy")).toBeFocused()
    await page.keyboard.press("Home")
    await expect(tab(page, "General")).toBeFocused()
    await expect(tab(page, "General")).toHaveAttribute("aria-selected", "true")

    await page.keyboard.press("Tab")
    await expect(page.getByRole("tabpanel", { name: "General" })).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(page.getByRole("button", { name: "After" })).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Shift+Tab")
    await expect(tab(page, "General")).toBeFocused()

    await page.keyboard.press("ArrowRight")
    await expect(tab(page, "Voice")).toHaveAttribute("aria-selected", "true")
    await page.keyboard.press("Tab")
    await expect(page.getByRole("textbox", { name: "Speaking rate" })).toBeFocused()
    await expectNoAxeViolations(page)
  })

  test("manual activation: arrows move focus, Enter selects", async ({ page }) => {
    await gotoStory(page, "components-tabs--manual")
    await page.getByRole("button", { name: "Before" }).focus()
    await page.keyboard.press("Tab")
    await page.keyboard.press("ArrowRight")
    await expect(tab(page, "Voice")).toBeFocused()
    await expect(tab(page, "Voice")).toHaveAttribute("aria-selected", "false")
    await page.keyboard.press("Enter")
    await expect(tab(page, "Voice")).toHaveAttribute("aria-selected", "true")
  })

  test("vertical uses ArrowDown and ArrowUp", async ({ page }) => {
    await gotoStory(page, "components-tabs--vertical")
    await page.getByRole("button", { name: "Before" }).focus()
    await page.keyboard.press("Tab")
    await page.keyboard.press("ArrowDown")
    await expect(tab(page, "Voice")).toBeFocused()
    await page.keyboard.press("ArrowUp")
    await expect(tab(page, "General")).toBeFocused()
  })

  test("RTL flips ArrowLeft and ArrowRight", async ({ page }) => {
    await gotoStory(page, "components-tabs--right-to-left", { dir: "rtl" })
    await page.getByRole("button", { name: "Before" }).focus()
    await page.keyboard.press("Tab")
    await expect(tab(page, "General")).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await expect(tab(page, "Voice")).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(tab(page, "General")).toBeFocused()
    await expectNoAxeViolations(page)
  })

  test("the indicator sits under the selected tab", async ({ page }) => {
    await gotoStory(page, "components-tabs--with-indicator")
    const bar = page.locator("[data-scope='tabs'][data-part='indicator']")
    await tab(page, "Voice and audio").click()
    await expect
      .poll(async () => {
        const [a, b] = await Promise.all([bar.boundingBox(), tab(page, "Voice and audio").boundingBox()])
        return a && b ? Math.abs(a.x - b.x) < 1 && Math.abs(a.width - b.width) < 1 : false
      })
      .toBe(true)
  })

  test("axe: vertical, indicator, disabled tab and dark stories", async ({ page }) => {
    for (const [id, globals] of [
      ["components-tabs--vertical", {}],
      ["components-tabs--with-indicator", {}],
      ["components-tabs--disabled-tab", {}],
      ["components-tabs--dark", { scheme: "dark" }],
    ] as const) {
      await gotoStory(page, id, globals)
      await expectNoAxeViolations(page)
    }
  })
})
