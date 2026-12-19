import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { expectNoAxeViolations } from "../test/axe"
import { Checkbox, type CheckedState } from "."

describe("Checkbox", () => {
  test("a native checkbox named by its label and described by its description", () => {
    render(<Checkbox label="Send me updates" description="About once a month." />)
    const box = screen.getByRole("checkbox", { name: "Send me updates" })
    expect(box.tagName).toBe("INPUT")
    expect(box).toHaveAccessibleDescription("About once a month.")
    expect(box).not.toBeChecked()
    expect(box.dataset.state).toBe("unchecked")
  })

  test("keyboard: Tab reaches it, Space toggles it", async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox label="Updates" onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole("checkbox")
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(box)
    await userEvent.keyboard(" ")
    expect(box).toBeChecked()
    expect(box.dataset.state).toBe("checked")
    expect(box.closest("label")?.dataset.state).toBe("checked")
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard(" ")
    expect(box).not.toBeChecked()
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
  })

  test("the whole row is the click target and at least 24px tall", async () => {
    render(<Checkbox label="Updates" description="Monthly" />)
    const row = screen.getByRole("checkbox").closest("label")!
    expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(24)
    await userEvent.click(screen.getByText("Monthly"))
    expect(screen.getByRole("checkbox")).toBeChecked()
  })

  test("controlled: follows the prop, not the click", async () => {
    const onCheckedChange = vi.fn()
    const { rerender } = render(
      <Checkbox label="Updates" checked={false} onCheckedChange={onCheckedChange} />,
    )
    const box = screen.getByRole("checkbox")
    await userEvent.click(box)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(box).not.toBeChecked()
    rerender(<Checkbox label="Updates" checked onCheckedChange={onCheckedChange} />)
    expect(box).toBeChecked()
  })

  test("indeterminate: exposed as mixed, a click reports true", async () => {
    function Controlled() {
      const [checked, setChecked] = useState<CheckedState>("indeterminate")
      return <Checkbox label="All" checked={checked} onCheckedChange={setChecked} />
    }
    render(<Controlled />)
    const box = screen.getByRole("checkbox") as HTMLInputElement
    expect(box.indeterminate).toBe(true)
    expect(box).toBePartiallyChecked()
    expect(box.dataset.state).toBe("indeterminate")
    await userEvent.click(box)
    expect(box.indeterminate).toBe(false)
    expect(box).toBeChecked()
  })

  test("indeterminate stays when a controlled parent keeps it", async () => {
    render(<Checkbox label="All" checked="indeterminate" onCheckedChange={() => {}} />)
    const box = screen.getByRole("checkbox") as HTMLInputElement
    await userEvent.click(box)
    expect(box.indeterminate).toBe(true)
    expect(box).not.toBeChecked()
  })

  test("uncontrolled defaultChecked; submits name=value when checked", async () => {
    render(
      <form aria-label="Prefs">
        <Checkbox label="News" name="topics" value="news" defaultChecked />
        <Checkbox label="Offers" name="topics" value="offers" />
      </form>,
    )
    const form = screen.getByRole("form") as HTMLFormElement
    expect(new FormData(form).getAll("topics")).toEqual(["news"])
    await userEvent.click(screen.getByRole("checkbox", { name: "Offers" }))
    expect(new FormData(form).getAll("topics")).toEqual(["news", "offers"])
  })

  test("a form reset restores the default state, indeterminate included", async () => {
    const onCheckedChange = vi.fn()
    render(
      <form aria-label="Prefs">
        <Checkbox label="All" defaultChecked="indeterminate" onCheckedChange={onCheckedChange} />
        <button type="reset">Reset</button>
      </form>,
    )
    const box = screen.getByRole("checkbox") as HTMLInputElement
    await userEvent.click(box)
    expect(box).toBeChecked()
    expect(box.indeterminate).toBe(false)
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(box.indeterminate).toBe(true)
    expect(box.dataset.state).toBe("indeterminate")
    expect(onCheckedChange).toHaveBeenCalledTimes(2)
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
    await userEvent.click(box)
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    expect(box.dataset.state).toBe("checked")
  })

  test("controlled: a form reset reports the first value, and the DOM follows the prop when the parent keeps it", async () => {
    const onCheckedChange = vi.fn()
    const ui = (checked: boolean) => (
      <form aria-label="Prefs">
        <Checkbox label="News" checked={checked} onCheckedChange={onCheckedChange} />
        <button type="reset">Reset</button>
      </form>
    )
    const { rerender } = render(ui(false))
    rerender(ui(true))
    const box = screen.getByRole("checkbox")
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
    await vi.waitFor(() => expect(box).toBeChecked())
    expect(box.dataset.state).toBe("checked")
  })

  test("disabled and invalid", async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox label="Updates" disabled invalid onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole("checkbox")
    await userEvent.click(box)
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(box).toBeDisabled()
    expect(box).toBeInvalid()
  })

  test("pass-through: className on the label, rest props and ref on the input", () => {
    const ref = createRef<HTMLInputElement>()
    render(<Checkbox label="Updates" ref={ref} className="mine" data-testid="c" id="x" required />)
    const box = screen.getByTestId("c")
    expect(ref.current).toBe(box)
    expect(box.id).toBe("x")
    expect(box).toBeRequired()
    expect(box.closest("label")?.className).toBe("parley-checkbox mine")
  })

  test("axe: unchecked, checked, indeterminate, disabled, invalid, with description", async () => {
    render(
      <div>
        <Checkbox label="One" />
        <Checkbox label="Two" defaultChecked />
        <Checkbox label="Three" defaultChecked="indeterminate" />
        <Checkbox label="Four" disabled />
        <Checkbox label="Five" invalid />
        <Checkbox label="Six" description="Hint" />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
