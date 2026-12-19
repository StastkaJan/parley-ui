import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState, type ComponentProps } from "react"
import { describe, expect, test, vi } from "vitest"
import { Field } from "../field"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { PasswordInput } from "."

function Labelled(props: ComponentProps<typeof PasswordInput>) {
  return (
    <Field.Root>
      <Field.Label>Password</Field.Label>
      <PasswordInput {...props} />
    </Field.Root>
  )
}

const input = () => screen.getByLabelText(/^Password/, { selector: "input" }) as HTMLInputElement
const toggle = () => screen.getByRole("button", { name: "Show password" })

describe("PasswordInput", () => {
  test("a password input named by its label, and a toggle button that controls it", () => {
    render(<Labelled />)
    expect(input().type).toBe("password")
    expect(toggle().getAttribute("type")).toBe("button")
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
    expect(toggle().getAttribute("aria-controls")).toBe(input().id)
  })

  test("keyboard: Tab to the toggle, Enter and Space toggle, focus stays on the toggle", async () => {
    render(<Labelled defaultValue="secret" />)
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(input())
    await userEvent.tab()
    expect(document.activeElement).toBe(toggle())
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
    await userEvent.keyboard("{Enter}")
    expect(input().type).toBe("text")
    expect(toggle().getAttribute("aria-pressed")).toBe("true")
    expect(document.activeElement).toBe(toggle())
    await userEvent.keyboard(" ")
    expect(input().type).toBe("password")
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
    expect(document.activeElement).toBe(toggle())
    expect(input().value).toBe("secret")
  })

  test("pointer: clicking the toggle focuses it and keeps the value and caret", async () => {
    render(<Labelled defaultValue="secret" />)
    input().focus()
    input().setSelectionRange(2, 2)
    await userEvent.click(toggle())
    expect(document.activeElement).toBe(toggle())
    expect(input().type).toBe("text")
    expect(input().value).toBe("secret")
    expect(input().selectionStart).toBe(2)
  })

  test("uncontrolled: defaultVisible and onVisibleChange", async () => {
    const onVisibleChange = vi.fn()
    render(<Labelled defaultVisible onVisibleChange={onVisibleChange} />)
    expect(input().type).toBe("text")
    await userEvent.click(toggle())
    expect(input().type).toBe("password")
    expect(onVisibleChange).toHaveBeenCalledWith(false)
  })

  test("submitting the form hides the password again", async () => {
    const onVisibleChange = vi.fn()
    render(
      <form aria-label="Sign in" onSubmit={(e) => e.preventDefault()}>
        <Labelled onVisibleChange={onVisibleChange} />
        <button type="submit">Sign in</button>
      </form>,
    )
    await userEvent.click(toggle())
    expect(input().type).toBe("text")
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }))
    expect(input().type).toBe("password")
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
    expect(onVisibleChange).toHaveBeenLastCalledWith(false)
  })

  test("controlled: visible follows the prop", async () => {
    function Controlled() {
      const [visible, setVisible] = useState(false)
      return (
        <>
          <Labelled visible={visible} onVisibleChange={setVisible} />
          <output>{String(visible)}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(toggle())
    expect(input().type).toBe("text")
    expect(screen.getByRole("status").textContent).toBe("true")

    const { unmount } = render(<PasswordInput aria-label="Fixed" visible={false} />)
    await userEvent.click(screen.getAllByRole("button", { name: "Show password" })[1]!)
    expect((screen.getByLabelText("Fixed") as HTMLInputElement).type).toBe("password")
    unmount()
  })

  test("takes id, description, invalid, required and disabled from Field; its own id wins and the label follows it", () => {
    const { rerender } = render(
      <Field.Root controlId="pw" invalid required disabled>
        <Field.Label>Password</Field.Label>
        <PasswordInput />
        <Field.Description>At least 12 characters.</Field.Description>
      </Field.Root>,
    )
    expect(input().id).toBe("pw")
    expect(input()).toHaveAccessibleDescription("At least 12 characters.")
    expect(input().getAttribute("aria-invalid")).toBe("true")
    expect(input()).toBeRequired()
    expect(input()).toBeDisabled()
    expect(toggle()).toBeDisabled()
    rerender(
      <Field.Root controlId="pw">
        <Field.Label>Password</Field.Label>
        <PasswordInput id="own" />
        <Field.Description>At least 12 characters.</Field.Description>
      </Field.Root>,
    )
    expect(input().id).toBe("own")
    expect(input()).toHaveAccessibleName("Password")
    expect(input()).toHaveAccessibleDescription("At least 12 characters.")
    expect(toggle().getAttribute("aria-controls")).toBe("own")
  })

  test("wrapper rule: style on the wrapper; aria-label and ref on the input", () => {
    const ref = createRef<HTMLInputElement>()
    render(<PasswordInput aria-label="Secret" style={{ marginTop: "7px" }} ref={ref} />)
    const field = screen.getByLabelText("Secret", { selector: "input" })
    expect(ref.current).toBe(field)
    expect(field.style.marginTop).toBe("")
    const wrapper = field.closest<HTMLElement>(".parley-password-input")
    expect(wrapper?.style.marginTop).toBe("7px")
    expect(wrapper?.hasAttribute("aria-label")).toBe(false)
  })

  test("pass-through: className on the wrapper, rest props and ref on the input", () => {
    const ref = createRef<HTMLInputElement>()
    render(<PasswordInput ref={ref} className="mine" aria-label="Password" autoComplete="new-password" />)
    expect(ref.current).toBe(input())
    expect(input().getAttribute("autocomplete")).toBe("new-password")
    expect(input().getAttribute("spellcheck")).toBe("false")
    const root = input().parentElement!
    expect(root.className).toBe("parley-password-input mine")
    expect(root.dataset.part).toBe("root")
  })

  test("messages: the prop and the provider rename the toggle", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ passwordInput: { show: "Zobrazit heslo" } }}>
        <PasswordInput aria-label="Heslo" />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Zobrazit heslo" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ passwordInput: { show: "Zobrazit heslo" } }}>
        <PasswordInput aria-label="Heslo" messages={{ show: "Ukázat" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Ukázat" })).toBeTruthy()
  })

  test("the toggle meets the 24px minimum target in the smallest size", () => {
    render(<PasswordInput aria-label="Password" size="sm" />)
    const { width, height } = toggle().getBoundingClientRect()
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(24)
  })

  test("axe: hidden, shown, invalid, disabled", async () => {
    const { rerender } = render(<Labelled />)
    await expectNoAxeViolations()
    await userEvent.click(toggle())
    await expectNoAxeViolations()
    rerender(<Labelled aria-invalid />)
    await expectNoAxeViolations()
    rerender(<Labelled disabled />)
    await expectNoAxeViolations()
  })
})
