import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Field } from "../field"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Select, type SelectRootProps } from "."

const countries = [
  { value: "cz", label: "Czechia", region: "Central" },
  { value: "sk", label: "Slovakia", region: "Central" },
  { value: "pl", label: "Poland", region: "Central", disabled: true },
  { value: "pt", label: "Portugal", region: "Southern" },
  { value: "es", label: "Spain", region: "Southern" },
]
type Country = (typeof countries)[number]

function Example({ invalid, ...props }: Partial<SelectRootProps<Country>> & { invalid?: boolean }) {
  return (
    <form data-testid="form">
      <button type="button">Before</button>
      <Field.Root invalid={!!invalid}>
        <Field.Label>Country</Field.Label>
        <Select.Root items={countries} name="country" {...props}>
          <Select.Trigger />
          <Select.Content />
        </Select.Root>
        <Field.Description>Where you live.</Field.Description>
        <Field.Error>Pick a country.</Field.Error>
      </Field.Root>
    </form>
  )
}

const trigger = () => screen.getByRole("combobox", { name: "Country" })
const listbox = () => screen.getByRole("listbox", { name: "Country" })
const option = (name: string) => screen.getByRole("option", { name })
const activeOption = () => document.getElementById(listbox().getAttribute("aria-activedescendant") ?? "")
const formData = () => new FormData(screen.getByTestId("form") as HTMLFormElement)
const waitClosed = () => vi.waitFor(() => expect(screen.queryByRole("listbox")).toBeNull(), { timeout: 2000 })

describe("Select", () => {
  test("a button combobox named and described by Field, showing the placeholder", () => {
    render(<Example />)
    expect(trigger().tagName).toBe("BUTTON")
    expect(trigger()).toHaveAccessibleDescription("Where you live.")
    expect(trigger().getAttribute("aria-haspopup")).toBe("listbox")
    expect(trigger().getAttribute("aria-expanded")).toBe("false")
    expect(trigger().textContent).toBe("Select an option")
    expect(trigger().hasAttribute("aria-readonly")).toBe(false)
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  test("keyboard: Enter opens with focus in the list, arrows skip disabled, Enter picks and returns focus", async () => {
    const onValueChange = vi.fn()
    render(<Example onValueChange={onValueChange} />)
    trigger().focus()
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() => expect(document.activeElement).toBe(listbox()))
    expect(trigger().getAttribute("aria-expanded")).toBe("true")
    await vi.waitFor(() => expect(activeOption()).toBe(option("Czechia")))
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    expect(activeOption()).toBe(option("Portugal"))
    await userEvent.keyboard("{ArrowUp}")
    expect(activeOption()).toBe(option("Slovakia"))
    await userEvent.keyboard("{Enter}")
    await waitClosed()
    expect(onValueChange).toHaveBeenLastCalledWith(["sk"], [countries[1]])
    expect(trigger().textContent).toBe("Slovakia")
    expect(document.activeElement).toBe(trigger())
    expect(formData().get("country")).toBe("sk")
  })

  test("Escape closes without picking and returns focus; End and typeahead move the highlight", async () => {
    const onValueChange = vi.fn()
    render(<Example onValueChange={onValueChange} />)
    trigger().focus()
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(document.activeElement).toBe(listbox()))
    await userEvent.keyboard("{End}")
    expect(activeOption()).toBe(option("Spain"))
    await userEvent.keyboard("p")
    expect(activeOption()).toBe(option("Portugal"))
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(document.activeElement).toBe(trigger())
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test("click: opens, marks the selected option, picks another; disabled can't be picked", async () => {
    render(<Example defaultValue={["es"]} />)
    expect(trigger().textContent).toBe("Spain")
    await userEvent.click(trigger())
    expect(option("Spain").getAttribute("aria-selected")).toBe("true")
    expect(option("Poland").getAttribute("aria-disabled")).toBe("true")
    await userEvent.click(option("Poland"))
    expect(trigger().textContent).toBe("Spain")
    await userEvent.click(option("Czechia"))
    await waitClosed()
    expect(trigger().textContent).toBe("Czechia")
    expect(formData().get("country")).toBe("cz")
  })

  test("multiple: the list stays open, values add up and submit through the native select", async () => {
    const onValueChange = vi.fn()
    render(<Example multiple onValueChange={onValueChange} />)
    await userEvent.click(trigger())
    expect(listbox().getAttribute("aria-multiselectable")).toBe("true")
    await userEvent.click(option("Czechia"))
    await userEvent.click(option("Spain"))
    expect(listbox()).toBeTruthy()
    expect(onValueChange).toHaveBeenLastCalledWith(["cz", "es"], [countries[0], countries[4]])
    expect(trigger().textContent).toBe("Czechia, Spain")
    expect(formData().getAll("country")).toEqual(["cz", "es"])
  })

  test("required with no value fails native form validation", async () => {
    render(<Example required />)
    const form = screen.getByTestId("form") as HTMLFormElement
    expect(form.checkValidity()).toBe(false)
    await userEvent.click(trigger())
    await userEvent.click(option("Slovakia"))
    expect(form.checkValidity()).toBe(true)
  })

  test("readOnly: the trigger is aria-readonly, does not open, and the value stays", async () => {
    render(<Example readOnly defaultValue={["cz"]} />)
    expect(trigger().getAttribute("aria-readonly")).toBe("true")
    await userEvent.click(trigger())
    expect(screen.queryByRole("listbox")).toBeNull()
    await userEvent.keyboard("{ArrowDown}{Enter}")
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(formData().get("country")).toBe("cz")
  })

  test("RTL: dir from the provider reaches the root and the portalled list", async () => {
    render(
      <ParleyProvider dir="rtl">
        <Example defaultOpen />
      </ParleyProvider>,
    )
    expect(trigger().closest(".parley-select")!.getAttribute("dir")).toBe("rtl")
    expect(listbox().getAttribute("dir")).toBe("rtl")
  })

  test("groups get their labels as names", async () => {
    render(<Example groupBy={(item) => item.region} />)
    await userEvent.click(trigger())
    expect(screen.getByRole("group", { name: "Central" })).toBeTruthy()
    expect(screen.getByRole("group", { name: "Southern" })).toBeTruthy()
  })

  test("controlled value and open", async () => {
    function Controlled() {
      const [value, setValue] = useState<string[]>(["pt"])
      const [open, setOpen] = useState(false)
      return (
        <>
          <Example value={value} onValueChange={setValue} open={open} onOpenChange={setOpen} />
          <output data-testid="out">{`${value.join()}|${open}`}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(trigger())
    expect(screen.getByTestId("out").textContent).toBe("pt|true")
    await userEvent.click(option("Czechia"))
    expect(screen.getByTestId("out").textContent).toBe("cz|false")
    expect(trigger().textContent).toBe("Czechia")
  })

  test("invalid and disabled from Field", () => {
    const { rerender } = render(<Example invalid />)
    expect(trigger().getAttribute("aria-invalid")).toBe("true")
    expect(trigger()).toHaveAccessibleDescription("Where you live. Pick a country.")
    rerender(
      <Field.Root disabled>
        <Field.Label>Country</Field.Label>
        <Select.Root items={countries}>
          <Select.Trigger />
        </Select.Root>
      </Field.Root>,
    )
    expect(trigger()).toBeDisabled()
  })

  test("wrapper rule: Root style and ref on the root; aria-label, aria-labelledby and aria-describedby on the trigger", () => {
    const ref = createRef<HTMLDivElement>()
    const { rerender } = render(
      <>
        <p id="hint">Where you live</p>
        <Select.Root
          items={countries}
          aria-label="Country"
          aria-describedby="hint"
          style={{ marginTop: "7px" }}
          ref={ref}
        >
          <Select.Trigger />
        </Select.Root>
      </>,
    )
    expect(ref.current?.className).toBe("parley-select")
    expect(ref.current?.style.marginTop).toBe("7px")
    expect(ref.current?.hasAttribute("aria-label")).toBe(false)
    expect(ref.current?.hasAttribute("aria-describedby")).toBe(false)
    expect(trigger().tagName).toBe("BUTTON")
    expect(trigger().style.marginTop).toBe("")
    expect(trigger()).toHaveAccessibleDescription("Where you live")
    rerender(
      <>
        <p id="name">Home country</p>
        <Select.Root items={countries} aria-labelledby="name">
          <Select.Trigger />
        </Select.Root>
      </>,
    )
    expect(screen.getByRole("combobox", { name: "Home country" }).tagName).toBe("BUTTON")
  })

  test("inside a Field, the trigger is described by the Root's aria-describedby first, then the Field's description", () => {
    render(
      <>
        <p id="extra">Shown on invoices.</p>
        <Example aria-describedby="extra" />
      </>,
    )
    expect(trigger()).toHaveAccessibleDescription("Shown on invoices. Where you live.")
  })

  test("pass-through: className, rest props and ref on each part", () => {
    const triggerRef = createRef<HTMLButtonElement>()
    const contentRef = createRef<HTMLDivElement>()
    render(
      <Select.Root items={countries} className="root" data-testid="root" defaultOpen>
        <Select.Trigger aria-label="Country" className="mine" data-x="1" ref={triggerRef} />
        <Select.Content className="list" ref={contentRef}>
          {(item) => (
            <Select.Item item={item} className="opt">
              {item.label.toUpperCase()}
            </Select.Item>
          )}
        </Select.Content>
      </Select.Root>,
    )
    expect(screen.getByTestId("root").className).toBe("parley-select root")
    expect(trigger().className).toBe("parley-select-trigger mine")
    expect(trigger().dataset.x).toBe("1")
    expect(triggerRef.current).toBe(trigger())
    expect(contentRef.current?.className).toBe("parley-select-content list")
    expect(option("SPAIN").className).toBe("parley-select-item opt")
  })

  test("messages: placeholder from the provider and from the prop", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ select: { placeholder: "Vyberte zemi" } }}>
        <Example />
      </ParleyProvider>,
    )
    expect(trigger().textContent).toBe("Vyberte zemi")
    rerender(<Example messages={{ placeholder: "Pick a country" }} />)
    expect(trigger().textContent).toBe("Pick a country")
  })

  test("parts outside Select.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Select.Trigger />)).toThrow("Select.Trigger must be used inside Select.Root")
    error.mockRestore()
  })

  test("axe: closed, open with groups and a selection, invalid", async () => {
    const { rerender } = render(<Example />)
    await expectNoAxeViolations()
    rerender(<Example groupBy={(item) => item.region} defaultValue={["sk"]} />)
    await userEvent.click(trigger())
    await vi.waitFor(() => expect(document.activeElement).toBe(listbox()))
    await expectNoAxeViolations()
    rerender(<Example invalid />)
    await expectNoAxeViolations()
  })
})
