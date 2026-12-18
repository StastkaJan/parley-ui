import { expect, test } from "@playwright/test"
import { expectNoAxeViolations, gotoStory } from "./helpers"

test.describe("Tooltip", () => {
  test("hover shows it after the delay above the trigger; the pointer can move onto it (WCAG 1.4.13)", async ({
    page,
  }) => {
    await gotoStory(page, "components-tooltip--default")
    const trigger = page.getByRole("button", { name: "Bold" })
    const tip = page.getByRole("tooltip")
    const start = Date.now()
    await trigger.hover()
    await expect(tip).toBeVisible()
    expect(Date.now() - start).toBeGreaterThanOrEqual(450)
    await expect(trigger).toHaveAccessibleDescription("Bold (Ctrl+B)")
    const t = (await trigger.boundingBox())!
    const b = (await tip.boundingBox())!
    expect(b.y + b.height).toBeLessThanOrEqual(t.y)

    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 })
    await page.waitForTimeout(400)
    await expect(tip).toBeVisible()
    await page.mouse.move(5, 5)
    await expect(tip).toHaveCount(0)
  })

  test("keyboard focus shows it at once; Escape hides it and focus stays; axe on the open state", async ({
    page,
  }) => {
    await gotoStory(page, "components-tooltip--default")
    const trigger = page.getByRole("button", { name: "Bold" })
    const tip = page.getByRole("tooltip", { name: "Bold (Ctrl+B)" })
    await page.keyboard.press("Tab")
    await expect(trigger).toBeFocused()
    await expect(tip).toBeVisible({ timeout: 400 })
    await expectNoAxeViolations(page)
    await page.keyboard.press("Escape")
    await expect(tip).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect(trigger).not.toHaveAttribute("aria-describedby")
  })
})

test.describe("HoverCard", () => {
  test("opens on hover below the link and stays open while the pointer is on it", async ({ page }) => {
    await gotoStory(page, "components-hovercard--default")
    const link = page.getByRole("link", { name: "Ada Lovelace" })
    const card = page.locator('[data-scope="hover-card"][data-part="content"]')
    await link.hover()
    await expect(card).toBeVisible()
    const l = (await link.boundingBox())!
    const c = (await card.boundingBox())!
    expect(c.y).toBeGreaterThanOrEqual(l.y + l.height)
    await expectNoAxeViolations(page)

    await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2, { steps: 4 })
    await page.waitForTimeout(600)
    await expect(card).toBeVisible()
    await page.mouse.move(5, 5)
    await expect(card).toHaveCount(0)
  })

  test("opens on focus; Escape closes it and focus stays on the link", async ({ page }) => {
    await gotoStory(page, "components-hovercard--default")
    const link = page.getByRole("link", { name: "Ada Lovelace" })
    const card = page.locator('[data-scope="hover-card"][data-part="content"]')
    await link.focus()
    await expect(card).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(card).toHaveCount(0)
    await expect(link).toBeFocused()
  })
})
