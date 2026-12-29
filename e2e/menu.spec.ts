import { expect, test, type Page } from "@playwright/test"
import { expectNoAxeViolations, focused, gotoStory } from "./helpers"

const highlighted = (page: Page) => page.getByRole("menu").first().getAttribute("aria-activedescendant")
const idOf = (page: Page, name: string) =>
  page.getByRole("menuitem", { name, exact: true }).getAttribute("id")

test.describe("Menu", () => {
  test("keyboard, typeahead, Escape returns focus, positioned below the trigger, axe open", async ({
    page,
  }) => {
    await gotoStory(page, "components-menu--default")
    const trigger = page.getByRole("button", { name: "Actions" })
    await trigger.focus()
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await page.keyboard.press("Enter")
    const menu = page.getByRole("menu", { name: "Actions" })
    await expect(menu).toBeFocused()
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
    await expect.poll(() => highlighted(page)).toBe(await idOf(page, "Edit"))
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => highlighted(page)).toBe(await idOf(page, "Duplicate"))
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => highlighted(page)).toBe(await idOf(page, "Delete"))
    await page.keyboard.press("Home")
    await expect.poll(() => highlighted(page)).toBe(await idOf(page, "Edit"))
    await page.keyboard.press("End")
    await expect.poll(() => highlighted(page)).toBe(await idOf(page, "Delete"))
    await page.keyboard.type("du")
    await expect.poll(() => highlighted(page)).toBe(await idOf(page, "Duplicate"))

    const t = await trigger.boundingBox()
    const m = await menu.boundingBox()
    expect(m!.y).toBeGreaterThanOrEqual(t!.y + t!.height)
    await expectNoAxeViolations(page)

    await page.keyboard.press("Escape")
    await expect(menu).toHaveCount(0)
    await expect(trigger).toBeFocused()

    await page.keyboard.press("ArrowUp")
    await expect.poll(() => highlighted(page)).toBe(await idOf(page, "Delete"))
    await page.keyboard.press("Tab")
    await expect(menu).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test("the WithSubmenu story opens on the submenu", async ({ page }) => {
    await gotoStory(page, "components-menu--with-submenu")
    await expect(page.getByRole("menu", { name: "File" })).toBeVisible()
    await expect(page.getByRole("menu", { name: "Share" })).toBeVisible()
    await expectNoAxeViolations(page)
  })

  test("the CheckboxAndRadio story opens with checked options", async ({ page }) => {
    await gotoStory(page, "components-menu--checkbox-and-radio")
    await expect(page.getByRole("menuitemcheckbox", { name: "Show grid" })).toHaveAttribute(
      "aria-checked",
      "true",
    )
    await expect(page.getByRole("menuitemradio", { name: "Name" })).toHaveAttribute("aria-checked", "true")
    await expectNoAxeViolations(page)
  })

  test("Enter selects and closes; outside click closes", async ({ page }) => {
    await gotoStory(page, "components-menu--default")
    const trigger = page.getByRole("button", { name: "Actions" })
    await trigger.click()
    const menu = page.getByRole("menu", { name: "Actions" })
    await expect(menu).toBeVisible()
    await page.mouse.click(5, 5)
    await expect(menu).toHaveCount(0)
    await trigger.focus()
    await page.keyboard.press("Space")
    await expect(menu).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(menu).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test("submenu opens to the inline end with ArrowRight and by hover, closes with ArrowLeft", async ({
    page,
  }) => {
    await page.goto("/iframe.html?id=components-menu--with-submenu&viewMode=story&args=defaultOpen:!false")
    await expect(page.locator("#storybook-root > *").first()).toBeVisible()
    const trigger = page.getByRole("button", { name: "File" })
    await trigger.focus()
    await page.keyboard.press("Enter")
    const menu = page.getByRole("menu", { name: "File" })
    await expect(menu).toBeFocused()
    await page.keyboard.press("s")
    const share = page.getByRole("menuitem", { name: "Share" })
    await expect.poll(() => highlighted(page)).toBe(await share.getAttribute("id"))
    await page.keyboard.press("ArrowRight")
    const sub = page.getByRole("menu", { name: "Share" })
    await expect(sub).toBeFocused()
    await expect(share).toHaveAttribute("aria-expanded", "true")
    const p = await menu.boundingBox()
    const s = await sub.boundingBox()
    expect(s!.x).toBeGreaterThan(p!.x + p!.width / 2)
    await expectNoAxeViolations(page)
    await page.keyboard.press("ArrowLeft")
    await expect(sub).toHaveCount(0)
    await expect(menu).toBeFocused()

    await share.hover()
    await expect(sub).toBeVisible()
    await sub.getByRole("menuitem", { name: "Email" }).click()
    await expect(menu).toHaveCount(0)
  })

  test("inside a Dialog, Escape closes the menu first, then the dialog", async ({ page }) => {
    await gotoStory(page, "components-menu--in-dialog")
    await page.getByRole("button", { name: "Open settings" }).click()
    const dialog = page.getByRole("dialog", { name: "Settings" })
    await expect(dialog).toBeVisible()
    const trigger = page.getByRole("button", { name: "Actions" })
    await trigger.click()
    const menu = page.getByRole("menu", { name: "Actions" })
    await expect(menu).toBeFocused()
    await expectNoAxeViolations(page)
    await page.keyboard.press("Escape")
    await expect(menu).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await expect(trigger).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
  })
})

test.describe("Menu.ContextTrigger", () => {
  test("right-click opens at the pointer; Escape returns focus; axe open", async ({ page }) => {
    await gotoStory(page, "components-menu--context-menu")
    const area = page.getByRole("group")
    const box = (await area.boundingBox())!
    await area.focus()
    await page.mouse.click(box.x + 40, box.y + 30, { button: "right" })
    const menu = page.getByRole("menu")
    await expect(menu).toBeFocused()
    const m = (await menu.boundingBox())!
    expect(Math.abs(m.x - (box.x + 40))).toBeLessThanOrEqual(10)
    expect(m.y - (box.y + 30)).toBeGreaterThanOrEqual(0)
    expect(m.y - (box.y + 30)).toBeLessThanOrEqual(12)
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => highlighted(page)).toBe(await idOf(page, "Cut"))
    await expectNoAxeViolations(page)
    await page.keyboard.press("Escape")
    await expect(menu).toHaveCount(0)
    await expect(area).toBeFocused()
  })

  test("Shift+F10 on the focused area opens it", async ({ page, browserName }) => {
    test.skip(
      browserName !== "chromium",
      "Playwright does not fire contextmenu from the keyboard in Firefox or WebKit",
    )
    await gotoStory(page, "components-menu--context-menu")
    const area = page.getByRole("group")
    await area.focus()
    await page.keyboard.press("Shift+F10")
    await expect(page.getByRole("menu")).toBeFocused()
    await expect(focused(page)).toHaveAttribute("role", "menu")
    await page.keyboard.press("Escape")
    await expect(area).toBeFocused()
  })
})
