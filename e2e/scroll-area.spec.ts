import { expect, test } from "@playwright/test"
import { expectNoAxeViolations, focused, gotoStory } from "./helpers"

test.describe("ScrollArea in a real browser", () => {
  test("Tab focuses the overflowing viewport and the keyboard scrolls it", async ({ page }) => {
    await gotoStory(page, "components-scrollarea--default")
    const region = page.getByRole("region", { name: "Build log" })
    await expect(region).toHaveAttribute("tabindex", "0")
    await page.getByRole("button", { name: "Before" }).focus()
    await page.keyboard.press("Tab")
    await expect(region).toBeFocused()
    await expect(focused(page)).toHaveCSS("outline-style", "solid")
    await page.keyboard.press("PageDown")
    await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    await page.keyboard.press("End")
    await expect
      .poll(() => region.evaluate((el) => Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop)))
      .toBeLessThan(2)
    await page.keyboard.press("Tab")
    await expect(page.getByRole("button", { name: "After" })).toBeFocused()
    await expectNoAxeViolations(page)
  })

  test("forced colours: the bar stays shown and the thumb uses a system colour", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" })
    await gotoStory(page, "components-scrollarea--default")
    const thumb = page.locator("[data-scope='scroll-area'][data-part='thumb']")
    const canvasText = await page.evaluate(() => {
      const probe = document.createElement("i")
      probe.style.color = "CanvasText"
      document.body.append(probe)
      return getComputedStyle(probe).color
    })
    await expect(thumb).toHaveCSS("background-color", canvasText)
    await expect(page.locator("[data-scope='scroll-area'][data-part='scrollbar']")).toHaveCSS("opacity", "1")
  })

  test("axe: no overflow, both axes, RTL and dark stories", async ({ page }) => {
    for (const [id, globals] of [
      ["components-scrollarea--no-overflow", {}],
      ["components-scrollarea--both-axes", {}],
      ["components-scrollarea--right-to-left", { dir: "rtl" }],
      ["components-scrollarea--dark", { scheme: "dark" }],
    ] as const) {
      await gotoStory(page, id, globals)
      await expectNoAxeViolations(page)
    }
  })
})
