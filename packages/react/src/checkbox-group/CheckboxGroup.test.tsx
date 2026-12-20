import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Checkbox } from "../checkbox"
import { Field } from "../field"
import { expectNoAxeViolations } from "../test/axe"
import { CheckboxGroup, type CheckboxGroupProps } from "."

function Toppings(props: Partial<CheckboxGroupProps>) {
  return (
    <CheckboxGroup legend="Toppings" name="toppings" {...props}>
      <Checkbox label="Cheese" value="cheese" />
      <Checkbox label="Ham" value="ham" />
      <Checkbox label="Olives" value="olives" />
    </CheckboxGroup>
  )
}

const box = (name: string) => screen.getByRole("checkbox", { name })

describe("CheckboxGroup", () => {
  test("a group named by its legend; items share the name", () => {
    render(<Toppings defaultValue={["ham"]} />)
    const group = screen.getByRole("group", { name: "Toppings" })
    expect(group.tagName).toBe("FIELDSET")
    expect(box("Ham")).toBeChecked()
    expect(box("Cheese")).not.toBeChecked()
    expect(box("Cheese").getAttribute("name")).toBe("toppings")
  })

  test("keyboard: Tab moves between items, Space toggles and reports the list", async () => {
    const onValueChange = vi.fn()
    render(<Toppings onValueChange={onValueChange} />)
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(box("Cheese"))
    await userEvent.keyboard(" ")
    expect(box("Cheese")).toBeChecked()
    expect(onValueChange).toHaveBeenLastCalledWith(["cheese"])
    await userEvent.tab()
    expect(document.activeElement).toBe(box("Ham"))
    await userEvent.keyboard(" ")
    expect(onValueChange).toHaveBeenLastCalledWith(["cheese", "ham"])
    await userEvent.keyboard(" ")
    expect(onValueChange).toHaveBeenLastCalledWith(["cheese"])
  })

  test("controlled: items follow the value prop", async () => {
    function Controlled() {
      const [value, setValue] = useState(["olives"])
      return <Toppings value={value} onValueChange={(v) => setValue(v.filter((x) => x !== "ham"))} />
    }
    render(<Controlled />)
    expect(box("Olives")).toBeChecked()
    await userEvent.click(box("Ham"))
    expect(box("Ham")).not.toBeChecked()
    await userEvent.click(box("Cheese"))
    expect(box("Cheese")).toBeChecked()
  })

  test("select all: mixed with some, selects all, clears all, skips disabled items", async () => {
    render(
      <CheckboxGroup legend="Toppings" selectAll="All toppings" defaultValue={["olives"]}>
        <Checkbox label="Cheese" value="cheese" />
        <Checkbox label="Ham" value="ham" />
        <Checkbox label="Olives" value="olives" disabled />
        <Checkbox label="Anchovies" value="anchovies" disabled />
      </CheckboxGroup>,
    )
    const all = box("All toppings")
    expect(all).toBePartiallyChecked()
    await userEvent.click(all)
    expect(box("Cheese")).toBeChecked()
    expect(box("Ham")).toBeChecked()
    expect(box("Anchovies")).not.toBeChecked()
    expect(all).toBePartiallyChecked()
    await userEvent.click(all)
    expect(box("Cheese")).not.toBeChecked()
    expect(box("Ham")).not.toBeChecked()
    expect(box("Olives")).toBeChecked()
    expect(all).toBePartiallyChecked()
  })

  test("select all is checked when every item is", async () => {
    render(<Toppings selectAll="All" defaultValue={["cheese", "ham"]} />)
    expect(box("All")).toBePartiallyChecked()
    await userEvent.click(box("Olives"))
    expect(box("All")).toBeChecked()
    await userEvent.click(box("All"))
    for (const name of ["All", "Cheese", "Ham", "Olives"]) expect(box(name)).not.toBeChecked()
  })

  test("select all: unchecked with none, mixed with some; it is not submitted", async () => {
    render(
      <form aria-label="Order">
        <Toppings selectAll="All" />
      </form>,
    )
    expect(box("All")).not.toBeChecked()
    expect(box("All")).not.toBePartiallyChecked()
    await userEvent.click(box("Cheese"))
    expect(box("All")).toBePartiallyChecked()
    expect(new FormData(screen.getByRole("form") as HTMLFormElement).getAll("toppings")).toEqual(["cheese"])
  })

  test("a form reset restores the default list", async () => {
    const onValueChange = vi.fn()
    render(
      <form aria-label="Order">
        <Toppings selectAll="All" defaultValue={["ham"]} onValueChange={onValueChange} />
        <button type="reset">Reset</button>
      </form>,
    )
    await userEvent.click(box("Cheese"))
    await userEvent.click(box("Ham"))
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(box("Ham")).toBeChecked()
    expect(box("Cheese")).not.toBeChecked()
    expect(box("All")).toBePartiallyChecked()
    await userEvent.click(box("Ham"))
    expect(onValueChange).toHaveBeenLastCalledWith([])
    expect(box("Ham")).not.toBeChecked()
  })

  test("controlled: a form reset reports the first list, and the items follow the prop when the parent keeps it", async () => {
    const onValueChange = vi.fn()
    const ui = (value: string[]) => (
      <form aria-label="Order">
        <Toppings value={value} onValueChange={onValueChange} />
        <button type="reset">Reset</button>
      </form>
    )
    const { rerender } = render(ui(["ham"]))
    rerender(ui(["cheese"]))
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(onValueChange).toHaveBeenLastCalledWith(["ham"])
    await vi.waitFor(() => expect(box("Cheese")).toBeChecked())
    expect(box("Ham")).not.toBeChecked()
  })

  test("disabled disables every item and select all, on the input itself and its data-disabled hook", () => {
    render(<Toppings disabled selectAll="All" />)
    for (const name of ["All", "Cheese", "Ham", "Olives"]) {
      expect(box(name)).toBeDisabled()
      expect(box(name).hasAttribute("disabled")).toBe(true)
      expect(box(name).closest("label")?.dataset.disabled).toBe("true")
    }
  })

  test("invalid: the prop marks the group and every item, select all included, and wins over the Field; otherwise the Field decides", () => {
    const group = () => screen.getByRole("group", { name: "Toppings" })
    const names = ["All", "Cheese", "Ham", "Olives"]
    const { rerender } = render(<Toppings selectAll="All" invalid />)
    expect(group().dataset.invalid).toBe("true")
    for (const name of names) {
      expect(box(name).getAttribute("aria-invalid")).toBe("true")
      expect(box(name).closest("label")?.dataset.invalid).toBe("true")
    }
    rerender(
      <Field.Root invalid>
        <Toppings selectAll="All" />
      </Field.Root>,
    )
    expect(group().dataset.invalid).toBe("true")
    for (const name of names) expect(box(name).getAttribute("aria-invalid")).toBe("true")
    rerender(
      <Field.Root invalid>
        <Toppings selectAll="All" invalid={false} />
      </Field.Root>,
    )
    expect(group().hasAttribute("data-invalid")).toBe(false)
    for (const name of names) expect(box(name).hasAttribute("aria-invalid")).toBe(false)
  })

  test("inside Field.Root: disabled falls back to the field, select all included; an explicit prop wins", () => {
    const names = ["All", "Cheese", "Ham", "Olives"]
    const { rerender } = render(
      <Field.Root disabled>
        <Toppings selectAll="All" />
      </Field.Root>,
    )
    const group = screen.getByRole("group", { name: "Toppings" })
    expect(group.dataset.disabled).toBe("true")
    for (const name of names) {
      expect(box(name)).toBeDisabled()
      expect(box(name).closest("label")?.dataset.disabled).toBe("true")
    }
    rerender(
      <Field.Root disabled>
        <Toppings selectAll="All" disabled={false} />
      </Field.Root>,
    )
    expect(group.hasAttribute("data-disabled")).toBe(false)
    for (const name of names) {
      expect(box(name)).toBeEnabled()
      expect(box(name).closest("label")?.hasAttribute("data-disabled")).toBe(false)
    }
  })

  test("inside Field.Root: the group carries the field's description and error; no item or select all takes the field id; invalid still reaches the items through the group", () => {
    const { container } = render(
      <Field.Root invalid>
        <Toppings selectAll="All toppings" />
        <Field.Description>Pick at least one.</Field.Description>
        <Field.Error>Choose a topping.</Field.Error>
      </Field.Root>,
    )
    const group = screen.getByRole("group", { name: "Toppings" })
    expect(group).toHaveAccessibleDescription("Pick at least one. Choose a topping.")
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const name of ["All toppings", "Cheese", "Ham", "Olives"]) {
      const item = box(name) as HTMLInputElement
      expect(item.getAttribute("aria-describedby")).toBeNull()
      expect(item.getAttribute("aria-invalid")).toBe("true")
      expect(item.required).toBe(false)
    }
    expect(screen.getByText("Pick at least one.").id).not.toBe("")
  })

  test("pass-through: className, rest props and ref on the fieldset", () => {
    const ref = createRef<HTMLFieldSetElement>()
    render(<Toppings ref={ref} className="mine" data-testid="g" aria-describedby="hint" />)
    const group = screen.getByTestId("g")
    expect(ref.current).toBe(group)
    expect(group.className).toBe("parley-checkbox-group mine")
    expect(group.getAttribute("aria-describedby")).toBe("hint")
  })

  test("axe: none, some and all checked, disabled, invalid", async () => {
    render(
      <div>
        <Toppings selectAll="All one" />
        <Toppings selectAll="All two" legend="Two" defaultValue={["ham"]} />
        <Toppings selectAll="All three" legend="Three" defaultValue={["cheese", "ham", "olives"]} />
        <Toppings legend="Four" disabled />
        <Toppings selectAll="All five" legend="Five" invalid />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
