import { expect, test } from "@playwright/test"
import { expectNoAxeViolations, gotoStory } from "./helpers"

test.describe("Combobox: editable input with a listbox popup in a real browser", () => {
  test("keyboard: ↓ opens and moves the active option, skips disabled, Enter picks, focus stays in the input", async ({
    page,
  }) => {
    await gotoStory(page, "components-combobox--default")
    const input = page.getByRole("combobox", { name: "Language" })
    await input.focus()
    await expect(input).toHaveAttribute("aria-expanded", "false")

    await page.keyboard.press("ArrowDown")
    await expect(input).toHaveAttribute("aria-expanded", "true")
    const listbox = page.getByRole("listbox", { name: "Language" })
    await expect(listbox).toBeVisible()
    const active = () => input.getAttribute("aria-activedescendant")
    await expect.poll(active).toBe(await page.getByRole("option", { name: "Čeština" }).getAttribute("id"))

    const inputBox = await input.boundingBox()
    const listBox = await listbox.boundingBox()
    expect(listBox!.y).toBeGreaterThanOrEqual(inputBox!.y + inputBox!.height)

    for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown")
    await expect.poll(active).toBe(await page.getByRole("option", { name: "Deutsch" }).getAttribute("id"))
    await page.keyboard.press("ArrowDown")
    await expect.poll(active).toBe(await page.getByRole("option", { name: "Français" }).getAttribute("id"))
    await page.keyboard.press("ArrowUp")
    await expect.poll(active).toBe(await page.getByRole("option", { name: "Deutsch" }).getAttribute("id"))
    await page.keyboard.press("ArrowDown")
    await expect.poll(active).toBe(await page.getByRole("option", { name: "Français" }).getAttribute("id"))
    await expect(input).toBeFocused()

    await page.keyboard.press("Enter")
    await expect(listbox).toBeHidden()
    await expect(input).toHaveValue("Français")
    await expect(input).toBeFocused()
  })

  test("typing filters ignoring accents, shows the empty state, Escape closes", async ({ page }) => {
    await gotoStory(page, "components-combobox--default")
    const input = page.getByRole("combobox", { name: "Language" })
    await input.pressSequentially("cest")
    await expect(page.getByRole("option")).toHaveText(["Čeština"])

    await input.pressSequentially("xyz")
    await expect(page.getByRole("option")).toHaveCount(0)
    await expect(page.getByText("No results")).toBeVisible()

    await page.keyboard.press("Escape")
    await expect(page.getByText("No results")).toBeHidden()
    await expect(input).toHaveAttribute("aria-expanded", "false")
    await expect(input).toBeFocused()
  })

  test("clicking an option picks it, the outside click closes, the toggle reopens the full list", async ({
    page,
  }) => {
    await gotoStory(page, "components-combobox--default")
    const input = page.getByRole("combobox", { name: "Language" })
    await input.pressSequentially("pol")
    await page.getByRole("option", { name: "Polski" }).click()
    await expect(input).toHaveValue("Polski")
    await expect(page.getByRole("listbox")).toBeHidden()

    await page.getByRole("button", { name: "Show suggestions" }).click()
    await expect(page.getByRole("option")).toHaveCount(8)
    await expect(page.getByRole("option", { name: "Polski" })).toHaveAttribute("aria-selected", "true")
    await page.mouse.click(5, 5)
    await expect(page.getByRole("listbox")).toBeHidden()
  })

  test("multiple: picks add up and the value text updates", async ({ page }) => {
    await gotoStory(page, "components-combobox--multiple")
    const input = page.getByRole("combobox", { name: "Language" })
    await input.focus()
    await page.keyboard.press("ArrowDown")
    await expect(page.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true")
    await page.getByRole("option", { name: "Polski" }).click()
    await expect(page.getByRole("listbox")).toBeVisible()
    await expect(page.locator("output")).toHaveText("cs, en, pl")
    await page.getByRole("button", { name: "Clear value" }).click()
    await expect(page.locator("output")).toHaveText("")
  })

  test("axe: closed, open, grouped, empty, invalid, dark", async ({ page }) => {
    for (const [id, globals] of [
      ["default", {}],
      ["open", {}],
      ["grouped", {}],
      ["empty", {}],
      ["invalid", {}],
      ["open-dark", { scheme: "dark" as const }],
    ] as const) {
      await gotoStory(page, `components-combobox--${id}`, globals)
      await expectNoAxeViolations(page)
    }
  })
})
