import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Dialog } from "../dialog"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Popover, type PopoverRootProps } from "."

function Example({ messages, ...props }: PopoverRootProps & { messages?: { close?: string } }) {
  return (
    <>
      <button type="button">Before</button>
      <Popover.Root {...props}>
        <Popover.Trigger variant="outline">Filters</Popover.Trigger>
        <Popover.Content className="mine" data-testid="content">
          <Popover.Arrow />
          <Popover.Title>Filters</Popover.Title>
          <Popover.Description>Narrow the list.</Popover.Description>
          <Popover.CloseButton {...(messages ? { messages } : {})} />
          <label>
            Only unread <input type="checkbox" />
          </label>
        </Popover.Content>
      </Popover.Root>
      <button type="button">After</button>
    </>
  )
}

const panel = () => screen.getByRole("dialog", { name: "Filters" })
const settle = async () => {
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
  await new Promise((resolve) => setTimeout(resolve))
}
const waitClosed = () => vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 2000 })

describe("Popover", () => {
  test("closed at start; opens below the trigger with focus inside, name and description", async () => {
    render(<Example />)
    expect(screen.queryByRole("dialog")).toBeNull()
    const trigger = screen.getByRole("button", { name: "Filters" })
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog")
    await userEvent.click(trigger)
    expect(await screen.findByRole("dialog", { name: "Filters" })).toHaveAccessibleDescription(
      "Narrow the list.",
    )
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    await vi.waitFor(() => expect(panel().contains(document.activeElement)).toBe(true))
    await vi.waitFor(() => {
      const t = trigger.getBoundingClientRect()
      const p = panel().getBoundingClientRect()
      expect(p.top).toBeGreaterThanOrEqual(t.bottom)
    })
  })

  test("keyboard: Enter opens, Tab moves out (non-modal) and closes, Escape returns focus", async () => {
    render(<Example />)
    const trigger = screen.getByRole("button", { name: "Filters" })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() => expect(panel().contains(document.activeElement)).toBe(true))
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(document.activeElement).toBe(trigger)
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() => expect(panel().contains(document.activeElement)).toBe(true))
    for (let i = 0; i < 3; i++) {
      await userEvent.tab()
      await new Promise(requestAnimationFrame)
    }
    await waitClosed()
  })

  test("the outside is not inert (non-modal) and a click outside closes it", async () => {
    render(<Example defaultOpen />)
    await screen.findByRole("dialog", { name: "Filters" })
    expect(document.querySelector("[inert]")).toBeNull()
    await settle()
    await userEvent.click(screen.getByRole("button", { name: "After" }))
    await waitClosed()
  })

  test("controlled", async () => {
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
    expect(await screen.findByRole("dialog", { name: "Filters" })).toBeTruthy()
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
  })

  test("layer stack: Escape closes only the popover inside a dialog, then the dialog", async () => {
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Content>
          <Dialog.Title>Settings</Dialog.Title>
          <Example />
        </Dialog.Content>
      </Dialog.Root>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await vi.waitFor(() => expect(panel().contains(document.activeElement)).toBe(true))
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(screen.queryByRole("dialog", { name: "Filters" })).toBeNull())
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeTruthy()
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(screen.queryByRole("dialog", { name: "Settings" })).toBeNull())
  })

  test("pass-through and anatomy", () => {
    render(<Example defaultOpen />)
    const content = screen.getByTestId("content")
    expect(content.className).toBe("parley-popover mine")
    expect(content.dataset.scope).toBe("popover")
    expect(content.dataset.part).toBe("content")
  })

  test("messages: the close label from the provider and the prop", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ popover: { close: "Zavřít" } }}>
        <Example defaultOpen />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Zavřít" })).toBeTruthy()
    rerender(<Example defaultOpen messages={{ close: "Hide filters" }} />)
    expect(screen.getByRole("button", { name: "Hide filters" })).toBeTruthy()
  })

  test("parts outside Popover.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Popover.Title>x</Popover.Title>)).toThrow(
      "Popover.Title must be used inside Popover.Root",
    )
    error.mockRestore()
  })

  test("axe: closed and open", async () => {
    render(<Example />)
    await expectNoAxeViolations()
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await vi.waitFor(() => expect(panel().contains(document.activeElement)).toBe(true))
    await expectNoAxeViolations()
  })
})
