import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Field } from "../field"
import { expectNoAxeViolations } from "../test/axe"
import { RadioGroup, type RadioGroupRootProps } from "."

function Options(props: Partial<RadioGroupRootProps>) {
  return (
    <RadioGroup.Root legend="Response style" {...props}>
      <RadioGroup.Item value="short" label="Short" />
      <RadioGroup.Item value="balanced" label="Balanced" description="The default." />
      <RadioGroup.Item value="detailed" label="Detailed" />
    </RadioGroup.Root>
  )
}

function Style(props: Partial<RadioGroupRootProps>) {
  return (
    <>
      <button type="button">Before</button>
      <Options {...props} />
      <button type="button">After</button>
    </>
  )
}

const radio = (name: string) => screen.getByRole("radio", { name })

describe("RadioGroup", () => {
  test("a group named by its legend; radios share a generated name", () => {
    render(<Style />)
    const group = screen.getByRole("group", { name: "Response style" })
    expect(group.tagName).toBe("FIELDSET")
    const names = screen.getAllByRole("radio").map((r) => r.getAttribute("name"))
    expect(names[0]).toBeTruthy()
    expect(new Set(names).size).toBe(1)
    expect(radio("Balanced")).toHaveAccessibleDescription("The default.")
  })

  test("keyboard: Tab enters at the checked radio, arrows move and select, Tab leaves", async () => {
    const onValueChange = vi.fn()
    render(<Style defaultValue="balanced" onValueChange={onValueChange} />)
    screen.getByRole("button", { name: "Before" }).focus()
    expect(radio("Balanced")).toBeChecked()
    await userEvent.tab()
    expect(document.activeElement).toBe(radio("Balanced"))
    await userEvent.keyboard("{ArrowDown}")
    expect(document.activeElement).toBe(radio("Detailed"))
    expect(radio("Detailed")).toBeChecked()
    expect(onValueChange).toHaveBeenLastCalledWith("detailed")
    await userEvent.keyboard("{ArrowUp}")
    expect(document.activeElement).toBe(radio("Balanced"))
    expect(onValueChange).toHaveBeenLastCalledWith("balanced")
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }))
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(radio("Balanced"))
  })

  test("keyboard: with nothing checked Tab enters at the first radio and Space selects it", async () => {
    const onValueChange = vi.fn()
    render(<Style onValueChange={onValueChange} />)
    screen.getByRole("button", { name: "Before" }).focus()
    for (const r of screen.getAllByRole("radio")) expect(r).not.toBeChecked()
    await userEvent.tab()
    expect(document.activeElement).toBe(radio("Short"))
    expect(radio("Short")).not.toBeChecked()
    await userEvent.keyboard(" ")
    expect(radio("Short")).toBeChecked()
    expect(radio("Short").closest("label")?.dataset.state).toBe("checked")
    expect(onValueChange).toHaveBeenCalledWith("short")
  })

  test("controlled: follows the value prop", async () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>("short")
      return <Style value={value} onValueChange={(v) => v !== "detailed" && setValue(v)} />
    }
    render(<Controlled />)
    await userEvent.click(radio("Detailed"))
    expect(radio("Short")).toBeChecked()
    expect(radio("Detailed")).not.toBeChecked()
    await userEvent.click(radio("Balanced"))
    expect(radio("Balanced")).toBeChecked()
  })

  test("clicking the label text selects; disabled options and groups don't", async () => {
    render(
      <RadioGroup.Root legend="Size" defaultValue="m">
        <RadioGroup.Item value="s" label="Small" disabled />
        <RadioGroup.Item value="m" label="Medium" />
        <RadioGroup.Item value="l" label="Large" description="Ships later" />
      </RadioGroup.Root>,
    )
    await userEvent.click(screen.getByText("Ships later"))
    expect(radio("Large")).toBeChecked()
    await userEvent.click(radio("Small"))
    expect(radio("Small")).not.toBeChecked()
    expect(radio("Large").closest("label")!.getBoundingClientRect().height).toBeGreaterThanOrEqual(24)
  })

  test("required + empty fails validation; invalid marks the group and items; disabled disables all", () => {
    const { rerender } = render(<Style required name="style" />)
    expect(radio("Short")).toBeRequired()
    expect((radio("Short") as HTMLInputElement).checkValidity()).toBe(false)
    rerender(<Style invalid disabled aria-describedby="err" />)
    const group = screen.getByRole("group")
    expect(group.dataset.invalid).toBe("true")
    expect(group.getAttribute("aria-describedby")).toBe("err")
    expect(screen.getByRole("radio", { name: "Short" }).closest("label")?.dataset.invalid).toBe("true")
    for (const r of screen.getAllByRole("radio")) expect(r).toBeDisabled()
  })

  test("inside Field.Root: the legend names the group, the field's description and error describe it; radios take no field id", () => {
    const { container } = render(
      <Field.Root invalid>
        <Field.Description>Pick one.</Field.Description>
        <Options />
        <Field.Error>Choose a style.</Field.Error>
      </Field.Root>,
    )
    const group = screen.getByRole("group", { name: "Response style" })
    expect(group).toHaveAccessibleDescription("Pick one. Choose a style.")
    expect(group.dataset.invalid).toBe("true")
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(radio("Short").getAttribute("aria-describedby")).toBeNull()
    expect(radio("Short").closest("label")?.dataset.invalid).toBe("true")
    expect(radio("Balanced")).toHaveAccessibleDescription("The default.")
  })

  test("inside Field.Root: own aria-describedby ids come first, then the field's, without duplicates; invalid={false} wins", () => {
    function Described({ describedBy }: { describedBy: string }) {
      return (
        <>
          <p id="extra">Applies to new chats.</p>
          <Field.Root invalid>
            <Options aria-describedby={describedBy} invalid={false} />
            <Field.Description>Pick one.</Field.Description>
            <Field.Error>Choose a style.</Field.Error>
          </Field.Root>
        </>
      )
    }
    const { rerender } = render(<Described describedBy="extra" />)
    const group = screen.getByRole("group", { name: "Response style" })
    const descriptionId = screen.getByText("Pick one.").id
    const errorId = screen.getByText("Choose a style.").id
    expect(group.getAttribute("aria-describedby")).toBe(`extra ${descriptionId} ${errorId}`)
    expect(group).toHaveAccessibleDescription("Applies to new chats. Pick one. Choose a style.")
    expect(group.hasAttribute("data-invalid")).toBe(false)
    rerender(<Described describedBy={`${descriptionId} extra`} />)
    expect(group.getAttribute("aria-describedby")).toBe(`${descriptionId} extra ${errorId}`)
  })

  test("inside Field.Root: disabled and required fall back to the field; explicit props win", () => {
    const { rerender } = render(
      <Field.Root disabled required>
        <Options />
      </Field.Root>,
    )
    const group = screen.getByRole("group", { name: "Response style" })
    expect(group.dataset.disabled).toBe("true")
    for (const r of screen.getAllByRole("radio")) {
      expect(r).toBeDisabled()
      expect(r).toBeRequired()
    }
    rerender(
      <Field.Root disabled required>
        <Options disabled={false} required={false} />
      </Field.Root>,
    )
    expect(group.hasAttribute("data-disabled")).toBe(false)
    for (const r of screen.getAllByRole("radio")) {
      expect(r).toBeEnabled()
      expect(r).not.toBeRequired()
    }
  })

  test("submits the selected value under name", async () => {
    render(
      <form aria-label="Prefs">
        <Style name="style" defaultValue="short" />
      </form>,
    )
    await userEvent.click(radio("Detailed"))
    expect(new FormData(screen.getByRole("form") as HTMLFormElement).get("style")).toBe("detailed")
  })

  test("controlled value={null} clears the selection", async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Style value="short" onValueChange={onValueChange} />)
    expect(radio("Short")).toBeChecked()
    rerender(<Style value={null} onValueChange={onValueChange} />)
    for (const r of screen.getAllByRole("radio")) expect(r).not.toBeChecked()
    expect(radio("Short").dataset.state).toBe("unchecked")
    await userEvent.click(radio("Detailed"))
    expect(onValueChange).toHaveBeenLastCalledWith("detailed")
    expect(radio("Detailed")).not.toBeChecked()
  })

  test("a form reset restores the default value, and picking it again still reports", async () => {
    const onValueChange = vi.fn()
    render(
      <form aria-label="Prefs">
        <Style defaultValue="short" onValueChange={onValueChange} />
        <button type="reset">Reset</button>
      </form>,
    )
    await userEvent.click(radio("Detailed"))
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(onValueChange).toHaveBeenLastCalledWith("short")
    expect(radio("Short")).toBeChecked()
    expect(radio("Short").dataset.state).toBe("checked")
    expect(radio("Detailed").dataset.state).toBe("unchecked")
    await userEvent.click(radio("Detailed"))
    expect(radio("Detailed")).toBeChecked()
    expect(onValueChange).toHaveBeenLastCalledWith("detailed")
  })

  test("a form reset back to nothing selected reports null", async () => {
    const onValueChange = vi.fn()
    render(
      <form aria-label="Prefs">
        <Style onValueChange={onValueChange} />
        <button type="reset">Reset</button>
      </form>,
    )
    await userEvent.click(radio("Detailed"))
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(onValueChange).toHaveBeenLastCalledWith(null)
    for (const r of screen.getAllByRole("radio")) expect(r).not.toBeChecked()
  })

  test("controlled: a form reset reports the first value, and the radios follow the prop when the parent keeps it", async () => {
    const onValueChange = vi.fn()
    const ui = (value: string) => (
      <form aria-label="Prefs">
        <Style value={value} onValueChange={onValueChange} />
        <button type="reset">Reset</button>
      </form>
    )
    const { rerender } = render(ui("short"))
    rerender(ui("detailed"))
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(onValueChange).toHaveBeenLastCalledWith("short")
    await vi.waitFor(() => expect(radio("Detailed")).toBeChecked())
    expect(radio("Short")).not.toBeChecked()
  })

  test("an option whose value is an empty string is not selected by default", () => {
    render(
      <RadioGroup.Root legend="Gift wrap">
        <RadioGroup.Item value="" label="None" />
        <RadioGroup.Item value="paper" label="Paper" />
      </RadioGroup.Root>,
    )
    for (const r of screen.getAllByRole("radio")) expect(r).not.toBeChecked()
  })

  test("wrapper rule: Item style on the label; ref on the input, and an own aria-label replaces aria-labelledby", () => {
    const ref = createRef<HTMLInputElement>()
    render(
      <RadioGroup.Root legend="Size">
        <RadioGroup.Item value="s" label="S" aria-label="Small" style={{ marginTop: "7px" }} ref={ref} />
      </RadioGroup.Root>,
    )
    const radio = screen.getByRole("radio", { name: "Small" })
    expect(ref.current).toBe(radio)
    expect(radio.hasAttribute("aria-labelledby")).toBe(false)
    expect(radio.style.marginTop).toBe("")
    expect(radio.closest("label")?.style.marginTop).toBe("7px")
    expect(radio.closest("label")?.hasAttribute("aria-label")).toBe(false)
  })

  test("pass-through: Root on the fieldset; Item className on the label, rest and ref on the input", () => {
    const rootRef = createRef<HTMLFieldSetElement>()
    const itemRef = createRef<HTMLInputElement>()
    render(
      <RadioGroup.Root legend="Size" ref={rootRef} className="root" data-testid="root">
        <RadioGroup.Item value="s" label="Small" ref={itemRef} className="item" data-testid="item" />
      </RadioGroup.Root>,
    )
    expect(rootRef.current).toBe(screen.getByTestId("root"))
    expect(screen.getByTestId("root").className).toBe("parley-radio-group root")
    expect(itemRef.current).toBe(screen.getByTestId("item"))
    expect(screen.getByTestId("item").closest("label")?.className).toBe("parley-radio item")
  })

  test("Item outside Root throws", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<RadioGroup.Item value="x" label="X" />)).toThrow(
      "RadioGroup.Item must be used inside RadioGroup.Root",
    )
  })

  test("axe: unchecked, checked, horizontal, invalid, disabled", async () => {
    render(
      <div>
        <Options />
        <Options legend="Two" defaultValue="short" orientation="horizontal" />
        <Options legend="Three" invalid required />
        <Options legend="Four" disabled defaultValue="detailed" />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
