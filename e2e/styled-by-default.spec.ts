import { expect, test, type Page } from "@playwright/test"
import { gotoStory } from "./helpers"

const vite = "http://localhost:6008"
const next = "http://localhost:6009"

async function buttonStyle(page: Page) {
  const button = page.getByRole("button", { name: "Save" })
  await expect(button).toBeVisible()
  return button.evaluate((el) => {
    const probe = document.createElement("i")
    probe.style.color = "var(--parley-color-primary)"
    document.body.append(probe)
    const token = getComputedStyle(probe).color
    probe.remove()
    const style = getComputedStyle(el)
    return { token, bg: style.backgroundColor, border: style.borderBlockStartWidth }
  })
}

const utilityRadius = (page: Page) =>
  page.getByRole("button", { name: "Utility" }).evaluate((el) => getComputedStyle(el).borderStartStartRadius)

const injected = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLStyleElement>("style[data-precedence]")].map((s) => s.dataset.href),
  )

test.describe("Vite app", () => {
  test("Button is styled with no CSS import", async ({ page }) => {
    await page.goto(`${vite}/plain.html`)
    const { token, bg } = await buttonStyle(page)
    expect(bg).toBe(token)
    expect(await page.locator('link[rel="stylesheet"]').count()).toBe(0)
  })

  test("Tailwind v4 with the recipe's layerOrder: preflight does not reset Button, utilities win", async ({
    page,
  }) => {
    await page.goto(`${vite}/tailwind.html`)
    const { token, bg, border } = await buttonStyle(page)
    expect(bg).toBe(token)
    expect(border).toBe("1px")
    expect(await utilityRadius(page)).toBe("0px")
  })

  test("Tailwind v4 without layerOrder: preflight wins, which is why the prop exists", async ({ page }) => {
    await page.goto(`${vite}/tailwind-no-order.html`)
    const { bg, border } = await buttonStyle(page)
    expect(bg).toBe("rgba(0, 0, 0, 0)")
    expect(border).toBe("0px")
  })

  test("component outside the provider before it: its default order wins and preflight resets Button", async ({
    page,
  }) => {
    await page.goto(`${vite}/outside.html`)
    const { bg, border } = await buttonStyle(page)
    expect(await injected(page)).toEqual([
      "parley-base",
      "parley-badge",
      "parley-button",
      "parley-layer-order",
    ])
    expect(bg).toBe("rgba(0, 0, 0, 0)")
    expect(border).toBe("0px")
  })

  test("injectStyles={false} renders no style elements; parley-ui/styles.css still styles", async ({
    page,
  }) => {
    await page.goto(`${vite}/off.html`)
    const { token, bg } = await buttonStyle(page)
    expect(await injected(page)).toEqual([])
    expect(bg).toBe(token)
  })
})

test.describe("server rendering", () => {
  test("plain Node renderToString emits the Button CSS", async ({ request }) => {
    const html = await (await request.get(`${vite}/string`)).text()
    expect(html).toMatch(/<style[^>]*data-href="[^"]*\bparley-button\b/)
  })

  test("streamed HTML hydrates without errors; the layer order comes first in <head>", async ({ page }) => {
    const errors: string[] = []
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
    page.on("pageerror", (e) => errors.push(e.message))
    await page.goto(`${vite}/ssr`)
    await expect(page.getByText("K", { exact: true })).toBeVisible()
    const { token, bg } = await buttonStyle(page)
    expect(bg).toBe(token)
    const head = await page.evaluate(() =>
      [...document.head.querySelectorAll<HTMLStyleElement>("style[data-precedence]")].map(
        (s) => s.dataset.href,
      ),
    )
    expect(head).toEqual(["parley-layer-order", "parley-base parley-button", "parley-kbd"])
    expect(errors).toEqual([])
  })

  test("strict CSP: style-src 'nonce-x' (style-src-attr 'unsafe-inline') with nonce: { style } has no violation", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { violations: string[] }
      w.violations = []
      document.addEventListener("securitypolicyviolation", (e) =>
        w.violations.push(`${e.effectiveDirective} ${e.sample}`),
      )
    })
    await page.goto(`${vite}/csp`)
    await expect(page.getByText("K", { exact: true })).toBeVisible()
    const { token, bg } = await buttonStyle(page)
    expect(bg).toBe(token)
    expect(await page.evaluate(() => (window as unknown as { violations: string[] }).violations)).toEqual([])
    expect(await injected(page)).toEqual(["parley-layer-order", "parley-base parley-button", "parley-kbd"])
  })
})

test.describe("Next.js App Router", () => {
  test("Button is styled with no CSS import", async ({ page }) => {
    await page.goto(`${next}/`)
    const { token, bg } = await buttonStyle(page)
    expect(bg).toBe(token)
  })

  test("Tailwind v4 with the recipe's layerOrder: preflight does not reset Button, utilities win", async ({
    page,
  }) => {
    await page.goto(`${next}/tailwind`)
    const { token, bg, border } = await buttonStyle(page)
    expect(bg).toBe(token)
    expect(border).toBe("1px")
    expect(await utilityRadius(page)).toBe("0px")
  })
})

test("Storybook: injectStyles={false} with the stylesheet file renders no component styles and stays styled", async ({
  page,
}) => {
  await gotoStory(page, "foundation-style-delivery--inject-styles-off")
  const { token, bg } = await buttonStyle(page)
  expect(bg).toBe(token)
  expect(await page.locator('style[data-precedence="parley"]').count()).toBe(0)
})
