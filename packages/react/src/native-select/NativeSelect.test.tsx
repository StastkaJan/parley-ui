import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Field } from "../field"
import { expectNoAxeViolations } from "../test/axe"
import { NativeSelect } from "."

const options = (
  <>
    <option value="cz">Czechia</option>
    <optgroup label="Neighbours">
      <option value="sk">Slovakia</option>
      <option value="pl">Poland</option>
    </optgroup>
  </>
)

describe("NativeSelect", () => {
  test("a native select with its name and options", () => {
    render(<NativeSelect aria-label="Country">{options}</NativeSelect>)
    const select = screen.getByRole("combobox", { name: "Country" })
    expect(select.tagName).toBe("SELECT")
    expect(screen.getAllByRole("option")).toHaveLength(3)
    expect(screen.getByRole("group", { name: "Neighbours" })).toBeTruthy()
    expect(select.parentElement!.dataset.size).toBe("md")
  })

  test("keyboard: Tab focuses it, choosing an option updates the value (uncontrolled) and calls onChange", async () => {
    const onChange = vi.fn()
    render(
      <NativeSelect aria-label="Country" defaultValue="cz" onChange={onChange}>
        {options}
      </NativeSelect>,
    )
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    const select = screen.getByRole("combobox") as HTMLSelectElement
    expect(document.activeElement).toBe(select)
    expect(select.value).toBe("cz")
    await userEvent.selectOptions(select, "pl")
    expect(select.value).toBe("pl")
    expect(onChange).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(select)
  })

  test("controlled", async () => {
    function Controlled() {
      const [value, setValue] = useState("cz")
      return (
        <>
          <NativeSelect aria-label="Country" value={value} onChange={(e) => setValue(e.target.value)}>
            {options}
          </NativeSelect>
          <output>{value}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.selectOptions(screen.getByRole("combobox"), "sk")
    expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe("sk")
    expect(screen.getByRole("status").textContent).toBe("sk")
  })

  test("takes id, description, invalid, required and disabled from Field; its own id wins and the label follows it", () => {
    const { rerender } = render(
      <Field.Root controlId="c" invalid required disabled>
        <Field.Label>Country</Field.Label>
        <NativeSelect>{options}</NativeSelect>
        <Field.Description>Where you live</Field.Description>
      </Field.Root>,
    )
    const select = screen.getByRole("combobox", { name: /^Country/ })
    expect(select.id).toBe("c")
    expect(select).toHaveAccessibleDescription("Where you live")
    expect(select.getAttribute("aria-invalid")).toBe("true")
    expect(select).toBeRequired()
    expect(select).toBeDisabled()
    expect(select.parentElement!.dataset.disabled).toBe("true")
    rerender(
      <Field.Root controlId="c">
        <Field.Label>Country</Field.Label>
        <NativeSelect id="own">{options}</NativeSelect>
        <Field.Description>Where you live</Field.Description>
      </Field.Root>,
    )
    expect(screen.getByRole("combobox", { name: /^Country/ }).id).toBe("own")
    expect(screen.getByRole("combobox")).toHaveAccessibleDescription("Where you live")
  })

  test("wrapper rule: style on the wrapper; aria-label and ref on the select", () => {
    const ref = createRef<HTMLSelectElement>()
    render(
      <NativeSelect aria-label="Size" style={{ marginTop: "7px" }} ref={ref}>
        <option>S</option>
      </NativeSelect>,
    )
    const select = screen.getByRole("combobox", { name: "Size" })
    expect(ref.current).toBe(select)
    expect(select.style.marginTop).toBe("")
    expect(select.parentElement?.style.marginTop).toBe("7px")
    expect(select.parentElement?.hasAttribute("aria-label")).toBe(false)
  })

  test("pass-through: className on the wrapper, rest props and ref on the select", () => {
    const ref = createRef<HTMLSelectElement>()
    render(
      <NativeSelect ref={ref} className="mine" aria-label="Country" name="country" size="lg">
        {options}
      </NativeSelect>,
    )
    const select = screen.getByRole("combobox")
    expect(ref.current).toBe(select)
    expect(select.getAttribute("name")).toBe("country")
    expect(select.className).toBe("")
    const root = select.parentElement!
    expect(root.className).toBe("parley-native-select mine")
    expect(root.dataset.size).toBe("lg")
  })

  test("axe: default, invalid, disabled", async () => {
    render(
      <div>
        <NativeSelect aria-label="One">{options}</NativeSelect>
        <NativeSelect aria-label="Two" aria-invalid>
          {options}
        </NativeSelect>
        <NativeSelect aria-label="Three" disabled>
          {options}
        </NativeSelect>
      </div>,
    )
    await expectNoAxeViolations()
  })
})
