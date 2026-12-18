import { act, render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { createToaster, Toaster } from "."

const setup = (options?: Parameters<typeof createToaster>[0]) => {
  const toaster = createToaster({ duration: 10_000, ...options })
  const view = render(<Toaster toaster={toaster} />)
  return { toaster, ...view }
}
const region = () => screen.getByRole("region", { name: "Notifications" })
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
    expect(screen.getByRole("region", { name: "Oznámení" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ toast: { region: "Oznámení", close: "Zavřít" } }}>
        <Toaster toaster={toaster} messages={{ region: "Zprávy" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("region", { name: "Zprávy" })).toBeTruthy()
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
