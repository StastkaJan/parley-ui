import { act, render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { Dialog } from "../dialog"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { createToaster, Toaster } from "."

const setup = (options?: Parameters<typeof createToaster>[0]) => {
  const toaster = createToaster({ duration: 10_000, ...options })
  const view = render(<Toaster toaster={toaster} />)
  return { toaster, ...view }
}
const region = () => screen.getByRole("region", { name: "Notifications (Alt+T)" })
const gone = (name: string) =>
  vi.waitFor(() => expect(screen.queryByRole("status", { name })).toBeNull(), { timeout: 3000 })

describe("Toast", () => {
  test("create shows a named, described status inside a polite region", async () => {
    const { toaster } = setup()
    expect(region().getAttribute("aria-live")).toBe("polite")
    act(() => {
      toaster.create({ title: "Saved", description: "Your changes are stored.", type: "success" })
    })
    const status = await screen.findByRole("status", { name: "Saved" })
    expect(status).toHaveAccessibleDescription("Your changes are stored.")
    expect(status.dataset.type).toBe("success")
    expect(region().contains(status)).toBe(true)
  })

  test("the close button dismisses it", async () => {
    const { toaster } = setup()
    act(() => {
      toaster.create({ title: "Saved" })
    })
    await screen.findByRole("status", { name: "Saved" })
    await userEvent.click(screen.getByRole("button", { name: "Close" }))
    await gone("Saved")
  })

  test("Escape on a focused toast dismisses it", async () => {
    const { toaster } = setup()
    act(() => {
      toaster.create({ title: "Saved" })
    })
    const status = await screen.findByRole("status", { name: "Saved" })
    status.focus()
    await userEvent.keyboard("{Escape}")
    await gone("Saved")
  })

  test("the action runs its handler and dismisses", async () => {
    const onClick = vi.fn()
    const { toaster } = setup()
    act(() => {
      toaster.create({ title: "Deleted", action: { label: "Undo", onClick } })
    })
    await userEvent.click(await screen.findByRole("button", { name: "Undo" }))
    expect(onClick).toHaveBeenCalledOnce()
    await gone("Deleted")
  })

  test("it leaves after its duration", async () => {
    const { toaster } = setup()
    act(() => {
      toaster.create({ title: "Quick", duration: 200 })
    })
    await screen.findByRole("status", { name: "Quick" })
    await gone("Quick")
  })

  test("dismiss and update through the store", async () => {
    const { toaster } = setup()
    const id = "upload"
    act(() => {
      toaster.loading({ id, title: "Uploading" })
    })
    await screen.findByRole("status", { name: "Uploading" })
    act(() => {
      toaster.update(id, { title: "Uploaded", type: "success" })
    })
    const status = await screen.findByRole("status", { name: "Uploaded" })
    expect(status.dataset.type).toBe("success")
    act(() => {
      toaster.dismiss(id)
    })
    await gone("Uploaded")
  })

  test("Alt+T reaches the toasts, but not while a modal dialog traps focus; the live region stays announced", async () => {
    const toaster = createToaster({ duration: 10_000 })
    function App({ open }: { open: boolean }) {
      return (
        <>
          <button type="button">Page</button>
          <Dialog.Root open={open}>
            <Dialog.Content>
              <Dialog.Title>Edit</Dialog.Title>
              <button type="button">Inside</button>
            </Dialog.Content>
          </Dialog.Root>
          <Toaster toaster={toaster} />
        </>
      )
    }
    const { rerender } = render(<App open={false} />)
    act(() => {
      toaster.create({ title: "Saved" })
    })
    await screen.findByRole("status", { name: "Saved" })
    screen.getByRole("button", { name: "Page" }).focus()
    await userEvent.keyboard("{Alt>}t{/Alt}")
    await vi.waitFor(() => expect(region().contains(document.activeElement)).toBe(true))

    rerender(<App open />)
    const inside = await screen.findByRole("button", { name: "Inside" })
    await vi.waitFor(() => expect(document.activeElement).toBe(inside))
    const group = document.querySelector('[data-scope="toast"][data-part="group"]')
    await vi.waitFor(() =>
      expect(screen.getByRole("button", { name: "Page", hidden: true }).closest("[inert]")).not.toBeNull(),
    )
    expect(group?.closest("[inert]")).toBeNull()
    await userEvent.keyboard("{Alt>}t{/Alt}")
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(document.activeElement).toBe(inside)
  })

  test("an id cannot replace the region id that Alt+T looks for", async () => {
    const toaster = createToaster({ duration: 10_000 })
    // @ts-expect-error Toaster takes no id
    render(<Toaster toaster={toaster} id="mine" />)
    expect(region().id).not.toBe("mine")
    act(() => {
      toaster.create({ title: "Saved" })
    })
    await screen.findByRole("status", { name: "Saved" })
    await userEvent.keyboard("{Alt>}t{/Alt}")
    await vi.waitFor(() => expect(region().contains(document.activeElement)).toBe(true))
  })

  test("messages: region and close labels from the provider and the prop", async () => {
    const toaster = createToaster({ duration: 10_000 })
    const { rerender } = render(
      <ParleyProvider messages={{ toast: { region: "Oznámení", close: "Zavřít" } }}>
        <Toaster toaster={toaster} />
      </ParleyProvider>,
    )
    act(() => {
      toaster.create({ title: "Uloženo" })
    })
    await screen.findByRole("button", { name: "Zavřít" })
    expect(screen.getByRole("region", { name: "Oznámení (Alt+T)" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ toast: { region: "Oznámení", close: "Zavřít" } }}>
        <Toaster toaster={toaster} messages={{ region: "Zprávy" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("region", { name: "Zprávy (Alt+T)" })).toBeTruthy()
  })

  test("pass-through: className, rest props and ref on the region, which keeps its machine props", async () => {
    const toaster = createToaster({ duration: 10_000 })
    const ref = createRef<HTMLDivElement>()
    const onKeyDown = vi.fn()
    render(<Toaster toaster={toaster} ref={ref} className="mine" data-testid="t" onKeyDown={onKeyDown} />)
    const el = region()
    expect(ref.current).toBe(el)
    expect(el.className).toBe("parley-toaster mine")
    expect(el.dataset.testid).toBe("t")
    expect(el.getAttribute("aria-live")).toBe("polite")
    expect(el.dataset.part).toBe("group")
    act(() => {
      toaster.create({ title: "Saved" })
    })
    const close = await screen.findByRole("button", { name: "Close" })
    close.focus()
    await userEvent.keyboard("{Shift>}{/Shift}")
    expect(onKeyDown).toHaveBeenCalled()
  })

  test("axe with a toast shown", async () => {
    const { toaster } = setup()
    act(() => {
      toaster.create({ title: "Saved", description: "Stored.", action: { label: "Undo", onClick: () => {} } })
    })
    await screen.findByRole("status", { name: "Saved" })
    await expectNoAxeViolations()
  })
})
