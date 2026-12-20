import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Drawer, type DrawerRootProps } from "."

function Example(props: DrawerRootProps & { messages?: { close?: string } }) {
  const { messages, ...root } = props
  return (
    <>
      <button type="button">Before</button>
      <Drawer.Root {...root}>
        <Drawer.Trigger>Filters</Drawer.Trigger>
        <Drawer.Content className="mine" data-testid="content">
          <Drawer.Title>Filters</Drawer.Title>
          <Drawer.Description>Narrow down the list.</Drawer.Description>
          <Drawer.CloseButton {...(messages ? { messages } : {})} />
          <Drawer.Body>
            <label>
              Search <input />
            </label>
          </Drawer.Body>
          <Drawer.Footer>
            <Drawer.CloseTrigger variant="outline">Done</Drawer.CloseTrigger>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
    </>
  )
}

const drawer = () => screen.getByRole("dialog", { name: "Filters" })
const waitOpen = () =>
  vi.waitFor(() => {
    expect(drawer().contains(document.activeElement)).toBe(true)
    expect(document.querySelector("[inert]")).not.toBeNull()
  })
const waitClosed = () => vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 2000 })

describe("Drawer", () => {
  test("the corner close button and the close trigger have their own ids and data-parts; both close", async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await waitOpen()
    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id)
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([])
    const button = screen.getByRole("button", { name: "Close" })
    const trigger = screen.getByRole("button", { name: "Done" })
    expect(button.dataset.part).toBe("close-button")
    expect(trigger.dataset.part).toBe("close-trigger")
    await userEvent.click(button)
    await waitClosed()
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await waitOpen()
    await userEvent.click(screen.getByRole("button", { name: "Done" }))
    await waitClosed()
  })

  test("closed at start; the trigger opens it with name, description and focus inside", async () => {
    render(<Example />)
    expect(screen.queryByRole("dialog")).toBeNull()
    const trigger = screen.getByRole("button", { name: "Filters" })
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    await userEvent.click(trigger)
    expect(drawer()).toHaveAccessibleDescription("Narrow down the list.")
    expect(drawer().getAttribute("aria-modal")).toBe("true")
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    await waitOpen()
  })

  test("keyboard: Enter opens, Escape closes, the panel unmounts and focus returns to the trigger", async () => {
    render(<Example />)
    const trigger = screen.getByRole("button", { name: "Filters" })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    await waitOpen()
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(screen.queryByTestId("content")).toBeNull()
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
    await vi.waitFor(() => expect(document.querySelector("[inert]")).toBeNull())
  })

  test("a click outside, Done and the × button close it", async () => {
    render(<Example defaultOpen />)
    await waitOpen()
    await userEvent.setup({ pointerEventsCheck: 0 }).click(document.body)
    await waitClosed()
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await userEvent.click(screen.getByRole("button", { name: "Done" }))
    await waitClosed()
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await userEvent.click(screen.getByRole("button", { name: "Close" }))
    await waitClosed()
  })

  test("controlled: shows the prop and reports requests", async () => {
    const onOpenChange = vi.fn()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <Example
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next)
            setOpen(next)
          }}
        />
      )
    }
    render(<Controlled />)
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await waitOpen()
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(onOpenChange.mock.calls).toEqual([[true], [false]])
  })

  test("uncontrolled: onOpenChange is called once per open and once per close", async () => {
    const onOpenChange = vi.fn()
    render(<Example onOpenChange={onOpenChange} />)
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await waitOpen()
    await userEvent.click(screen.getByRole("button", { name: "Done" }))
    await waitClosed()
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await waitOpen()
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false]])
  })

  test("without an exit animation onOpenChange is still called once per close", async () => {
    const onOpenChange = vi.fn()
    render(
      <>
        <style>{`.parley-drawer, .parley-drawer-backdrop { animation: none !important; }`}</style>
        <Example onOpenChange={onOpenChange} />
      </>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await waitOpen()
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await waitOpen()
    await userEvent.click(screen.getByRole("button", { name: "Done" }))
    await waitClosed()
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(onOpenChange.mock.calls).toEqual([[true], [false], [true], [false]])
  })

  test("a swipe close calls onOpenChange once", async () => {
    const onOpenChange = vi.fn()
    render(<Example defaultOpen onOpenChange={onOpenChange} />)
    await waitOpen()
    await Promise.all(document.getAnimations().map((animation) => animation.finished))
    const target = screen.getByText("Narrow down the list.")
    const { left, top, width, height } = target.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target, coords: { clientX: x, clientY: y } },
      ...[1, 2, 3, 4, 5, 6].map((step) => ({ target, coords: { clientX: x + step * 50, clientY: y } })),
      { keys: "[/MouseLeft]", target, coords: { clientX: x + 300, clientY: y } },
    ])
    await waitClosed()
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(onOpenChange.mock.calls).toEqual([[false]])
  })

  test("controlled without updating the state stays open and reports every request", async () => {
    const onOpenChange = vi.fn()
    render(<Example open onOpenChange={onOpenChange} />)
    await waitOpen()
    await userEvent.keyboard("{Escape}")
    await userEvent.keyboard("{Escape}")
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(drawer().dataset.state).toBe("open")
    expect(onOpenChange.mock.calls).toEqual([[false], [false]])
  })

  test("side: data-side on positioner and panel; grabber only for top and bottom", () => {
    const { unmount } = render(<Example defaultOpen side="bottom" />)
    const content = screen.getByTestId("content")
    expect(content.dataset.side).toBe("bottom")
    expect(content.parentElement?.dataset.side).toBe("bottom")
    expect(content.querySelector('[data-part="grabber"]')).not.toBeNull()
    unmount()
    render(<Example defaultOpen />)
    expect(screen.getByTestId("content").dataset.side).toBe("end")
    expect(screen.getByTestId("content").querySelector('[data-part="grabber"]')).toBeNull()
  })

  test.each([
    ["bottom", "ltr", "down"],
    ["top", "ltr", "up"],
    ["start", "ltr", "left"],
    ["end", "ltr", "right"],
    ["start", "rtl", "right"],
    ["end", "rtl", "left"],
  ] as const)("side %s in %s swipes %s to close", (side, dir, swipe) => {
    render(
      <ParleyProvider dir={dir}>
        <Example defaultOpen side={side} />
      </ParleyProvider>,
    )
    expect(screen.getByTestId("content").dataset.swipeDirection).toBe(swipe)
  })

  test("pass-through: className and rest props on the panel", () => {
    render(<Example defaultOpen />)
    const content = screen.getByTestId("content")
    expect(content.className).toBe("parley-drawer mine")
    expect(content.dataset.scope).toBe("drawer")
    expect(content.dataset.part).toBe("content")
  })

  test("messages: the close label from the prop and the provider", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ drawer: { close: "Zavřít" } }}>
        <Example defaultOpen />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Zavřít" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ drawer: { close: "Zavřít" } }}>
        <Example defaultOpen messages={{ close: "Pryč" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Pryč" })).toBeTruthy()
  })

  test("parts outside Drawer.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Drawer.Title>x</Drawer.Title>)).toThrow(
      "Drawer.Title must be used inside Drawer.Root",
    )
    error.mockRestore()
  })

  test("axe: closed and open", async () => {
    render(<Example />)
    await expectNoAxeViolations()
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await waitOpen()
    await expectNoAxeViolations()
  })
})
