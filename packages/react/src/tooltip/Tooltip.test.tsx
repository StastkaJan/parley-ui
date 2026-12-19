import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState, type ReactNode } from "react"
import { describe, expect, test, vi } from "vitest"
import { Dialog } from "../dialog"
import { Popover } from "../popover"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Tooltip, type TooltipRootProps } from "."

function Example(props: TooltipRootProps) {
  return (
    <>
      <button type="button">Before</button>
      <Tooltip.Root {...props}>
        <Tooltip.Trigger variant="outline">Save</Tooltip.Trigger>
        <Tooltip.Content className="mine" data-testid="content">
          <Tooltip.Arrow />
          Save the draft
        </Tooltip.Content>
      </Tooltip.Root>
      <button type="button">After</button>
    </>
  )
}

const trigger = () => screen.getByRole("button", { name: "Save" })
const waitOpen = () => screen.findByRole("tooltip", { name: "Save the draft" }, { timeout: 2000 })
const waitClosed = () => vi.waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull(), { timeout: 2000 })
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe("Tooltip", () => {
  test("hidden at start; hover shows it after the open delay as the trigger's description", async () => {
    render(<Example />)
    expect(screen.queryByRole("tooltip")).toBeNull()
    expect(trigger().getAttribute("aria-describedby")).toBeNull()
    const start = performance.now()
    await userEvent.hover(trigger())
    expect(screen.queryByRole("tooltip")).toBeNull()
    const tip = await waitOpen()
    expect(performance.now() - start).toBeGreaterThanOrEqual(450)
    expect(trigger().getAttribute("aria-describedby")).toBe(tip.id)
    expect(trigger()).toHaveAccessibleDescription("Save the draft")
    await userEvent.unhover(trigger())
    await waitClosed()
    expect(trigger().getAttribute("aria-describedby")).toBeNull()
  })

  test("keyboard: focus shows it at once, Escape hides it with focus kept, blur hides it", async () => {
    render(<Example />)
    expect(screen.queryByRole("tooltip")).toBeNull()
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(trigger())
    await vi.waitFor(() => expect(screen.getByRole("tooltip")).toBeTruthy(), { timeout: 300 })
    expect(trigger().getAttribute("aria-describedby")).toBe(screen.getByRole("tooltip").id)
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(document.activeElement).toBe(trigger())
    expect(trigger().getAttribute("aria-describedby")).toBeNull()
    await userEvent.tab({ shift: true })
    await userEvent.tab()
    await vi.waitFor(() => expect(screen.getByRole("tooltip")).toBeTruthy(), { timeout: 300 })
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }))
    await waitClosed()
  })

  test("hoverable: moving the pointer onto the content keeps it open (WCAG 1.4.13)", async () => {
    render(<Example openDelay={0} closeDelay={200} />)
    await userEvent.hover(trigger())
    const tip = await waitOpen()
    await userEvent.unhover(trigger())
    await userEvent.hover(tip)
    await sleep(500)
    expect(screen.getByRole("tooltip")).toBe(tip)
    await userEvent.unhover(tip)
    await waitClosed()
  })

  test("only one tooltip is open at a time", async () => {
    render(
      <>
        <Example />
        <Tooltip.Root>
          <Tooltip.Trigger>Share</Tooltip.Trigger>
          <Tooltip.Content>Copy a link</Tooltip.Content>
        </Tooltip.Root>
      </>,
    )
    await userEvent.tab()
    await userEvent.tab()
    await waitOpen()
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Share" }))
    await screen.findByRole("tooltip", { name: "Copy a link" })
    await vi.waitFor(() => expect(screen.getAllByRole("tooltip")).toHaveLength(1), { timeout: 2000 })
  })

  test.each([
    [
      "dialog",
      (tip: ReactNode) => (
        <Dialog.Root>
          <Dialog.Trigger>Settings</Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>Settings</Dialog.Title>
            {tip}
          </Dialog.Content>
        </Dialog.Root>
      ),
    ],
    [
      "popover",
      (tip: ReactNode) => (
        <Popover.Root>
          <Popover.Trigger>Settings</Popover.Trigger>
          <Popover.Content>
            <Popover.Title>Settings</Popover.Title>
            {tip}
          </Popover.Content>
        </Popover.Root>
      ),
    ],
  ])("Escape inside a %s closes only the tooltip, a second Escape closes the layer", async (_, wrap) => {
    render(wrap(<Example openDelay={0} />))
    const layer = () => screen.getByRole("dialog", { name: "Settings" })
    await userEvent.click(screen.getByRole("button", { name: "Settings" }))
    await vi.waitFor(() => expect(layer().contains(document.activeElement)).toBe(true))
    await userEvent.hover(trigger())
    await waitOpen()
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    await sleep(500)
    expect(layer().dataset.state).toBe("open")
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 2000 })
  })

  test("disabled: focus and hover never show it", async () => {
    render(<Example disabled openDelay={0} />)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.hover(trigger())
    await sleep(200)
    expect(screen.queryByRole("tooltip")).toBeNull()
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
    await userEvent.hover(trigger())
    await waitOpen()
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  test("right-to-left: the portaled bubble keeps the provider's direction", async () => {
    render(
      <ParleyProvider dir="rtl">
        <Example defaultOpen />
      </ParleyProvider>,
    )
    expect(getComputedStyle(await screen.findByTestId("content")).direction).toBe("rtl")
  })

  test("uncontrolled defaultOpen", () => {
    render(<Example defaultOpen />)
    expect(screen.getByRole("tooltip", { name: "Save the draft" })).toBeTruthy()
  })

  test("pass-through: className, rest and ref; trigger handlers merged", async () => {
    const ref = createRef<HTMLButtonElement>()
    const onFocus = vi.fn()
    render(
      <Tooltip.Root>
        <Tooltip.Trigger ref={ref} onFocus={onFocus} data-testid="trigger">
          Save
        </Tooltip.Trigger>
        <Tooltip.Content className="mine" data-testid="content">
          Save the draft
        </Tooltip.Content>
      </Tooltip.Root>,
    )
    expect(ref.current).toBe(screen.getByTestId("trigger"))
    await userEvent.tab()
    expect(onFocus).toHaveBeenCalledOnce()
    const content = await screen.findByTestId("content")
    expect(content.className).toBe("parley-tooltip mine")
    expect(content.dataset.scope).toBe("tooltip")
    expect(content.dataset.part).toBe("content")
  })

  test("parts outside Tooltip.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Tooltip.Content>x</Tooltip.Content>)).toThrow(
      "Tooltip.Content must be used inside Tooltip.Root",
    )
    error.mockRestore()
  })

  test("axe: closed and open", async () => {
    render(<Example />)
    await expectNoAxeViolations()
    await userEvent.tab()
    await userEvent.tab()
    await waitOpen()
    await expectNoAxeViolations()
  })
})
