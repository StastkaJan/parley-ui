import { expect, test, type Page } from "@playwright/test"
import { expectNoAxeViolations, gotoStory } from "./helpers"

const formValues = (page: Page) =>
  page.locator("form").evaluate((form: HTMLFormElement) => new FormData(form).getAll("country"))

test.describe("Select: custom listbox with a hidden native select in a real browser", () => {
  test("keyboard: Enter opens with focus in the list, arrows skip disabled, Enter picks and returns focus", async ({
    page,
  }) => {
    await gotoStory(page, "components-select--default")
    const trigger = page.getByRole("combobox", { name: "Country" })
    await expect(trigger).toHaveText("Select an option")
    await trigger.focus()
    await page.keyboard.press("Enter")
    const listbox = page.getByRole("listbox", { name: "Country" })
    await expect(listbox).toBeFocused()
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
    const active = () => listbox.getAttribute("aria-activedescendant")
    const idOf = (name: string) => page.getByRole("option", { name }).getAttribute("id")
    await expect.poll(active).toBe(await idOf("Czechia"))

    const triggerBox = await trigger.boundingBox()
    const listBox = await listbox.boundingBox()
    expect(listBox!.y).toBeGreaterThanOrEqual(triggerBox!.y + triggerBox!.height)

    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    await expect.poll(active).toBe(await idOf("Poland"))
    await page.keyboard.press("ArrowDown")
    await expect.poll(active).toBe(await idOf("Portugal"))
    await page.keyboard.press("ArrowUp")
    await expect.poll(active).toBe(await idOf("Poland"))
    await page.keyboard.press("ArrowDown")
    await expect.poll(active).toBe(await idOf("Portugal"))

    await page.keyboard.press("Enter")
    await expect(listbox).toBeHidden()
    await expect(trigger).toHaveText("Portugal")
    await expect(trigger).toBeFocused()
    expect(await formValues(page)).toEqual(["pt"])
  })

  test("typeahead in the list and on the closed trigger; Escape closes without picking; Tab stays in the open list", async ({
    page,
  }) => {
    await gotoStory(page, "components-select--default")
    const trigger = page.getByRole("combobox", { name: "Country" })
    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    const listbox = page.getByRole("listbox", { name: "Country" })
    await expect(listbox).toBeFocused()
    await page.keyboard.type("sp")
    await expect
      .poll(() => listbox.getAttribute("aria-activedescendant"))
      .toBe(await page.getByRole("option", { name: "Spain" }).getAttribute("id"))
    await page.keyboard.press("Tab")
    await expect(listbox).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(listbox).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveText("Select an option")

    await page.waitForTimeout(1100)
    await page.keyboard.type("i")
    await expect(trigger).toHaveText("Italy")
    await expect(page.getByRole("listbox")).toBeHidden()
    expect(await formValues(page)).toEqual(["it"])
  })

  test("click picks; the outside click closes; multiple keeps the list open and submits every value", async ({
    page,
  }) => {
    await gotoStory(page, "components-select--default")
    const trigger = page.getByRole("combobox", { name: "Country" })
    await trigger.click()
    await page.getByRole("option", { name: "Slovakia" }).click()
    await expect(trigger).toHaveText("Slovakia")
    await trigger.click()
    await expect(page.getByRole("option", { name: "Slovakia" })).toHaveAttribute("aria-selected", "true")
    await page.mouse.click(5, 5)
    await expect(page.getByRole("listbox")).toBeHidden()

    await gotoStory(page, "components-select--multiple")
    await page.getByRole("combobox", { name: "Country" }).click()
    await expect(page.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true")
    await page.getByRole("option", { name: "Spain" }).click()
    await expect(page.getByRole("listbox")).toBeVisible()
    await expect(page.locator("output")).toHaveText("cz, es")
    expect(await formValues(page)).toEqual(["cz", "es"])
  })

  test("axe: closed, open, grouped, invalid, dark", async ({ page }) => {
    for (const [id, globals] of [
      ["default", {}],
      ["open", {}],
      ["grouped", {}],
      ["invalid", {}],
      ["open-dark", { scheme: "dark" as const }],
    ] as const) {
      await gotoStory(page, `components-select--${id}`, globals)
      await expectNoAxeViolations(page)
    }
  })
})
