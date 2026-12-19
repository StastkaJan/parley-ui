import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { useRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Dialog } from "../dialog"
import { expectNoAxeViolations } from "../test/axe"
import { AlertDialog } from "."

function Example({ onDelete }: { onDelete?: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Trigger tone="danger">Delete project</AlertDialog.Trigger>
      <AlertDialog.Content data-testid="content">
        <AlertDialog.Title>Delete this project?</AlertDialog.Title>
        <AlertDialog.Description>All files are removed.</AlertDialog.Description>
        <AlertDialog.Footer>
          <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
          <AlertDialog.Action
            onClick={() => {
              onDelete?.()
              setOpen(false)
            }}
          >
            Delete
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  )
}

const waitClosed = () =>
  vi.waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull(), { timeout: 2000 })

describe("AlertDialog", () => {
  test("opens as an alertdialog with focus on Cancel", async () => {
    render(<Example />)
    expect(screen.queryByRole("alertdialog")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Delete project" }))
    const dialog = await screen.findByRole("alertdialog", { name: "Delete this project?" })
    expect(dialog).toHaveAccessibleDescription("All files are removed.")
    expect(dialog.getAttribute("aria-modal")).toBe("true")
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" })),
    )
  })

  test("keyboard: Tab to Delete, Enter confirms; Escape cancels and returns focus", async () => {
    const onDelete = vi.fn()
    render(<Example onDelete={onDelete} />)
    const trigger = screen.getByRole("button", { name: "Delete project" })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" })),
    )
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
    expect(onDelete).not.toHaveBeenCalled()
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" })),
    )
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Delete" }))
    await userEvent.keyboard("{Enter}")
    expect(onDelete).toHaveBeenCalledOnce()
    await waitClosed()
  })

  test("an outside click does not close it", async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole("button", { name: "Delete project" }))
    await vi.waitFor(() => expect(document.querySelector("[inert]")).not.toBeNull())
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await new Promise((resolve) => setTimeout(resolve))
    await userEvent.setup({ pointerEventsCheck: 0 }).click(document.body)
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(screen.getByRole("alertdialog").dataset.state).toBe("open")
  })

  test("focus starts on Cancel even after Action and another close button, and in nested alert dialogs on the inner Cancel", async () => {
    render(
      <AlertDialog.Root>
        <AlertDialog.Trigger>Delete project</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Title>Delete this project?</AlertDialog.Title>
          <Dialog.CloseButton />
          <AlertDialog.Footer>
            <AlertDialog.Action>Delete</AlertDialog.Action>
            <AlertDialog.Cancel>Keep project</AlertDialog.Cancel>
            <AlertDialog.Root>
              <AlertDialog.Trigger>Delete files too</AlertDialog.Trigger>
              <AlertDialog.Content>
                <AlertDialog.Title>Delete the files?</AlertDialog.Title>
                <AlertDialog.Footer>
                  <AlertDialog.Action>Delete files</AlertDialog.Action>
                  <AlertDialog.Cancel>Keep files</AlertDialog.Cancel>
                </AlertDialog.Footer>
              </AlertDialog.Content>
            </AlertDialog.Root>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Delete project" }))
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Keep project" })),
    )
    await userEvent.click(screen.getByRole("button", { name: "Delete files too" }))
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Keep files" })),
    )
  })

  test("delete flow: without finalFocus focus falls to body when the opening button is removed; finalFocus moves it to a stable element", async () => {
    function Rows({ withFinalFocus }: { withFinalFocus: boolean }) {
      const [rows, setRows] = useState(["Alpha", "Beta"])
      const [target, setTarget] = useState<string | null>(null)
      const heading = useRef<HTMLHeadingElement>(null)
      return (
        <>
          <h2 ref={heading} tabIndex={-1}>
            Rows
          </h2>
          {rows.map((row) => (
            <button key={row} type="button" onClick={() => setTarget(row)}>
              {`Delete ${row}`}
            </button>
          ))}
          <AlertDialog.Root
            open={target !== null}
            onOpenChange={(open) => !open && setTarget(null)}
            {...(withFinalFocus ? { finalFocus: () => heading.current } : {})}
          >
            <AlertDialog.Content>
              <AlertDialog.Title>Delete the row?</AlertDialog.Title>
              <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
              <AlertDialog.Action
                onClick={() => {
                  setRows(rows.filter((row) => row !== target))
                  setTarget(null)
                }}
              >
                Delete
              </AlertDialog.Action>
            </AlertDialog.Content>
          </AlertDialog.Root>
        </>
      )
    }
    const deleteAlpha = async () => {
      await userEvent.click(screen.getByRole("button", { name: "Delete Alpha" }))
      await userEvent.click(await screen.findByRole("button", { name: "Delete" }))
      await waitClosed()
      expect(screen.queryByRole("button", { name: "Delete Alpha" })).toBeNull()
    }
    const { unmount } = render(<Rows withFinalFocus={false} />)
    await deleteAlpha()
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(document.activeElement).toBe(document.body)
    unmount()
    render(<Rows withFinalFocus />)
    await deleteAlpha()
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Rows" })))
  })

  test("anatomy: Cancel and Action carry their parts; content defaults to small", async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole("button", { name: "Delete project" }))
    expect(screen.getByRole("button", { name: "Cancel" }).dataset.part).toBe("cancel")
    expect(screen.getByRole("button", { name: "Delete" }).dataset.tone).toBe("danger")
    expect(screen.getByTestId("content").dataset.size).toBe("sm")
  })

  test("axe: open", async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole("button", { name: "Delete project" }))
    await vi.waitFor(() => expect(document.querySelector("[inert]")).not.toBeNull())
    await expectNoAxeViolations()
  })
})
