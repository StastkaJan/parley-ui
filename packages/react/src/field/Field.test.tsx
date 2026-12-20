import { render, screen } from "@testing-library/react"
import { createRef } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, test, vi } from "vitest"
import { Input } from "../input"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Field, useField } from "."

function Example(props: { invalid?: boolean; required?: boolean; disabled?: boolean }) {
  return (
    <Field.Root {...props}>
      <Field.Label>Email</Field.Label>
      <Input type="email" />
      <Field.Description>We never share it.</Field.Description>
      <Field.Error>Enter a valid email.</Field.Error>
    </Field.Root>
  )
}

describe("Field", () => {
  test("the label names the control; the description describes it", () => {
    render(<Example />)
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toHaveAccessibleDescription("We never share it.")
    expect(input.getAttribute("aria-invalid")).toBeNull()
    expect(screen.queryByText("Enter a valid email.")).toBeNull()
  })

  test("invalid: shows the error, adds it to the description and sets aria-invalid", () => {
    render(<Example invalid />)
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(input).toHaveAccessibleDescription("We never share it. Enter a valid email.")
  })

  test("describedby only lists parts that exist", () => {
    render(
      <Field.Root>
        <Field.Label>Name</Field.Label>
        <Input />
      </Field.Root>,
    )
    expect(screen.getByRole("textbox").getAttribute("aria-describedby")).toBeNull()
  })

  test("required: native required on the control, the mark is hidden from screen readers", () => {
    render(<Example required />)
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toBeRequired()
    expect(screen.getByText("*").getAttribute("aria-hidden")).toBe("true")
  })

  test("disabled reaches the control", () => {
    render(<Example disabled />)
    expect(screen.getByRole("textbox")).toBeDisabled()
  })

  test("clicking the label focuses the control", () => {
    render(<Example />)
    screen.getByText("Email").click()
    expect(document.activeElement).toBe(screen.getByRole("textbox"))
  })

  test("controlId overrides the generated id; explicit control props win", () => {
    render(
      <Field.Root controlId="email" invalid>
        <Field.Label>Email</Field.Label>
        <Input aria-invalid={false} />
      </Field.Root>,
    )
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input.id).toBe("email")
    expect(input.getAttribute("aria-invalid")).toBe("false")
  })

  test("an explicit aria-describedby on the control joins the Field's ids first, without duplicates", () => {
    function Described({ describedBy }: { describedBy: string }) {
      return (
        <>
          <p id="extra">Used for receipts.</p>
          <Field.Root invalid>
            <Field.Label>Email</Field.Label>
            <Input type="email" aria-describedby={describedBy} />
            <Field.Description>We never share it.</Field.Description>
            <Field.Error>Enter a valid email.</Field.Error>
          </Field.Root>
        </>
      )
    }
    const { rerender } = render(<Described describedBy="extra" />)
    const input = screen.getByRole("textbox")
    const descriptionId = screen.getByText("We never share it.").id
    const errorId = screen.getByText("Enter a valid email.").id
    expect(input.getAttribute("aria-describedby")).toBe(`extra ${descriptionId} ${errorId}`)
    expect(input).toHaveAccessibleDescription("Used for receipts. We never share it. Enter a valid email.")
    rerender(<Described describedBy={`${descriptionId} extra`} />)
    expect(input.getAttribute("aria-describedby")).toBe(`${descriptionId} extra ${errorId}`)
  })

  test("the control's own id becomes the label's target", () => {
    render(
      <Field.Root controlId="generated">
        <Field.Label>Email</Field.Label>
        <Input id="email" />
      </Field.Root>,
    )
    expect(screen.getByText("Email").getAttribute("for")).toBe("email")
    expect(screen.getByRole("textbox", { name: "Email" }).id).toBe("email")
  })

  test("server HTML: a control with its own id is named by the label through aria-labelledby", () => {
    const container = document.createElement("div")
    container.innerHTML = renderToString(
      <Field.Root required>
        <Field.Label>Email</Field.Label>
        <Input id="email" />
      </Field.Root>,
    )
    document.body.append(container)
    try {
      const input = container.querySelector("input")!
      const label = container.querySelector("label")!
      expect(label.getAttribute("for")).not.toBe("email")
      expect(input.getAttribute("aria-labelledby")).toBe(label.id)
      expect(input).toHaveAccessibleName("Email")
    } finally {
      container.remove()
    }
  })

  test("the label names the control once; an own aria-label replaces aria-labelledby", () => {
    render(
      <>
        <Field.Root>
          <Field.Label>Email</Field.Label>
          <Input />
        </Field.Root>
        <Field.Root>
          <Input aria-label="Search" />
        </Field.Root>
      </>,
    )
    const [email, search] = screen.getAllByRole("textbox")
    expect(email).toHaveAccessibleName("Email")
    expect(email!.getAttribute("aria-labelledby")).toBe(screen.getByText("Email").id)
    expect(search).toHaveAccessibleName("Search")
    expect(search!.hasAttribute("aria-labelledby")).toBe(false)
  })

  test("without Field.Label there is no aria-labelledby, so an outside label still names the control", () => {
    render(
      <>
        <label htmlFor="q">Query</label>
        <Field.Root>
          <Input id="q" />
        </Field.Root>
      </>,
    )
    expect(screen.getByRole("textbox")).toHaveAccessibleName("Query")
    expect(screen.getByRole("textbox").hasAttribute("aria-labelledby")).toBe(false)
  })

  test("unmounting the description drops it from aria-describedby", () => {
    function Toggleable({ hint }: { hint: boolean }) {
      return (
        <Field.Root>
          <Field.Label>Email</Field.Label>
          <Input />
          {hint && <Field.Description>We never share it.</Field.Description>}
        </Field.Root>
      )
    }
    const { rerender } = render(<Toggleable hint />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAccessibleDescription("We never share it.")
    rerender(<Toggleable hint={false} />)
    expect(input.getAttribute("aria-describedby")).toBeNull()
  })

  test("parts outside Field.Root throw a clear error", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Field.Label>x</Field.Label>)).toThrow("Field.Label must be used inside Field.Root")
    error.mockRestore()
  })

  test("useField returns nothing outside a Field", () => {
    function Probe() {
      return <output>{JSON.stringify(useField())}</output>
    }
    render(<Probe />)
    expect(screen.getByRole("status").textContent).toBe("{}")
  })

  test("pass-through on every part", () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Field.Root ref={ref} className="r" data-testid="root" invalid>
        <Field.Label className="l">Name</Field.Label>
        <Input />
        <Field.Description className="d">Hint</Field.Description>
        <Field.Error className="e">Bad</Field.Error>
      </Field.Root>,
    )
    expect(ref.current).toBe(screen.getByTestId("root"))
    expect(ref.current?.className).toBe("parley-field r")
    expect(screen.getByText("Name").className).toBe("parley-field-label l")
    expect(screen.getByText("Hint").className).toBe("parley-field-description d")
    expect(screen.getByText("Bad").className).toBe("parley-field-error e")
  })

  test("messages: the required mark comes from messages", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ field: { requiredMark: "(povinné)" } }}>
        <Example required />
      </ParleyProvider>,
    )
    expect(screen.getByText("(povinné)")).toBeTruthy()
    rerender(
      <Field.Root required>
        <Field.Label messages={{ requiredMark: "!" }}>Email</Field.Label>
        <Input />
      </Field.Root>,
    )
    expect(screen.getByText("!")).toBeTruthy()
  })

  test("axe: default, invalid, required, disabled", async () => {
    const { rerender } = render(<Example />)
    await expectNoAxeViolations()
    rerender(<Example invalid required />)
    await expectNoAxeViolations()
    rerender(<Example disabled />)
    await expectNoAxeViolations()
  })
})
