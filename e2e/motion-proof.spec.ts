import { expect, test } from "@playwright/test"
import { expectNoAxeViolations, focused, gotoStory } from "./helpers"

test.describe("foundation: Zag dialog + presence in a real browser", () => {
  test.beforeEach(async ({ page }) => {
    await gotoStory(page, "foundation-motion-proof--default")
  })

  test("focus moves in, Tab stays inside, Esc closes after the exit animation and focus returns", async ({
    page,
  }) => {
    const trigger = page.getByRole("button", { name: "Open dialog" })
    await trigger.focus()
    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: "Motion proof" })
    await expect(dialog).toBeVisible()
    await expect(focused(page)).toHaveAccessibleName("Close")
    await expectNoAxeViolations(page)

    await page.keyboard.press("Tab")
    await expect(focused(page)).toHaveAccessibleName("Close")
    await expect(page.locator("#storybook-root")).toHaveAttribute("inert")

    const exit = dialog.evaluate(
      (el) =>
        new Promise<string>((resolve) => {
          setTimeout(() => resolve("no exit animation"), 10_000)
          const onEnd = (event: AnimationEvent) => {
            if (event.target === el && event.animationName === "parley-proof-out")
              resolve(`${event.animationName} ${el.isConnected}`)
          }
          window.addEventListener("animationend", onEnd, { capture: true })
        }),
    )
    await page.keyboard.press("Escape")
    expect(await exit).toBe("parley-proof-out true")
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect(page.locator("#storybook-root")).not.toHaveAttribute("inert")
  })

  test("a click outside closes it", async ({ page }) => {
    await page.getByRole("button", { name: "Open dialog" }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.mouse.click(5, 5)
    await expect(page.getByRole("dialog")).toHaveCount(0)
  })
})
