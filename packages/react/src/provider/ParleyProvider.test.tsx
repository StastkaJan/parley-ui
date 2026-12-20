import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test } from "vitest"
import { ParleyProvider, useLocale, useMessages } from "."
import type { Messages } from "@parley-ui/core/messages"
import tokens from "../../../styles/src/tokens.css?raw"

function Close({ messages }: { messages?: Partial<Messages["common"]> }) {
  const m = useMessages("common", messages)
  return <button type="button">{m.close}</button>
}

function Loading() {
  const m = useMessages("common")
  return <p>{m.loading}</p>
}

function Locale() {
  const { locale, dir } = useLocale()
  return <output>{`${locale} ${dir ?? "-"}`}</output>
}

describe("ParleyProvider", () => {
  test("English without a provider", () => {
    render(<Close />)
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy()
  })

  test("provider overrides English, the prop overrides the provider", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ common: { close: "Zavřít" } }}>
        <Close />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Zavřít" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ common: { close: "Zavřít" } }}>
        <Close messages={{ close: "Pryč" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Pryč" })).toBeTruthy()
  })

  test("nested providers merge, inner wins", () => {
    render(
      <ParleyProvider messages={{ common: { close: "Outer", loading: "Outer loading" } }} locale="cs-CZ">
        <ParleyProvider messages={{ common: { close: "Inner" } }} dir="rtl">
          <Close />
          <Loading />
          <Locale />
        </ParleyProvider>
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Inner" })).toBeTruthy()
    expect(screen.getByText("Outer loading")).toBeTruthy()
    expect(screen.getByRole("status").textContent).toBe("cs-CZ rtl")
  })

  test("theme and dir go on a display: contents wrapper", () => {
    const { container } = render(
      <ParleyProvider theme="acme" dir="rtl">
        <Close />
      </ParleyProvider>,
    )
    const wrapper = container.firstElementChild as HTMLElement
    expect(wrapper.dataset.parleyTheme).toBe("acme")
    expect(wrapper.getAttribute("dir")).toBe("rtl")
    expect(getComputedStyle(wrapper).display).toBe("contents")
  })

  test("without theme or dir the wrapper carries neither attribute", () => {
    const { container } = render(
      <ParleyProvider locale="cs">
        <Close />
      </ParleyProvider>,
    )
    const wrapper = container.firstElementChild as HTMLElement
    expect(wrapper.hasAttribute("data-parley-theme")).toBe(false)
    expect(wrapper.hasAttribute("dir")).toBe(false)
  })

  test("a theme scope inherits page token overrides and the forced colour scheme", ({ onTestFinished }) => {
    document.documentElement.dataset.parleyColorScheme = "dark"
    onTestFinished(() => {
      delete document.documentElement.dataset.parleyColorScheme
    })
    const { container } = render(
      <>
        <style>{`${tokens} :root { --parley-radius-md: 0px; }`}</style>
        <ParleyProvider theme="acme">
          <Close />
        </ParleyProvider>
      </>,
    )
    const inside = getComputedStyle(container.querySelector("button") as HTMLElement)
    expect(inside.colorScheme).toBe("dark")
    expect(inside.getPropertyValue("--parley-radius-md").trim()).toBe("0px")
  })

  test("toggling the theme or dir keeps the children's state", async () => {
    function Count() {
      const [count, setCount] = useState(0)
      return (
        <button type="button" onClick={() => setCount(count + 1)}>
          {`count ${count}`}
        </button>
      )
    }
    function App() {
      const [dark, setDark] = useState(false)
      const [rtl, setRtl] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setDark(!dark)}>
            theme
          </button>
          <button type="button" onClick={() => setRtl(!rtl)}>
            dir
          </button>
          <ParleyProvider {...(dark ? { theme: "dark" } : {})} {...(rtl ? { dir: "rtl" as const } : {})}>
            <Count />
          </ParleyProvider>
        </>
      )
    }
    render(<App />)
    await userEvent.click(screen.getByRole("button", { name: "count 0" }))
    await userEvent.click(screen.getByRole("button", { name: "theme" }))
    expect(screen.getByRole("button", { name: "count 1" })).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "count 1" }))
    await userEvent.click(screen.getByRole("button", { name: "dir" }))
    expect(screen.getByRole("button", { name: "count 2" })).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "theme" }))
    expect(screen.getByRole("button", { name: "count 2" })).toBeTruthy()
  })

  test("an inner provider's undefined message keeps the outer one", () => {
    render(
      <ParleyProvider messages={{ common: { close: "Zavřít" } }}>
        <ParleyProvider messages={{ common: { close: undefined as unknown as string } }}>
          <Close />
        </ParleyProvider>
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Zavřít" })).toBeTruthy()
  })

  test("a message passed as undefined keeps the fallback", () => {
    render(
      <ParleyProvider messages={{ common: { close: undefined as unknown as string } }}>
        <Close messages={{ close: undefined as unknown as string }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy()
  })
})
