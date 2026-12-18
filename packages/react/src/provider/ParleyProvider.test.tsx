import { render, screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { ParleyProvider, useLocale, useMessages } from "."
import type { Messages } from "@parley-ui/core/messages"

function Close({ messages }: { messages?: Partial<Messages["common"]> }) {
  const m = useMessages("common", messages)
  return <button type="button">{m.close}</button>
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
          <Locale />
        </ParleyProvider>
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Inner" })).toBeTruthy()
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

  test("no wrapper element without theme or dir", () => {
    const { container } = render(
      <ParleyProvider locale="cs">
        <Close />
      </ParleyProvider>,
    )
    expect(container.firstElementChild?.tagName).toBe("BUTTON")
  })
})
