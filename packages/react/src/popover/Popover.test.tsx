import { render, screen } from "@testing-library/react"
import axe from "axe-core"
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
    await vi.waitFor(() => expect(panel()).toHaveAccessibleDescription("Narrow the list."))
    expect(panel().getAttribute("aria-labelledby")).toBe(screen.getByText("Filters", { selector: "h2" }).id)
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

  test("modal: the outside is inert while open", async () => {
    render(<Example modal defaultOpen />)
    const before = screen.getByRole("button", { name: "Before", hidden: true })
    await vi.waitFor(() => expect(before.closest("[inert]")).not.toBeNull())
  })

  test("closeOnEscape={false} and closeOnInteractOutside={false} keep it open", async () => {
    render(<Example closeOnEscape={false} closeOnInteractOutside={false} />)
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await vi.waitFor(() => expect(panel().contains(document.activeElement)).toBe(true))
    await settle()
    await userEvent.keyboard("{Escape}")
    await userEvent.click(screen.getByRole("button", { name: "After" }))
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(panel().dataset.state).toBe("open")
  })

  test("autoFocus={false} leaves focus on the trigger", async () => {
    render(<Example autoFocus={false} />)
    const trigger = screen.getByRole("button", { name: "Filters" })
    await userEvent.click(trigger)
    await screen.findByRole("dialog", { name: "Filters" })
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(document.activeElement).toBe(trigger)
  })

  test("gutter widens the gap between trigger and content by its value", async () => {
    const gap = async (gutter: number) => {
      const { unmount } = render(<Example defaultOpen gutter={gutter} />)
      await settle()
      await Promise.all(document.getAnimations().map((animation) => animation.finished))
      const value =
        panel().getBoundingClientRect().top -
        screen.getByRole("button", { name: "Filters" }).getBoundingClientRect().bottom
      unmount()
      return value
    }
    expect((await gap(24)) - (await gap(0))).toBeCloseTo(24, 0)
  })

  test("right-to-left: the portaled content keeps the provider's direction", async () => {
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

  test("on the first open, focus enters a content already labelled by its Title", async () => {
    render(<Example />)
    let labelledBy: string | null = null
    const onFocusIn = (event: FocusEvent) => {
      const content = (event.target as Element).closest('[data-part="content"]')
      if (content && labelledBy === null) labelledBy = content.getAttribute("aria-labelledby")
    }
    document.addEventListener("focusin", onFocusIn)
    await userEvent.click(screen.getByRole("button", { name: "Filters" }))
    await vi.waitFor(() => expect(labelledBy).not.toBeNull())
    document.removeEventListener("focusin", onFocusIn)
    expect(labelledBy).toBe(screen.getByText("Filters", { selector: "h2" }).id)
  })

  test("without a Title the popover is named by its trigger (axe aria-dialog-name)", async () => {
    render(
      <Popover.Root defaultOpen>
        <Popover.Trigger>Share</Popover.Trigger>
        <Popover.Content>
          <button type="button">Copy link</button>
        </Popover.Content>
      </Popover.Root>,
    )
    const content = await screen.findByRole("dialog", { name: "Share" })
    expect(content.getAttribute("aria-labelledby")).toBe(screen.getByRole("button", { name: "Share" }).id)
    const { violations } = await axe.run(content, { runOnly: { type: "rule", values: ["aria-dialog-name"] } })
    expect(violations.map((v) => v.id)).toEqual([])
  })

  test("an aria-label on the content wins over the trigger fallback", async () => {
    render(
      <Popover.Root defaultOpen>
        <Popover.Trigger>Share</Popover.Trigger>
        <Popover.Content aria-label="Share options">x</Popover.Content>
      </Popover.Root>,
    )
    await vi.waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Share options" }).hasAttribute("aria-labelledby")).toBe(
        false,
      ),
    )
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
