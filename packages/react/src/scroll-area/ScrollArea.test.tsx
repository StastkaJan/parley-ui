import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { cdp, userEvent as realKeys } from "vitest/browser"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { ScrollArea } from "."

const lines = (n: number) => Array.from({ length: n }, (_, i) => <p key={i}>Line {i + 1}</p>)

function Log({ count = 40 }: { count?: number }) {
  return (
    <>
      <button type="button">Before</button>
      <ScrollArea
        aria-label="Build log"
        style={{ blockSize: "8rem", inlineSize: "16rem" }}
        data-testid="root"
      >
        {lines(count)}
      </ScrollArea>
    </>
  )
}

const viewport = () => document.querySelector<HTMLElement>("[data-part='viewport']")!

describe("ScrollArea", () => {
  test("overflowing: a named, focusable region with a vertical scrollbar and a sized thumb", async () => {
    render(<Log />)
    const region = await screen.findByRole("region", { name: "Build log" })
    expect(region).toBe(viewport())
    expect(screen.getByTestId("root").className).toBe("parley-scroll-area")
    await vi.waitFor(() =>
      expect(document.querySelector("[data-part='scrollbar'][data-orientation='vertical']")).toBeTruthy(),
    )
    await vi.waitFor(() =>
      expect(document.querySelector("[data-part='scrollbar'][data-orientation='horizontal']")).toBeNull(),
    )
    expect(region.getAttribute("tabindex")).toBe("0")
    await vi.waitFor(() =>
      expect(parseFloat(screen.getByTestId("root").style.getPropertyValue("--thumb-height"))).toBeGreaterThan(
        0,
      ),
    )
  })

  test("not overflowing: presentation only, no name, Tab stop or scrollbar", async () => {
    render(<Log count={1} />)
    await vi.waitFor(() => expect(viewport().hasAttribute("tabindex")).toBe(false))
    expect(viewport().getAttribute("role")).toBe("presentation")
    expect(viewport().hasAttribute("aria-label")).toBe(false)
    expect(screen.queryByRole("region")).toBeNull()
    expect(document.querySelector("[data-part='scrollbar']")).toBeNull()
  })

  test("keyboard: Tab focuses the viewport, ArrowDown, PageDown and End scroll it, Home goes back", async () => {
    render(<Log />)
    const region = await screen.findByRole("region", { name: "Build log" })
    screen.getByRole("button", { name: "Before" }).focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(region)
    expect(region.scrollTop).toBe(0)
    await realKeys.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(region.scrollTop).toBeGreaterThan(0))
    const afterArrow = region.scrollTop
    await realKeys.keyboard("{PageDown}")
    await vi.waitFor(() => expect(region.scrollTop).toBeGreaterThan(afterArrow))
    await realKeys.keyboard("{End}")
    await vi.waitFor(() => expect(region.scrollTop).toBe(region.scrollHeight - region.clientHeight))
    await realKeys.keyboard("{Home}")
    await vi.waitFor(() => expect(region.scrollTop).toBe(0))
  })

  test("horizontal overflow adds a horizontal scrollbar and the corner when both overflow", async () => {
    render(
      <ScrollArea aria-label="Table" style={{ blockSize: "6rem", inlineSize: "10rem" }}>
        <div style={{ inlineSize: "40rem" }}>{lines(20)}</div>
      </ScrollArea>,
    )
    await vi.waitFor(() =>
      expect(document.querySelector("[data-part='scrollbar'][data-orientation='horizontal']")).toBeTruthy(),
    )
    expect(document.querySelector("[data-part='corner']")).toBeTruthy()
  })

  test("forced colours: the custom scrollbar is hidden and the viewport shows the native one", async () => {
    await cdp().send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] })
    try {
      render(<Log />)
      await screen.findByRole("region", { name: "Build log" })
      const bar = await vi.waitFor(() => document.querySelector<HTMLElement>("[data-part='scrollbar']")!)
      expect(matchMedia("(forced-colors: active)").matches).toBe(true)
      expect(getComputedStyle(bar).display).toBe("none")
      expect(getComputedStyle(viewport()).scrollbarWidth).toBe("auto")
    } finally {
      await cdp().send("Emulation.setEmulatedMedia", { features: [] })
    }
  })

  test("RTL: dir reaches the root", () => {
    render(
      <ParleyProvider dir="rtl">
        <Log />
      </ParleyProvider>,
    )
    expect(screen.getByTestId("root").getAttribute("dir")).toBe("rtl")
  })

  test("pass-through: className, rest props and ref on the root; aria-labelledby names the region", async () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <>
        <h2 id="log-title">Output</h2>
        <ScrollArea
          ref={ref}
          aria-labelledby="log-title"
          className="mine"
          data-testid="root"
          style={{ blockSize: "6rem" }}
        >
          {lines(30)}
        </ScrollArea>
      </>,
    )
    expect(ref.current).toBe(screen.getByTestId("root"))
    expect(ref.current!.className).toBe("parley-scroll-area mine")
    expect(ref.current!.style.blockSize).toBe("6rem")
    expect(await screen.findByRole("region", { name: "Output" })).toBe(viewport())
  })

  test("a name is required by the types", () => {
    // @ts-expect-error a scroll area without aria-label or aria-labelledby
    const missing = <ScrollArea />
    expect(missing).toBeTruthy()
  })

  test("axe: overflowing and focused, and not overflowing", async () => {
    render(
      <div>
        <Log />
        <ScrollArea aria-label="Short">{lines(1)}</ScrollArea>
      </div>,
    )
    await screen.findByRole("region", { name: "Build log" })
    await expectNoAxeViolations()
    await userEvent.tab()
    await userEvent.tab()
    await expectNoAxeViolations()
  })
})
