import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { HoverCard, type HoverCardRootProps } from "."

function Example(props: HoverCardRootProps) {
  return (
    <>
      <button type="button">Before</button>
      <HoverCard.Root {...props}>
        <HoverCard.Trigger href="/people/ada">Ada Lovelace</HoverCard.Trigger>
        <HoverCard.Content className="mine" data-testid="content">
          <HoverCard.Arrow />
          <p>Mathematician, wrote the first program.</p>
        </HoverCard.Content>
      </HoverCard.Root>
      <button type="button">After</button>
    </>
  )
}

const link = () => screen.getByRole("link", { name: "Ada Lovelace" })
const waitOpen = () => screen.findByTestId("content", undefined, { timeout: 2000 })
const waitClosed = () =>
  vi.waitFor(() => expect(screen.queryByTestId("content")).toBeNull(), { timeout: 2000 })
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe("HoverCard", () => {
  test("a link; closed at start; hover opens it after the open delay", async () => {
    render(<Example />)
    expect(link().getAttribute("href")).toBe("/people/ada")
    expect(screen.queryByTestId("content")).toBeNull()
    expect(link().dataset.state).toBe("closed")
    const start = performance.now()
    await userEvent.hover(link())
    expect(screen.queryByTestId("content")).toBeNull()
    await waitOpen()
    expect(performance.now() - start).toBeGreaterThanOrEqual(650)
    expect(link().dataset.state).toBe("open")
    await userEvent.unhover(link())
    await waitClosed()
  })

  test("keyboard: focus opens it, Escape closes it with focus kept on the link, Tab away closes it", async () => {
    render(<Example openDelay={0} />)
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(link())
    await waitOpen()
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(document.activeElement).toBe(link())
    await userEvent.tab({ shift: true })
    await userEvent.tab()
    await waitOpen()
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }))
    await waitClosed()
  })

  test("moving the pointer onto the card keeps it open", async () => {
    render(<Example openDelay={0} closeDelay={200} />)
    await userEvent.hover(link())
    const card = await waitOpen()
    await userEvent.unhover(link())
    await userEvent.hover(card)
    await sleep(500)
    expect(screen.getByTestId("content")).toBe(card)
    await userEvent.unhover(card)
    await waitClosed()
  })

  test("leaving the link closes it only after the close delay", async () => {
    render(<Example openDelay={0} />)
    await userEvent.hover(link())
    await waitOpen()
    await userEvent.unhover(link())
    await sleep(150)
    expect(screen.getByTestId("content").dataset.state).toBe("open")
    await waitClosed()
  })

  test("right-to-left: the portaled card keeps the provider's direction", async () => {
    render(
      <ParleyProvider dir="rtl">
        <Example defaultOpen />
      </ParleyProvider>,
    )
    expect(getComputedStyle(await screen.findByTestId("content")).direction).toBe("rtl")
  })

  test("controlled", async () => {
    const onOpenChange = vi.fn()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <Example
          open={open}
          openDelay={0}
          onOpenChange={(next) => {
            onOpenChange(next)
            setOpen(next)
          }}
        />
      )
    }
    render(<Controlled />)
    await userEvent.hover(link())
    await waitOpen()
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  test("uncontrolled defaultOpen", () => {
    render(<Example defaultOpen />)
    expect(screen.getByTestId("content")).toBeVisible()
  })

  test("pass-through: className, rest and ref; trigger handlers merged; unsafe href dropped", async () => {
    const ref = createRef<HTMLAnchorElement>()
    const onFocus = vi.fn()
    const { rerender } = render(
      <HoverCard.Root openDelay={0}>
        <HoverCard.Trigger ref={ref} href="/ada" className="who" onFocus={onFocus} data-testid="trigger">
          Ada
        </HoverCard.Trigger>
        <HoverCard.Content className="mine" data-testid="content">
          Ada
        </HoverCard.Content>
      </HoverCard.Root>,
    )
    const trigger = screen.getByTestId("trigger")
    expect(ref.current).toBe(trigger)
    expect(trigger.className).toBe("who")
    expect(trigger.dataset.part).toBe("trigger")
    await userEvent.tab()
    expect(onFocus).toHaveBeenCalledOnce()
    const content = await waitOpen()
    expect(content.className).toBe("parley-hover-card mine")
    expect(content.dataset.scope).toBe("hover-card")
    expect(content.dataset.part).toBe("content")
    rerender(
      <HoverCard.Root>
        <HoverCard.Trigger href="javascript:alert(1)" data-testid="trigger">
          Ada
        </HoverCard.Trigger>
      </HoverCard.Root>,
    )
    expect(screen.getByTestId("trigger").hasAttribute("href")).toBe(false)
  })

  test("parts outside HoverCard.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<HoverCard.Content>x</HoverCard.Content>)).toThrow(
      "HoverCard.Content must be used inside HoverCard.Root",
    )
    error.mockRestore()
  })

  test("axe: closed and open", async () => {
    render(<Example openDelay={0} />)
    await expectNoAxeViolations()
    await userEvent.hover(link())
    await waitOpen()
    await expectNoAxeViolations()
  })
})
