import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Dialog, type DialogRootProps } from "."

function Example(props: DialogRootProps & { messages?: { close?: string } }) {
  const { messages, ...root } = props
  return (
    <>
      <button type="button">Before</button>
      <Dialog.Root {...root}>
        <Dialog.Trigger>Edit profile</Dialog.Trigger>
        <Dialog.Content className="mine" data-testid="content">
          <Dialog.Title>Edit profile</Dialog.Title>
          <Dialog.Description>Changes are saved when you press Save.</Dialog.Description>
          <Dialog.CloseButton {...(messages ? { messages } : {})} />
          <Dialog.Body>
            <label>
              Name <input defaultValue="Jana" />
            </label>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.CloseTrigger variant="outline">Cancel</Dialog.CloseTrigger>
            <button type="button">Save</button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <button type="button">After</button>
    </>
  )
}

const dialog = () => screen.getByRole("dialog", { name: "Edit profile" })
const waitOpen = () =>
  vi.waitFor(() => {
    expect(dialog().contains(document.activeElement)).toBe(true)
    expect(document.querySelector("[inert]")).not.toBeNull()
  })
const waitClosed = () => vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 2000 })
const settle = async () => {
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
  await new Promise((resolve) => setTimeout(resolve))
}
const pastExit = () => new Promise((resolve) => setTimeout(resolve, 500))

describe("Dialog", () => {
  test("the corner close button and the close trigger have their own ids and data-parts; both close", async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole("button", { name: "Edit profile" }))
    await waitOpen()
    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id)
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([])
    const button = screen.getByRole("button", { name: "Close" })
    const trigger = screen.getByRole("button", { name: "Cancel" })
    expect(button.dataset.part).toBe("close-button")
    expect(trigger.dataset.part).toBe("close-trigger")
    await userEvent.click(button)
    await waitClosed()
    await userEvent.click(screen.getByRole("button", { name: "Edit profile" }))
    await waitOpen()
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }))
    await waitClosed()
  })

  test("closed at start; the trigger opens it with name, description and focus inside", async () => {
    render(<Example />)
    expect(screen.queryByRole("dialog")).toBeNull()
    const trigger = screen.getByRole("button", { name: "Edit profile" })
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    await userEvent.click(trigger)
    expect(dialog()).toHaveAccessibleDescription("Changes are saved when you press Save.")
    expect(dialog().getAttribute("aria-modal")).toBe("true")
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    await vi.waitFor(() => expect(dialog().contains(document.activeElement)).toBe(true))
  })

  test("keyboard: Enter opens, Tab cycles inside, Escape closes and focus returns to the trigger", async () => {
    render(<Example />)
    const trigger = screen.getByRole("button", { name: "Edit profile" })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" })))
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" }))
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }))
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Save" }))
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }))
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Save" }))
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  test("the outside is inert while open and restored after", async () => {
    render(<Example defaultOpen />)
    const before = screen.getByRole("button", { name: "Before", hidden: true })
    await vi.waitFor(() => expect(before.closest("[inert]")).not.toBeNull())
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    await vi.waitFor(() => expect(before.closest("[inert]")).toBeNull())
  })

  test("a click outside closes a dialog", async () => {
    render(<Example defaultOpen />)
    await waitOpen()
    await userEvent.setup({ pointerEventsCheck: 0 }).click(document.body)
    await waitClosed()
  })

  test("Cancel and the × button close it", async () => {
    render(<Example defaultOpen />)
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }))
    await waitClosed()
    await userEvent.click(screen.getByRole("button", { name: "Edit profile" }))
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
    await userEvent.click(screen.getByRole("button", { name: "Edit profile" }))
    expect(dialog()).toBeTruthy()
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  test("controlled without updating the state stays open", async () => {
    render(<Example open onOpenChange={() => {}} />)
    await userEvent.keyboard("{Escape}")
    expect(dialog()).toBeTruthy()
  })

  test("alertdialog: role alertdialog, no close on outside click", async () => {
    render(<Example role="alertdialog" defaultOpen />)
    await vi.waitFor(() => expect(document.querySelector("[inert]")).not.toBeNull())
    expect(screen.getByRole("alertdialog", { name: "Edit profile" })).toBeTruthy()
    await settle()
    await userEvent.setup({ pointerEventsCheck: 0 }).click(document.body)
    await pastExit()
    expect(screen.getByRole("alertdialog").dataset.state).toBe("open")
  })

  test("a ref on the content keeps the exit animation", async () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Content ref={ref}>
          <Dialog.Title>Edit profile</Dialog.Title>
          <Dialog.CloseButton />
        </Dialog.Content>
      </Dialog.Root>,
    )
    await vi.waitFor(() => expect(ref.current?.contains(document.activeElement)).toBe(true))
    await userEvent.keyboard("{Escape}")
    expect(ref.current?.dataset.state).toBe("closed")
    await waitClosed()
    expect(ref.current).toBeNull()
  })

  test("pass-through: className and rest props on the content", () => {
    render(<Example defaultOpen />)
    const content = screen.getByTestId("content")
    expect(content.className).toBe("parley-dialog mine")
    expect(content.dataset.scope).toBe("dialog")
    expect(content.dataset.part).toBe("content")
    expect(content.dataset.size).toBe("md")
  })

  test("messages: the close label from the prop and the provider", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ dialog: { close: "Zavřít" } }}>
        <Example defaultOpen />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Zavřít" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ dialog: { close: "Zavřít" } }}>
        <Example defaultOpen messages={{ close: "Pryč" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Pryč" })).toBeTruthy()
  })

  test("parts outside Dialog.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Dialog.Title>x</Dialog.Title>)).toThrow(
      "Dialog.Title must be used inside Dialog.Root",
    )
    error.mockRestore()
  })

  test("axe: closed and open", async () => {
    render(<Example />)
    await expectNoAxeViolations()
    await userEvent.click(screen.getByRole("button", { name: "Edit profile" }))
    await waitOpen()
    await expectNoAxeViolations()
  })
})
