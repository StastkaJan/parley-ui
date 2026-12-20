import { expect, test, type Locator } from "@playwright/test"
import { expectNoAxeViolations, gotoStory } from "./helpers"

const valueOf = async (thumb: Locator) => Number(await thumb.getAttribute("aria-valuenow"))

test.describe("Slider in a real browser", () => {
  test("keyboard: Tab in, arrows, Page, Home/End, Tab out; focus ring", async ({ page }) => {
    await gotoStory(page, "components-slider--default")
    const thumb = page.getByRole("slider", { name: "Volume" })
    await page.getByRole("button", { name: "Before" }).focus()
    await page.keyboard.press("Tab")
    await expect(thumb).toBeFocused()
    await expect(thumb).toHaveAttribute("aria-valuenow", "50")
    await page.keyboard.press("ArrowRight")
    await expect(thumb).toHaveAttribute("aria-valuenow", "51")
    await page.keyboard.press("ArrowUp")
    await expect(thumb).toHaveAttribute("aria-valuenow", "52")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowLeft")
    await expect(thumb).toHaveAttribute("aria-valuenow", "50")
    await page.keyboard.press("PageUp")
    await expect(thumb).toHaveAttribute("aria-valuenow", "60")
    await page.keyboard.press("PageDown")
    await expect(thumb).toHaveAttribute("aria-valuenow", "50")
    await page.keyboard.press("Home")
    await expect(thumb).toHaveAttribute("aria-valuenow", "0")
    await page.keyboard.press("End")
    await expect(thumb).toHaveAttribute("aria-valuenow", "100")
    expect(await thumb.evaluate((el) => getComputedStyle(el, "::after").outlineStyle)).toBe("solid")
    await expectNoAxeViolations(page)
    await page.keyboard.press("Tab")
    await expect(page.getByRole("button", { name: "After" })).toBeFocused()
  })

  test("RTL: ArrowLeft increases, the thumb sits on the right half above 50", async ({ page }) => {
    await gotoStory(page, "components-slider--right-to-left", { dir: "rtl" })
    const thumb = page.getByRole("slider", { name: "Volume" })
    const control = page.locator('[data-part="control"]')
    await thumb.focus()
    await page.keyboard.press("ArrowLeft")
    await expect(thumb).toHaveAttribute("aria-valuenow", "51")
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")
    await expect(thumb).toHaveAttribute("aria-valuenow", "49")
    await page.keyboard.press("End")
    const box = (await control.boundingBox())!
    const t = (await thumb.boundingBox())!
    expect(Math.abs(t.x + t.width / 2 - box.x)).toBeLessThan(2)
    await expectNoAxeViolations(page)
  })

  test("pointer: press on the track jumps there, dragging the thumb follows the pointer", async ({
    page,
  }) => {
    await gotoStory(page, "components-slider--default")
    const thumb = page.getByRole("slider", { name: "Volume" })
    const box = (await page.locator('[data-part="control"]').boundingBox())!
    const y = box.y + box.height / 2
    await page.mouse.click(box.x + box.width * 0.25, y)
    await expect(thumb).toBeFocused()
    expect(Math.abs((await valueOf(thumb)) - 25)).toBeLessThanOrEqual(1)

    const t = (await thumb.boundingBox())!
    await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.5, y, { steps: 5 })
    await page.mouse.move(box.x + box.width * 0.8, y, { steps: 5 })
    await page.mouse.up()
    expect(Math.abs((await valueOf(thumb)) - 80)).toBeLessThanOrEqual(1)
    await page.mouse.move(box.x + box.width * 0.1, y, { steps: 3 })
    expect(Math.abs((await valueOf(thumb)) - 80)).toBeLessThanOrEqual(1)
  })

  test("range: thumbs stop at each other, the form submits both values", async ({ page }) => {
    await gotoStory(page, "components-slider--in-form")
    const low = page.getByRole("slider", { name: "Price Minimum" })
    const high = page.getByRole("slider", { name: "Price Maximum" })
    await low.focus()
    await page.keyboard.press("End")
    await expect(low).toHaveAttribute("aria-valuenow", "80")
    await page.keyboard.press("PageDown")
    await page.getByRole("button", { name: "Apply" }).click()
    await expect(page.getByRole("status")).toHaveText("price[]=70 price[]=80")
    await expect(high).toHaveAttribute("aria-valuemin", "70")
  })

  test("thumbs have a 24 px hit area", async ({ page }) => {
    await gotoStory(page, "components-slider--range")
    for (const thumb of await page.getByRole("slider").all()) {
      const box = (await thumb.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(24)
      expect(box.height).toBeGreaterThanOrEqual(24)
    }
  })

  test("axe: range, marks, vertical, disabled, invalid field, dark, cs", async ({ page }) => {
    for (const [id, globals] of [
      ["range", {}],
      ["marks", {}],
      ["vertical", {}],
      ["disabled", {}],
      ["in-field", {}],
      ["dark", { scheme: "dark" as const }],
      ["czech", { locale: "cs" as const }],
    ] as const) {
      await gotoStory(page, `components-slider--${id}`, globals)
      await expectNoAxeViolations(page)
    }
  })
})
