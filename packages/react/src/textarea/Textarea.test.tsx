import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Field } from "../field"
import { expectNoAxeViolations } from "../test/axe"
import { Textarea } from "."

describe("Textarea", () => {
  test("a native textarea with its name; md and vertical by default", () => {
    render(<Textarea aria-label="Message" />)
    const textarea = screen.getByRole("textbox", { name: "Message" })
    expect(textarea.tagName).toBe("TEXTAREA")
    expect(textarea.dataset.size).toBe("md")
    expect(textarea.dataset.resize).toBe("vertical")
    expect(getComputedStyle(textarea).resize).toBe("block")
  })

  test("resize none turns off the drag handle", () => {
    render(<Textarea aria-label="Message" resize="none" size="lg" />)
    const textarea = screen.getByRole("textbox")
    expect(textarea.dataset.size).toBe("lg")
    expect(getComputedStyle(textarea).resize).toBe("none")
  })

  test("keyboard: Tab focuses it, Enter adds a line (uncontrolled), Tab leaves", async () => {
    const onChange = vi.fn()
    render(
      <>
        <Textarea aria-label="Message" defaultValue="" onChange={onChange} />
        <button type="button">Next</button>
      </>,
    )
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement
    expect(document.activeElement).toBe(textarea)
    await userEvent.keyboard("a{Enter}b")
    expect(textarea.value).toBe("a\nb")
    expect(onChange).toHaveBeenCalledTimes(3)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button"))
  })

  test("controlled", async () => {
    function Controlled() {
      const [value, setValue] = useState("")
      return (
        <>
          <Textarea
            aria-label="Message"
            value={value}
            onChange={(e) => setValue(e.target.value.toUpperCase())}
          />
          <output>{value}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.type(screen.getByRole("textbox"), "ab")
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("AB")
    expect(screen.getByRole("status").textContent).toBe("AB")
  })

  test("takes id, description, invalid, required and disabled from Field; its own id wins and the label follows it", () => {
    const { rerender } = render(
      <Field.Root controlId="f" invalid required disabled>
        <Field.Label>Message</Field.Label>
        <Textarea />
        <Field.Description>Hint</Field.Description>
      </Field.Root>,
    )
    const textarea = screen.getByRole("textbox", { name: "Message" })
    expect(textarea.id).toBe("f")
    expect(textarea).toHaveAccessibleDescription("Hint")
    expect(textarea.getAttribute("aria-invalid")).toBe("true")
    expect(textarea).toBeRequired()
    expect(textarea).toBeDisabled()
    rerender(
      <Field.Root controlId="f">
        <Field.Label>Message</Field.Label>
        <Textarea id="own" />
        <Field.Description>Hint</Field.Description>
      </Field.Root>,
    )
    expect(screen.getByRole("textbox", { name: "Message" }).id).toBe("own")
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Hint")
  })

  test("pass-through", () => {
    const ref = createRef<HTMLTextAreaElement>()
    render(<Textarea ref={ref} className="mine" aria-label="Message" rows={5} />)
    const textarea = screen.getByRole("textbox")
    expect(ref.current).toBe(textarea)
    expect(textarea.className).toBe("parley-textarea mine")
    expect(textarea.getAttribute("rows")).toBe("5")
  })

  test("axe: default, invalid, disabled", async () => {
    render(
      <div>
        <Textarea aria-label="One" />
        <Textarea aria-label="Two" aria-invalid />
        <Textarea aria-label="Three" disabled />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
