import { render, screen } from "@testing-library/react"
import { act } from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { describe, expect, test, vi } from "vitest"
import { Badge } from "../badge"
import { Button } from "../button"
import { Kbd } from "../kbd"
import { ParleyProvider } from "."

const injected = () =>
  [...document.querySelectorAll<HTMLStyleElement>("style[data-precedence]")].map((s) => s.dataset.href)

const tokenColor = (token: string) => {
  const probe = document.createElement("i")
  probe.style.color = `var(${token})`
  document.body.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

describe("injected styles (tests run in order: the document keeps what React inserts)", () => {
  test("injectStyles={false} renders no style elements", () => {
    render(
      <ParleyProvider injectStyles={false}>
        <Button>Save</Button>
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy()
    expect(injected()).toEqual([])
  })

  test("a component renders its CSS and the shared base into <head>, after the layer order", () => {
    render(
      <ParleyProvider layerOrder="theme, base, parley, components, utilities">
        <Button>Save</Button>
      </ParleyProvider>,
    )
    const styles = [...document.head.querySelectorAll<HTMLStyleElement>("style[data-precedence]")]
    expect(styles.map((s) => s.dataset.href)).toEqual(["parley-layer-order", "parley-base", "parley-button"])
    expect(styles[0]!.textContent).toBe("@layer theme, base, parley, components, utilities;")
    expect(styles[1]!.textContent).toContain("--parley-color-primary")
    const button = screen.getByRole("button", { name: "Save" })
    expect(getComputedStyle(button).backgroundColor).toBe(tokenColor("--parley-color-primary"))
  })

  test("the provider's nonce reaches every style it creates", () => {
    render(
      <ParleyProvider nonce="abc">
        <Kbd>K</Kbd>
      </ParleyProvider>,
    )
    expect(document.querySelector<HTMLStyleElement>('style[data-href="parley-kbd"]')!.nonce).toBe("abc")
  })

  test("server HTML hydrates without errors and keeps one copy of each style", async () => {
    const app = (
      <ParleyProvider>
        <Badge>New</Badge>
      </ParleyProvider>
    )
    const container = document.createElement("div")
    container.innerHTML = renderToString(app)
    document.body.append(container)
    expect(container.querySelector('style[data-href~="parley-badge"]')).toBeTruthy()
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    const onRecoverableError = vi.fn()
    const root = await act(async () => hydrateRoot(container, app, { onRecoverableError }))
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(consoleError).not.toHaveBeenCalled()
    expect(document.querySelectorAll('style[data-href~="parley-badge"]')).toHaveLength(1)
    expect(getComputedStyle(container.querySelector(".parley-badge")!).borderRadius).not.toBe("0px")
    act(() => root.unmount())
    container.remove()
    consoleError.mockRestore()
  })
})
