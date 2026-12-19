import { expect, test, type Locator, type Page } from "@playwright/test"
import { expectNoAxeViolations, gotoStory } from "./helpers"

async function swipe(page: Page, from: Locator, dx: number, dy: number): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)))
  const box = (await from.boundingBox())!
  const { width, height } = page.viewportSize()!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  // Firefox drops pointer events outside the viewport, so stop at its edge.
  await page.mouse.move(Math.min(Math.max(x + dx, 1), width - 1), Math.min(Math.max(y + dy, 1), height - 1), {
    steps: 12,
  })
  await page.mouse.up()
}

const cases: Array<[string, string, number]> = [
  ["end side, left to right", "components-drawer--open", 1],
  ["end side, right to left", "components-drawer--open-right-to-left", -1],
]

test.describe("Drawer", () => {
  test("keyboard: focus moves in, Tab and Shift+Tab stay inside, Escape closes and returns focus; axe open", async ({
    page,
  }) => {
    await gotoStory(page, "components-drawer--default")
    const trigger = page.getByRole("button", { name: "Filters" })
    await trigger.focus()
    await page.keyboard.press("Enter")
    const drawer = page.getByRole("dialog", { name: "Filters" })
    await expect(drawer).toBeVisible()
    await expect(drawer.locator(":focus")).toHaveCount(1)
    await expect(page.locator("#storybook-root")).toHaveAttribute("inert")
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab")
      await expect(drawer.locator(":focus")).toHaveCount(1)
    }
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Shift+Tab")
      await expect(drawer.locator(":focus")).toHaveCount(1)
    }
    await expectNoAxeViolations(page)
    await page.keyboard.press("Escape")
    await expect(drawer).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  for (const [name, story, sx] of cases) {
    test(`swipe: ${name} closes towards its edge, not away from it`, async ({ page }) => {
      await gotoStory(page, story)
      const drawer = page.getByRole("dialog", { name: "Filters" })
      await expect(drawer).toHaveAttribute("data-state", "open")
      const from = drawer.getByText("Narrow down the list.")
      await swipe(page, from, -sx * 200, 0)
      await page.waitForTimeout(400)
      await expect(drawer).toHaveAttribute("data-state", "open")
      await swipe(page, from, sx * 300, 0)
      await expect(drawer).toHaveCount(0)
    })
  }

  test("swipe: the bottom drawer closes by dragging its grabber down", async ({ page }) => {
    await gotoStory(page, "components-drawer--bottom")
    const drawer = page.getByRole("dialog", { name: "Filters" })
    await expect(drawer).toHaveAttribute("data-state", "open")
    const grabber = drawer.locator('[data-part="grabber"]')
    await swipe(page, grabber, 0, -150)
    await page.waitForTimeout(400)
    await expect(drawer).toHaveAttribute("data-state", "open")
    await swipe(page, grabber, 0, 300)
    await expect(drawer).toHaveCount(0)
  })
})
