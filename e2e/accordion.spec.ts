import { expect, test, type Page } from "@playwright/test"
import { expectNoAxeViolations, focused, gotoStory } from "./helpers"

const trigger = (page: Page, name: string) => page.getByRole("button", { name })

test.describe("Accordion keyboard in a real browser", () => {
  test("Tab through triggers, Enter/Space toggle, arrows and Home/End move, Tab into open content", async ({
    page,
  }) => {
    await gotoStory(page, "components-accordion--default")
    await page.getByRole("button", { name: "Before" }).focus()

    await page.keyboard.press("Tab")
    await expect(trigger(page, "Shipping")).toBeFocused()
    await expect(focused(page)).toHaveCSS("outline-style", "solid")
    await page.keyboard.press("ArrowDown")
    await expect(trigger(page, "Returns")).toBeFocused()
    await page.keyboard.press("End")
    await expect(trigger(page, "Payment")).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await expect(trigger(page, "Shipping")).toBeFocused()
    await page.keyboard.press("ArrowUp")
    await expect(trigger(page, "Payment")).toBeFocused()
    await page.keyboard.press("Home")
    await expect(trigger(page, "Shipping")).toBeFocused()

    await page.keyboard.press("Tab")
    await expect(trigger(page, "Returns")).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(trigger(page, "Returns")).toHaveAttribute("aria-expanded", "true")
    await expect(page.getByRole("region", { name: "Returns" })).toBeVisible()
    await page.keyboard.press("Tab")
    await expect(trigger(page, "Start a return")).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(trigger(page, "Payment")).toBeFocused()
    await page.keyboard.press("Space")
    await expect(trigger(page, "Payment")).toHaveAttribute("aria-expanded", "true")
    await expect(trigger(page, "Returns")).toHaveAttribute("aria-expanded", "false")
    await expect(page.getByRole("region", { name: "Returns" })).toBeHidden()
    await expectNoAxeViolations(page)
  })

  test("RTL: same vertical keys, dir reaches the triggers", async ({ page }) => {
    await gotoStory(page, "components-accordion--right-to-left", { dir: "rtl" })
    await expect(trigger(page, "Shipping")).toHaveAttribute("dir", "rtl")
    await page.getByRole("button", { name: "Before" }).focus()
    await page.keyboard.press("Tab")
    await page.keyboard.press("ArrowDown")
    await expect(trigger(page, "Returns")).toBeFocused()
    await expectNoAxeViolations(page)
  })

  test("the open region grows from zero height", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await gotoStory(page, "components-accordion--default")
    await trigger(page, "Shipping").click()
    const region = page.getByRole("region", { name: "Shipping" })
    await expect(region).toHaveCSS("animation-name", "parley-accordion-open")
    await page.emulateMedia({ reducedMotion: "reduce" })
    await trigger(page, "Returns").click()
    await expect(page.getByRole("region", { name: "Returns" })).toHaveCSS("animation-name", "none")
  })

  test("axe: open, multiple, disabled, disabled item and dark stories", async ({ page }) => {
    for (const [id, globals] of [
      ["components-accordion--open", {}],
      ["components-accordion--multiple", {}],
      ["components-accordion--disabled", {}],
      ["components-accordion--disabled-item", {}],
      ["components-accordion--dark", { scheme: "dark" }],
    ] as const) {
      await gotoStory(page, id, globals)
      await expectNoAxeViolations(page)
    }
  })
})
