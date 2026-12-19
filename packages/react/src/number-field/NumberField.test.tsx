import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { userEvent as realUser } from "vitest/browser"
import { Field } from "../field"
import { Form } from "../form"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { NumberField, type NumberFieldProps } from "."

function Days(props: Partial<NumberFieldProps>) {
  return (
    <>
      <button type="button">Before</button>
      <NumberField aria-label="Days" defaultValue={30} min={1} max={90} {...props} />
      <button type="button">After</button>
    </>
  )
}

const box = () => screen.getByRole("spinbutton") as HTMLInputElement
const expectValue = (text: string) => vi.waitFor(() => expect(box().value).toBe(text))

describe("NumberField", () => {
  test("a named spinbutton with value, min and max; buttons named from messages", () => {
    render(<Days />)
    const input = screen.getByRole("spinbutton", { name: "Days" })
    expect((input as HTMLInputElement).value).toBe("30")
    expect(input.getAttribute("aria-valuenow")).toBe("30")
    expect(input.getAttribute("aria-valuemin")).toBe("1")
    expect(input.getAttribute("aria-valuemax")).toBe("90")
    expect(input.getAttribute("inputmode")).toBe("decimal")
    expect(screen.getByRole("button", { name: "Increase" }).tabIndex).toBe(-1)
    expect(screen.getByRole("button", { name: "Decrease" }).tabIndex).toBe(-1)
    expect(input.closest(".parley-number-field")?.getAttribute("data-size")).toBe("md")
  })

  test("keyboard: Tab in, arrows ± step, Page ± 10 steps, Home/End, Tab skips the buttons", async () => {
    const onValueChange = vi.fn()
    render(<Days onValueChange={onValueChange} />)
    screen.getByRole("button", { name: "Before" }).focus()
    await realUser.tab()
    expect(document.activeElement).toBe(box())
    await realUser.keyboard("{ArrowUp}")
    await expectValue("31")
    await realUser.keyboard("{ArrowDown}{ArrowDown}")
    await expectValue("29")
    await realUser.keyboard("{PageUp}")
    await expectValue("39")
    await realUser.keyboard("{PageDown}{PageDown}")
    await expectValue("19")
    await realUser.keyboard("{Home}")
    await expectValue("1")
    await realUser.keyboard("{ArrowDown}{PageDown}")
    await expectValue("1")
    await realUser.keyboard("{End}")
    await expectValue("90")
    await realUser.keyboard("{PageUp}")
    await expectValue("90")
    expect(onValueChange).toHaveBeenLastCalledWith(90)
    await realUser.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }))
  })

  test("step: arrows and Page use it", async () => {
    render(<Days step={0.5} defaultValue={1} />)
    box().focus()
    await realUser.keyboard("{ArrowUp}")
    await expectValue("1.5")
    await realUser.keyboard("{PageUp}")
    await expectValue("6.5")
  })

  test("empty and optional with min and max is not invalid; out of range is", async () => {
    render(<NumberField aria-label="Days" min={1} max={90} />)
    const control = box().closest("[data-part='control']")!
    expect(box().hasAttribute("aria-invalid")).toBe(false)
    expect(control.hasAttribute("data-invalid")).toBe(false)
    expect(control.hasAttribute("aria-invalid")).toBe(false)
    await realUser.type(box(), "150")
    await vi.waitFor(() => expect(box().getAttribute("aria-invalid")).toBe("true"))
    expect(control.hasAttribute("data-invalid")).toBe(true)
  })

  test("out of range is not clamped on blur: it stays, invalid, until fixed; empty stays empty", async () => {
    const onValueChange = vi.fn()
    render(<Days onValueChange={onValueChange} />)
    await realUser.clear(box())
    await realUser.type(box(), "150")
    expect(box().getAttribute("aria-invalid")).toBe("true")
    await realUser.tab()
    await new Promise((r) => setTimeout(r, 50))
    expect(box().value).toBe("150")
    expect(box().getAttribute("aria-invalid")).toBe("true")
    expect(box().validationMessage).toBe("Enter 90 or less")
    await realUser.clear(box())
    await realUser.type(box(), "0")
    await realUser.tab()
    await new Promise((r) => setTimeout(r, 50))
    expect(box().value).toBe("0")
    expect(box().validationMessage).toBe("Enter 1 or more")
    await realUser.clear(box())
    await realUser.type(box(), "45")
    await realUser.tab()
    expect(box().hasAttribute("aria-invalid")).toBe(false)
    expect(box().validationMessage).toBe("")
    await realUser.clear(box())
    await realUser.tab()
    await expectValue("")
    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })

  test("typing over max and clicking submit blocks the submit, shows the error and keeps the typed value", async () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    render(
      <Form onSubmit={onSubmit}>
        <Field.Root>
          <Field.Label>Count</Field.Label>
          <NumberField name="n" max={10} />
          <Field.Error />
        </Field.Root>
        <button type="submit">Send</button>
      </Form>,
    )
    await realUser.type(box(), "500")
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(box()).toHaveAccessibleDescription("Enter 10 or less")
    expect(box().value).toBe("500")
  })

  test("Enter with a value over max blocks a Form submit and shows the error; under min too", async () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    render(
      <Form onSubmit={onSubmit}>
        <Field.Root>
          <Field.Label>Count</Field.Label>
          <NumberField name="n" min={2} max={10} />
          <Field.Error />
        </Field.Root>
      </Form>,
    )
    await realUser.type(box(), "500{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
    expect(box()).toHaveAccessibleDescription("Enter 10 or less")
    await realUser.clear(box())
    await realUser.type(box(), "1{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
    expect(box()).toHaveAccessibleDescription("Enter 2 or more")
    await realUser.clear(box())
    await realUser.type(box(), "7{Enter}")
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  test("readOnly: arrows and Page keys do not change the value", async () => {
    const onValueChange = vi.fn()
    render(<Days readOnly onValueChange={onValueChange} />)
    box().focus()
    await realUser.keyboard("{PageUp}{PageDown}{ArrowUp}")
    await new Promise((r) => setTimeout(r, 50))
    expect(box().value).toBe("30")
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test("form: the hidden input joins a form by id from outside it", () => {
    render(
      <>
        <form id="trip" data-testid="trip" />
        <NumberField aria-label="Days" name="days" defaultValue={30} form="trip" />
      </>,
    )
    expect(new FormData(screen.getByTestId("trip") as HTMLFormElement).get("days")).toBe("30")
  })

  test("letters are rejected while typing", async () => {
    render(<Days />)
    await realUser.clear(box())
    await realUser.type(box(), "4a2")
    await expectValue("42")
  })

  test("buttons step the value and disable at the limits", async () => {
    render(<Days defaultValue={89} />)
    const increase = screen.getByRole("button", { name: "Increase" })
    await userEvent.click(increase)
    await expectValue("90")
    expect(increase).toBeDisabled()
    await userEvent.click(screen.getByRole("button", { name: "Decrease" }))
    await expectValue("89")
    expect(increase).not.toBeDisabled()
  })

  test("locale: cs formats with a decimal comma and accepts it; the form gets a plain number", async () => {
    const onValueChange = vi.fn()
    render(
      <ParleyProvider locale="cs">
        <form aria-label="f">
          <NumberField aria-label="Cena" name="price" defaultValue={1234.5} onValueChange={onValueChange} />
        </form>
      </ParleyProvider>,
    )
    const expected = new Intl.NumberFormat("cs").format(1234.5)
    await expectValue(expected)
    const form = screen.getByRole("form") as HTMLFormElement
    expect(new FormData(form).get("price")).toBe("1234.5")
    await realUser.clear(box())
    await realUser.type(box(), "2,5")
    expect(onValueChange).toHaveBeenLastCalledWith(2.5)
    expect(new FormData(form).get("price")).toBe("2.5")
    expect([...new FormData(form).keys()]).toEqual(["price"])
  })

  test("formatOptions: currency", async () => {
    render(
      <NumberField
        aria-label="Fee"
        defaultValue={12}
        formatOptions={{ style: "currency", currency: "EUR" }}
      />,
    )
    await expectValue(new Intl.NumberFormat("en", { style: "currency", currency: "EUR" }).format(12))
  })

  test("inside Field: an own aria-describedby comes first and keeps the Field's description", () => {
    render(
      <>
        <p id="extra">Between 1 and 90.</p>
        <Field.Root>
          <Field.Label>Days</Field.Label>
          <NumberField aria-describedby="extra" />
          <Field.Description>Older chats are deleted.</Field.Description>
        </Field.Root>
      </>,
    )
    expect(screen.getByRole("spinbutton", { name: "Days" })).toHaveAccessibleDescription(
      "Between 1 and 90. Older chats are deleted.",
    )
  })

  test("inside Field: label, description, invalid, required and disabled", () => {
    const { rerender } = render(
      <Field.Root invalid required>
        <Field.Label>Keep history (days)</Field.Label>
        <NumberField defaultValue={30} />
        <Field.Description>Older chats are deleted.</Field.Description>
        <Field.Error>Pick at most 90.</Field.Error>
      </Field.Root>,
    )
    const input = screen.getByRole("spinbutton", { name: /Keep history \(days\)/ })
    expect(input).toHaveAccessibleDescription("Older chats are deleted. Pick at most 90.")
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(input).toBeRequired()
    rerender(
      <Field.Root disabled>
        <Field.Label>Keep history (days)</Field.Label>
        <NumberField defaultValue={30} />
      </Field.Root>,
    )
    expect(screen.getByRole("spinbutton")).toBeDisabled()
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled()
  })

  test("invalid: the prop sets aria-invalid and data-invalid and wins over the Field and the range; otherwise the Field decides", () => {
    const root = () => box().closest(".parley-number-field")!
    const { rerender } = render(<Days invalid />)
    expect(box().getAttribute("aria-invalid")).toBe("true")
    expect(root().hasAttribute("data-invalid")).toBe(true)
    rerender(
      <Field.Root invalid>
        <Field.Label>Days</Field.Label>
        <NumberField defaultValue={30} />
      </Field.Root>,
    )
    expect(box().getAttribute("aria-invalid")).toBe("true")
    rerender(
      <Field.Root invalid>
        <Field.Label>Days</Field.Label>
        <NumberField defaultValue={300} max={90} invalid={false} />
      </Field.Root>,
    )
    expect(box().hasAttribute("aria-invalid")).toBe(false)
    expect(root().hasAttribute("data-invalid")).toBe(false)
  })

  test("controlled: follows value, reports changes, null is empty", async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Days value={5} onValueChange={onValueChange} />)
    box().focus()
    await realUser.keyboard("{ArrowUp}")
    expect(onValueChange).toHaveBeenCalledWith(6)
    rerender(<Days value={70} onValueChange={onValueChange} />)
    await expectValue("70")
    rerender(<Days value={null} onValueChange={onValueChange} />)
    await expectValue("")
  })

  test("controlled through state: typing a decimal is not interrupted", async () => {
    function Controlled() {
      const [value, setValue] = useState<number | null>(1)
      return (
        <>
          <NumberField aria-label="Amount" value={value} onValueChange={setValue} />
          <output>{String(value)}</output>
        </>
      )
    }
    render(<Controlled />)
    await realUser.clear(box())
    await realUser.type(box(), "2.75")
    await expectValue("2.75")
    expect(screen.getByRole("status").textContent).toBe("2.75")
  })

  test("messages: the prop and the provider rename the buttons", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ numberField: { increment: "Více", decrement: "Méně" } }}>
        <Days />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Více" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ numberField: { increment: "Více", decrement: "Méně" } }}>
        <Days messages={{ increment: "Přidat" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Přidat" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Méně" })).toBeTruthy()
  })

  test("wrapper rule: style on the wrapper; aria-label and ref on the input", () => {
    const ref = createRef<HTMLInputElement>()
    render(<NumberField aria-label="Quantity" style={{ marginTop: "7px" }} ref={ref} />)
    const input = screen.getByRole("spinbutton", { name: "Quantity" })
    expect(ref.current).toBe(input)
    expect(input.style.marginTop).toBe("")
    const root = input.closest<HTMLElement>(".parley-number-field")
    expect(root?.style.marginTop).toBe("7px")
    expect(root?.hasAttribute("aria-label")).toBe(false)
  })

  test("pass-through: className on the wrapper, rest props, id and ref on the input", async () => {
    const ref = createRef<HTMLInputElement>()
    render(
      <NumberField
        ref={ref}
        aria-label="Qty"
        id="qty"
        className="mine"
        data-testid="input"
        placeholder="0"
        size="lg"
      />,
    )
    const input = screen.getByTestId("input")
    expect(ref.current).toBe(input)
    expect(input.id).toBe("qty")
    expect(input.getAttribute("placeholder")).toBe("0")
    const root = input.closest(".parley-number-field") as HTMLElement
    expect(root.className).toBe("parley-number-field mine")
    expect(root.dataset.size).toBe("lg")
    input.focus()
    await realUser.keyboard("{ArrowUp}")
    await vi.waitFor(() => expect((input as HTMLInputElement).value).toBe("1"))
  })

  test("buttons have a hit area of at least 24 px in every size", () => {
    render(
      <div>
        <NumberField aria-label="S" size="sm" />
        <NumberField aria-label="L" size="lg" />
      </div>,
    )
    for (const button of screen.getAllByRole("button")) {
      const rect = button.getBoundingClientRect()
      expect(rect.width).toBeGreaterThanOrEqual(24)
      expect(rect.height).toBeGreaterThanOrEqual(24)
    }
  })

  test("axe: default, at the max, empty, invalid Field, disabled, focused", async () => {
    render(
      <div>
        <Days />
        <NumberField aria-label="Max" max={5} defaultValue={5} />
        <NumberField aria-label="Empty" />
        <Field.Root invalid>
          <Field.Label>Count</Field.Label>
          <NumberField defaultValue={3} />
          <Field.Error>Too many.</Field.Error>
        </Field.Root>
        <NumberField aria-label="Off" disabled defaultValue={2} />
      </div>,
    )
    await expectNoAxeViolations()
    screen.getByRole("spinbutton", { name: "Days" }).focus()
    await realUser.keyboard("{ArrowUp}")
    await expectNoAxeViolations()
  })
})
