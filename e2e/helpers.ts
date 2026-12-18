import AxeBuilder from "@axe-core/playwright"
import { expect, type Page } from "@playwright/test"

export interface StoryGlobals {
  scheme?: "light" | "dark"
  dir?: "ltr" | "rtl"
  locale?: "en" | "cs"
}

/** Opens one story in the bare iframe and waits until it has rendered. */
export async function gotoStory(page: Page, id: string, globals: StoryGlobals = {}): Promise<void> {
  const g = Object.entries(globals)
    .map(([k, v]) => `${k}:${v}`)
    .join(";")
  await page.goto(`/iframe.html?id=${id}&viewMode=story${g ? `&globals=${g}` : ""}`)
  await expect(page.locator("#storybook-root > *").first()).toBeVisible()
}

/** WCAG-tagged axe run; page-level rules (landmarks, h1) are out of scope on a bare story. Retries while Storybook's a11y addon is still running its own axe. */
export async function expectNoAxeViolations(page: Page): Promise<void> {
  const builder = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
  let result: Awaited<ReturnType<typeof builder.analyze>> | undefined
  for (let attempt = 0; !result; attempt++) {
    try {
      result = await builder.analyze()
    } catch (error) {
      if (attempt > 10 || !String(error).includes("Axe is already running")) throw error
      await page.waitForTimeout(200)
    }
  }
  const { violations } = result
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([])
}

/** The element that has focus, described by role and accessible name. */
export function focused(page: Page) {
  return page.locator(":focus")
}
