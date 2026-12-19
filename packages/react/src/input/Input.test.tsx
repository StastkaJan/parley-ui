import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Field } from "../field"
import { expectNoAxeViolations } from "../test/axe"
import { Input } from "."

describe("Input", () => {
  test("a text input by default; type is passed through", () => {
    const { rerender } = render(<Input aria-label="Name" />)
    expect(screen.getByRole("textbox", { name: "Name" }).getAttribute("type")).toBe("text")
    rerender(<Input aria-label="Search" type="search" />)
    expect(screen.getByRole("searchbox", { name: "Search" })).toBeTruthy()
  })

  test("keyboard: Tab focuses it, typing updates the value (uncontrolled) and calls onChange", async () => {
    const onChange = vi.fn()
    render(<Input aria-label="Name" defaultValue="" onChange={onChange} />)
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    const input = screen.getByRole("textbox") as HTMLInputElement
    expect(document.activeElement).toBe(input)
    await userEvent.keyboard("bc")
    expect(input.value).toBe("bc")
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  test("controlled", async () => {
    function Controlled() {
      const [value, setValue] = useState("")
      return (
        <>
          <Input aria-label="Name" value={value} onChange={(e) => setValue(e.target.value.toUpperCase())} />
          <output>{value}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.type(screen.getByRole("textbox"), "ab")
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("AB")
    expect(screen.getByRole("status").textContent).toBe("AB")
  })

  test("takes id and description from Field; its own id wins and the label and description follow it", () => {
    const { rerender } = render(
      <Field.Root controlId="f">
        <Field.Label>Name</Field.Label>
        <Input />
        <Field.Description>Hint</Field.Description>
      </Field.Root>,
    )
    expect(screen.getByRole("textbox", { name: "Name" }).id).toBe("f")
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Hint")
    rerender(
      <Field.Root controlId="f">
        <Field.Label>Name</Field.Label>
        <Input id="own" />
        <Field.Description>Hint</Field.Description>
      </Field.Root>,
    )
    expect(screen.getByRole("textbox", { name: "Name" }).id).toBe("own")
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Hint")
  })

  test("pass-through", () => {
    const ref = createRef<HTMLInputElement>()
    render(<Input ref={ref} className="mine" aria-label="Name" autoComplete="name" />)
    const input = screen.getByRole("textbox")
    expect(ref.current).toBe(input)
    expect(input.className).toBe("parley-input mine")
    expect(input.getAttribute("autocomplete")).toBe("name")
  })

  test("axe: default, invalid, disabled", async () => {
    render(
      <div>
        <Input aria-label="One" />
        <Input aria-label="Two" aria-invalid />
        <Input aria-label="Three" disabled />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
