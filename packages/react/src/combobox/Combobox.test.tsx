import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { userEvent as realUser } from "vitest/browser"
import { Field } from "../field"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Combobox, type ComboboxRootProps } from "."

const languages = [
  { value: "cs", label: "Čeština", family: "Slavic" },
  { value: "en", label: "English", family: "Germanic" },
  { value: "de", label: "Deutsch", family: "Germanic", disabled: true },
  { value: "pl", label: "Polski", family: "Slavic" },
  { value: "sk", label: "Slovenčina", family: "Slavic" },
]
type Language = (typeof languages)[number]

function Example({ invalid, ...props }: Partial<ComboboxRootProps<Language>> & { invalid?: boolean }) {
  return (
    <form data-testid="form" onSubmit={(e) => e.preventDefault()}>
      <Field.Root invalid={!!invalid}>
        <Field.Label>Language</Field.Label>
        <Combobox.Root items={languages} {...props}>
          <Combobox.Control>
            <Combobox.Input placeholder="Type a language" />
            <Combobox.ClearTrigger />
            <Combobox.Trigger />
          </Combobox.Control>
          <Combobox.Content />
        </Combobox.Root>
        <Field.Description>The interface language.</Field.Description>
        <Field.Error>Pick a language.</Field.Error>
      </Field.Root>
      <button type="button">After</button>
    </form>
  )
}

const input = () => screen.getByRole<HTMLInputElement>("combobox", { name: "Language" })
const listbox = () => screen.getByRole("listbox", { name: "Language" })
const option = (name: string) => screen.getByRole("option", { name })
const activeOption = () => document.getElementById(input().getAttribute("aria-activedescendant") ?? "")
const waitClosed = () => vi.waitFor(() => expect(screen.queryByRole("listbox")).toBeNull(), { timeout: 2000 })

describe("Combobox", () => {
  test("named and described by Field; closed at start", () => {
    render(<Example />)
    expect(input()).toHaveAccessibleDescription("The interface language.")
    expect(input().getAttribute("aria-expanded")).toBe("false")
    expect(input().getAttribute("aria-autocomplete")).toBe("list")
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  test("keyboard: ArrowDown opens and moves the active option, skipping disabled; Enter selects; focus stays in the input", async () => {
    const onValueChange = vi.fn()
    render(<Example onValueChange={onValueChange} />)
    input().focus()
    await realUser.keyboard("{ArrowDown}")
    expect(listbox()).toBeTruthy()
    expect(input().getAttribute("aria-expanded")).toBe("true")
    await vi.waitFor(() => expect(activeOption()).toBe(option("Čeština")))
    await realUser.keyboard("{ArrowDown}{ArrowDown}")
    expect(activeOption()).toBe(option("Polski"))
    expect(document.activeElement).toBe(input())
    await realUser.keyboard("{ArrowUp}")
    expect(activeOption()).toBe(option("English"))
    await realUser.keyboard("{Enter}")
    await waitClosed()
    expect(onValueChange).toHaveBeenLastCalledWith(["en"], [languages[1]])
    expect(input()).toHaveValue("English")
    expect(document.activeElement).toBe(input())
  })

  test("typing filters ignoring case and accents, shows the empty state, Escape closes", async () => {
    render(<Example />)
    const texts = () => screen.queryAllByRole("option").map((o) => o.textContent)
    await realUser.type(input(), "slo")
    await vi.waitFor(() => expect(texts()).toEqual(["Slovenčina"]))
    await realUser.clear(input())
    await realUser.type(input(), "CEST")
    await vi.waitFor(() => expect(texts()).toEqual(["Čeština"]))
    expect(input().value).toBe("CEST")
    await realUser.type(input(), "xyz")
    await vi.waitFor(() => expect(texts()).toHaveLength(0))
    expect(screen.getByText("No results")).toBeVisible()
    await realUser.keyboard("{Escape}")
    await waitClosed()
    expect(input().getAttribute("aria-expanded")).toBe("false")
    expect(document.activeElement).toBe(input())
  })

  test("click: the toggle opens the full list after a pick; clicking an option selects it; disabled can't be picked", async () => {
    render(<Example defaultValue={["pl"]} />)
    expect(input()).toHaveValue("Polski")
    await userEvent.click(screen.getByRole("button", { name: "Show suggestions" }))
    expect(screen.getAllByRole("option")).toHaveLength(5)
    expect(option("Polski").getAttribute("aria-selected")).toBe("true")
    expect(option("Deutsch").getAttribute("aria-disabled")).toBe("true")
    await userEvent.click(option("Deutsch"))
    expect(input()).toHaveValue("Polski")
    await userEvent.click(option("Čeština"))
    await waitClosed()
    expect(input()).toHaveValue("Čeština")
  })

  test("after a filtered pick, reopening shows every item again", async () => {
    render(<Example />)
    await realUser.type(input(), "slo")
    await userEvent.click(option("Slovenčina"))
    await waitClosed()
    await userEvent.click(screen.getByRole("button", { name: "Show suggestions" }))
    expect(screen.getAllByRole("option")).toHaveLength(5)
  })

  test("multiple: the list stays open, values add up, the clear button empties them and submits nothing", async () => {
    const onValueChange = vi.fn()
    render(<Example multiple name="lang" onValueChange={onValueChange} />)
    expect(document.querySelector<HTMLElement>("[data-part=clear-trigger]")?.hidden).toBe(true)
    input().focus()
    await realUser.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(activeOption()).toBe(option("Čeština")))
    await realUser.keyboard("{Enter}{ArrowDown}{Enter}")
    expect(listbox().getAttribute("aria-multiselectable")).toBe("true")
    expect(onValueChange).toHaveBeenLastCalledWith(["cs", "en"], [languages[0], languages[1]])
    expect(new FormData(screen.getByTestId("form") as HTMLFormElement).getAll("lang")).toEqual(["cs", "en"])
    await userEvent.click(screen.getByRole("button", { name: "Clear value" }))
    expect(onValueChange).toHaveBeenLastCalledWith([], [])
    expect(new FormData(screen.getByTestId("form") as HTMLFormElement).getAll("lang")).toEqual([])
  })

  test("required, multiple: a pick lets the form submit although the input is empty", async () => {
    render(<Example multiple required name="lang" />)
    const form = screen.getByTestId("form") as HTMLFormElement
    expect(input().getAttribute("aria-required")).toBe("true")
    expect(input().required).toBe(false)
    expect(form.checkValidity()).toBe(false)
    expect(input().validationMessage).toBe("Choose an option from the list")
    await userEvent.click(screen.getByRole("button", { name: "Show suggestions" }))
    await userEvent.click(option("English"))
    expect(input().value).toBe("")
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).getAll("lang")).toEqual(["en"])
  })

  test("required, single: typed text without a pick is invalid", async () => {
    render(<Example required name="lang" />)
    const form = screen.getByTestId("form") as HTMLFormElement
    await realUser.type(input(), "zzz")
    expect(form.checkValidity()).toBe(false)
    await realUser.clear(input())
    await realUser.type(input(), "eng")
    await userEvent.click(option("English"))
    expect(form.checkValidity()).toBe(true)
  })

  test("form reset restores the default value and text", async () => {
    const onValueChange = vi.fn()
    render(<Example name="lang" defaultValue={["cs"]} onValueChange={onValueChange} />)
    const form = screen.getByTestId("form") as HTMLFormElement
    expect(input().value).toBe("Čeština")
    await userEvent.click(screen.getByRole("button", { name: "Show suggestions" }))
    await userEvent.click(option("English"))
    await waitClosed()
    expect(new FormData(form).getAll("lang")).toEqual(["en"])
    form.reset()
    await vi.waitFor(() => expect(input().value).toBe("Čeština"))
    expect(new FormData(form).getAll("lang")).toEqual(["cs"])
    expect(onValueChange).toHaveBeenLastCalledWith(["cs"], [languages[0]])
  })

  test("form reset restores defaultInputValue over typed text", async () => {
    render(<Example name="lang" defaultInputValue="Pol" />)
    await realUser.clear(input())
    await realUser.type(input(), "xyz")
    ;(screen.getByTestId("form") as HTMLFormElement).reset()
    await vi.waitFor(() => expect(input().value).toBe("Pol"))
  })

  test("form reset, controlled value with uncontrolled text: the parent gets the first value and the text follows it", async () => {
    function Parent() {
      const [value, setValue] = useState(["en"])
      return <Example name="lang" value={value} onValueChange={setValue} />
    }
    render(<Parent />)
    const form = screen.getByTestId("form") as HTMLFormElement
    await userEvent.click(screen.getByRole("button", { name: "Show suggestions" }))
    await userEvent.click(option("Polski"))
    await waitClosed()
    expect(input().value).toBe("Polski")
    form.reset()
    await vi.waitFor(() => expect(new FormData(form).getAll("lang")).toEqual(["en"]))
    await vi.waitFor(() => expect(input().value).toBe("English"))
  })

  test("form reset, fully controlled: reports the first value and nothing about the text (it follows the value)", async () => {
    const onValueChange = vi.fn()
    const onInputValueChange = vi.fn()
    const { rerender } = render(
      <Example
        value={["en"]}
        inputValue="English"
        onValueChange={onValueChange}
        onInputValueChange={onInputValueChange}
      />,
    )
    rerender(
      <Example
        value={["pl"]}
        inputValue="Polski"
        onValueChange={onValueChange}
        onInputValueChange={onInputValueChange}
      />,
    )
    ;(screen.getByTestId("form") as HTMLFormElement).reset()
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith(["en"], [languages[1]]))
    await new Promise((r) => setTimeout(r, 50))
    expect(onInputValueChange).not.toHaveBeenCalled()
  })

  test("form reset, fully controlled, the parent rejects the value but would take any text: input and form data stay in step", async () => {
    function Parent() {
      const [value, setValue] = useState(["en"])
      const [text, setText] = useState("English")
      return (
        <>
          <Example name="lang" value={value} inputValue={text} onInputValueChange={setText} />
          <button type="button" onClick={() => (setValue(["pl"]), setText("Polski"))}>
            Pick Polski
          </button>
        </>
      )
    }
    render(<Parent />)
    await userEvent.click(screen.getByRole("button", { name: "Pick Polski" }))
    await vi.waitFor(() => expect(input().value).toBe("Polski"))
    const form = screen.getByTestId("form") as HTMLFormElement
    form.reset()
    await new Promise((r) => setTimeout(r, 50))
    expect(new FormData(form).getAll("lang")).toEqual(["pl"])
    expect(input().value).toBe("Polski")
  })

  describe.each([false, true])(
    "form reset keeps the input and form data in step, multiple=%s",
    (multiple) => {
      test.each([
        [false, false, "pick"],
        [true, false, "pick"],
        [false, true, "pick"],
        [true, true, "pick"],
        [false, false, "type"],
        [true, false, "type"],
        [false, true, "type"],
        [true, true, "type"],
      ])(
        "value controlled %s, text controlled %s, %s then reset",
        async (valueControlled, textControlled, action) => {
          function Parent() {
            const [value, setValue] = useState(["en"])
            const [text, setText] = useState(multiple ? "" : "English")
            return (
              <Example
                name="lang"
                multiple={multiple}
                {...(valueControlled
                  ? { value, onValueChange: (v: string[]) => setValue(v) }
                  : { defaultValue: ["en"] })}
                {...(textControlled && { inputValue: text, onInputValueChange: setText })}
              />
            )
          }
          render(<Parent />)
          const form = screen.getByTestId("form") as HTMLFormElement
          if (action === "pick") {
            await userEvent.click(screen.getByRole("button", { name: "Show suggestions" }))
            await userEvent.click(option("Polski"))
            await realUser.keyboard("{Escape}")
            await waitClosed()
            expect(new FormData(form).getAll("lang")).toEqual(multiple ? ["en", "pl"] : ["pl"])
          } else {
            await realUser.type(input(), "xyz")
            await vi.waitFor(() => expect(input().value).toContain("xyz"))
          }
          form.reset()
          await vi.waitFor(() => expect(new FormData(form).getAll("lang")).toEqual(["en"]))
          await vi.waitFor(() => expect(input().value).toBe(multiple ? "" : "English"))
        },
      )
    },
  )

  test("form reset, controlled value the parent keeps: the input and the form data still match the props", async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Example name="lang" value={["en"]} onValueChange={onValueChange} />)
    rerender(<Example name="lang" value={["pl"]} onValueChange={onValueChange} />)
    await vi.waitFor(() => expect(input().value).toBe("Polski"))
    const form = screen.getByTestId("form") as HTMLFormElement
    form.reset()
    await vi.waitFor(() => expect(onValueChange).toHaveBeenCalledWith(["en"], [languages[1]]))
    await new Promise((r) => setTimeout(r, 50))
    expect(input().value).toBe("Polski")
    expect(new FormData(form).getAll("lang")).toEqual(["pl"])
  })

  test("readOnly: the input is read-only, the list does not open, and the value stays", async () => {
    render(<Example readOnly name="lang" defaultValue={["en"]} />)
    expect(input().readOnly).toBe(true)
    await userEvent.click(screen.getByRole("button", { name: "Show suggestions" }))
    input().focus()
    await realUser.keyboard("{ArrowDown}{Enter}")
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(new FormData(screen.getByTestId("form") as HTMLFormElement).getAll("lang")).toEqual(["en"])
  })

  test("RTL: dir from the provider reaches the root, the input and the portalled list", async () => {
    render(
      <ParleyProvider dir="rtl">
        <Example defaultOpen />
      </ParleyProvider>,
    )
    expect(input().closest(".parley-combobox")!.getAttribute("dir")).toBe("rtl")
    expect(input().getAttribute("dir")).toBe("rtl")
    expect(listbox().getAttribute("dir")).toBe("rtl")
  })

  test("groups get their labels as names", async () => {
    render(<Example groupBy={(item) => item.family} />)
    await userEvent.click(screen.getByRole("button", { name: "Show suggestions" }))
    const groups = screen.getAllByRole("group")
    expect(groups.map((g) => g.getAttribute("aria-labelledby") && g)).toHaveLength(2)
    expect(screen.getByRole("group", { name: "Slavic" })).toBeTruthy()
    expect(screen.getByRole("group", { name: "Germanic" })).toBeTruthy()
  })

  test("controlled value, input value and open", async () => {
    function Controlled() {
      const [value, setValue] = useState<string[]>(["sk"])
      const [open, setOpen] = useState(false)
      const [text, setText] = useState("Slovenčina")
      return (
        <>
          <Example
            value={value}
            onValueChange={setValue}
            open={open}
            onOpenChange={setOpen}
            inputValue={text}
            onInputValueChange={setText}
          />
          <output data-testid="out">{`${value.join()}|${open}|${text}`}</output>
        </>
      )
    }
    render(<Controlled />)
    expect(input()).toHaveValue("Slovenčina")
    await realUser.clear(input())
    await realUser.type(input(), "eng")
    expect(screen.getByTestId("out").textContent).toBe("sk|true|eng")
    await realUser.keyboard("{ArrowDown}{Enter}")
    expect(screen.getByTestId("out").textContent).toBe("en|false|English")
  })

  test("invalid from Field; disabled from Field", () => {
    const { rerender } = render(<Example invalid />)
    expect(input().getAttribute("aria-invalid")).toBe("true")
    expect(input()).toHaveAccessibleDescription("The interface language. Pick a language.")
    rerender(
      <Field.Root disabled>
        <Field.Label>Language</Field.Label>
        <Combobox.Root items={languages}>
          <Combobox.Input />
          <Combobox.Trigger />
        </Combobox.Root>
      </Field.Root>,
    )
    expect(input()).toBeDisabled()
    expect(screen.getByRole("button", { name: "Show suggestions" })).toBeDisabled()
  })

  test("wrapper rule: Root style and ref on the root; aria-label, aria-labelledby and aria-describedby on the input", () => {
    const ref = createRef<HTMLDivElement>()
    const { rerender } = render(
      <>
        <p id="hint">What you speak</p>
        <Combobox.Root
          items={languages}
          aria-label="Language"
          aria-describedby="hint"
          style={{ marginTop: "7px" }}
          ref={ref}
        >
          <Combobox.Input />
        </Combobox.Root>
      </>,
    )
    expect(ref.current?.className).toBe("parley-combobox")
    expect(ref.current?.style.marginTop).toBe("7px")
    expect(ref.current?.hasAttribute("aria-label")).toBe(false)
    expect(ref.current?.hasAttribute("aria-describedby")).toBe(false)
    expect(input().tagName).toBe("INPUT")
    expect(input().style.marginTop).toBe("")
    expect(input()).toHaveAccessibleDescription("What you speak")
    rerender(
      <>
        <p id="name">Spoken language</p>
        <Combobox.Root items={languages} aria-labelledby="name">
          <Combobox.Input />
        </Combobox.Root>
      </>,
    )
    expect(screen.getByRole("combobox", { name: "Spoken language" }).tagName).toBe("INPUT")
  })

  test("inside a Field, the input is described by the Root's aria-describedby first, then the Field's description", () => {
    render(
      <>
        <p id="extra">Used for emails too.</p>
        <Example aria-describedby="extra" />
      </>,
    )
    expect(input()).toHaveAccessibleDescription("Used for emails too. The interface language.")
  })

  test("inside a Field, Field.Label names the input over a Root aria-label", () => {
    render(<Example aria-label="Spoken language" />)
    expect(input()).toBeTruthy()
    expect(screen.queryByRole("combobox", { name: "Spoken language" })).toBeNull()
  })

  test("pass-through: className, rest props and ref on each part", async () => {
    const inputRef = createRef<HTMLInputElement>()
    const contentRef = createRef<HTMLDivElement>()
    render(
      <Combobox.Root items={languages} className="root" data-testid="root" defaultOpen>
        <Combobox.Input aria-label="Language" className="mine" data-x="1" ref={inputRef} />
        <Combobox.Content className="list" ref={contentRef}>
          {(item) => (
            <Combobox.Item item={item} className="opt">
              {item.label.toUpperCase()}
            </Combobox.Item>
          )}
        </Combobox.Content>
      </Combobox.Root>,
    )
    expect(screen.getByTestId("root").className).toBe("parley-combobox root")
    expect(input().className).toBe("parley-combobox-input mine")
    expect(input().dataset.x).toBe("1")
    expect(inputRef.current).toBe(input())
    expect(contentRef.current?.className).toBe("parley-combobox-content list")
    expect(option("ENGLISH").className).toBe("parley-combobox-item opt")
    expect(option("ENGLISH").dataset.part).toBe("item")
  })

  test("messages: from the provider and from the prop", async () => {
    const { rerender } = render(
      <ParleyProvider messages={{ combobox: { toggle: "Zobrazit", empty: "Nic" } }}>
        <Example defaultInputValue="zzz" defaultOpen />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Zobrazit" })).toBeTruthy()
    rerender(<Example messages={{ toggle: "Open list", clear: "Remove" }} defaultValue={["cs"]} />)
    expect(screen.getByRole("button", { name: "Open list" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Remove" })).toBeTruthy()
  })

  test("empty-state message from the provider", async () => {
    render(
      <ParleyProvider messages={{ combobox: { empty: "Nic" } }}>
        <Example />
      </ParleyProvider>,
    )
    await realUser.type(input(), "zzz")
    expect(screen.getByText("Nic")).toBeTruthy()
  })

  test("parts outside Combobox.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Combobox.Input />)).toThrow("Combobox.Input must be used inside Combobox.Root")
    error.mockRestore()
  })

  test("axe: closed, open with groups and a selection, empty, invalid", async () => {
    const { rerender } = render(<Example />)
    await expectNoAxeViolations()
    rerender(<Example groupBy={(item) => item.family} defaultValue={["en"]} />)
    await userEvent.click(screen.getByRole("button", { name: "Show suggestions" }))
    await realUser.keyboard("{ArrowDown}")
    await expectNoAxeViolations()
    await realUser.clear(input())
    await realUser.type(input(), "zzz")
    await expectNoAxeViolations()
    rerender(<Example invalid />)
    await expectNoAxeViolations()
  })
})
