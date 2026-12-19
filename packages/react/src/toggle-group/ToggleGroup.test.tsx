import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { Fragment, StrictMode, createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { ToggleGroup, type ToggleGroupRootProps } from "."

function Align(props: Omit<Partial<ToggleGroupRootProps>, "aria-label" | "aria-labelledby">) {
  return (
    <>
      <button type="button">Before</button>
      <ToggleGroup.Root aria-label="Alignment" {...props}>
        <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
        <ToggleGroup.Item value="center">Center</ToggleGroup.Item>
        <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
      </ToggleGroup.Root>
      <button type="button">After</button>
    </>
  )
}

const item = (name: string) => screen.getAllByText(name)[0]!.closest("button")!
const expectFocus = (name: string) => vi.waitFor(() => expect(document.activeElement).toBe(item(name)))

describe("ToggleGroup", () => {
  test("single: a named radiogroup of radios, none checked by default", () => {
    render(<Align />)
    const group = screen.getByRole("radiogroup", { name: "Alignment" })
    expect(group.className).toBe("parley-toggle-group")
    expect(group.dataset.scope).toBe("toggle-group")
    const radios = screen.getAllByRole("radio")
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "false", "false"])
    expect(radios[0]!.dataset.variant).toBe("outline")
    expect(radios[0]!.dataset.size).toBe("md")
  })

  test("keyboard: one Tab stop, arrows move with wrap, Home/End, Space/Enter toggle, Tab leaves, re-entry returns to the last item", async () => {
    const onValueChange = vi.fn()
    render(<Align onValueChange={onValueChange} />)
    screen.getByRole("button", { name: "Before" }).focus()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Before" }))

    await userEvent.tab()
    await expectFocus("Left")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Center")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Right")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Left")
    await userEvent.keyboard("{ArrowLeft}")
    await expectFocus("Right")
    await userEvent.keyboard("{Home}")
    await expectFocus("Left")
    await userEvent.keyboard("{End}")
    await expectFocus("Right")

    await userEvent.keyboard(" ")
    expect(item("Right").getAttribute("aria-checked")).toBe("true")
    await userEvent.keyboard("{ArrowLeft}")
    await expectFocus("Center")
    expect(item("Right").getAttribute("aria-checked")).toBe("true")
    await userEvent.keyboard("{Enter}")
    expect(item("Center").getAttribute("aria-checked")).toBe("true")
    expect(item("Right").getAttribute("aria-checked")).toBe("false")
    expect(onValueChange.mock.calls).toEqual([[["right"]], [["center"]]])

    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }))
    await userEvent.tab({ shift: true })
    await expectFocus("Center")
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Before" }))
  })

  test("RTL: ArrowLeft moves forward, ArrowRight back", async () => {
    render(
      <ParleyProvider dir="rtl">
        <Align />
      </ParleyProvider>,
    )
    expect(screen.getByRole("radiogroup").getAttribute("dir")).toBe("rtl")
    await userEvent.tab()
    await userEvent.tab()
    await expectFocus("Left")
    await userEvent.keyboard("{ArrowLeft}")
    await expectFocus("Center")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Left")
  })

  test("vertical uses Up/Down; loopFocus=false stops at the ends", async () => {
    render(<Align orientation="vertical" loopFocus={false} />)
    expect(screen.getByRole("radiogroup").dataset.orientation).toBe("vertical")
    await userEvent.tab()
    await userEvent.tab()
    await expectFocus("Left")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Left")
    await userEvent.keyboard("{ArrowDown}")
    await expectFocus("Center")
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await expectFocus("Right")
    await userEvent.keyboard("{ArrowUp}")
    await expectFocus("Center")
  })

  test("a disabled item is skipped; a disabled group can't be reached", async () => {
    const { rerender } = render(
      <ToggleGroup.Root aria-label="Alignment">
        <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
        <ToggleGroup.Item value="center" disabled>
          Center
        </ToggleGroup.Item>
        <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
      </ToggleGroup.Root>,
    )
    await userEvent.tab()
    await expectFocus("Left")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Right")
    expect(item("Center")).toBeDisabled()
    rerender(<Align disabled />)
    expect(item("Left")).toBeDisabled()
    screen.getByRole("button", { name: "Before" }).focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }))
  })

  test.each([
    ["", Fragment],
    [" in StrictMode", StrictMode],
  ])("consumer ids on root and items keep Tab and arrow keys working%s", async (_, Wrapper) => {
    render(
      <Wrapper>
        <button type="button">Before</button>
        <ToggleGroup.Root aria-label="Alignment" id="align">
          <ToggleGroup.Item value="left" id="align-left">
            Left
          </ToggleGroup.Item>
          <ToggleGroup.Item value="center" id="align-center">
            Center
          </ToggleGroup.Item>
          <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
        </ToggleGroup.Root>
      </Wrapper>,
    )
    expect(screen.getByRole("radiogroup").id).toBe("align")
    expect(item("Left").id).toBe("align-left")
    screen.getByRole("button", { name: "Before" }).focus()
    await userEvent.tab()
    await expectFocus("Left")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Center")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Right")
    await userEvent.keyboard("{ArrowLeft}")
    await expectFocus("Center")
  })

  test("multiple: a group of toggle buttons with aria-pressed (uncontrolled)", async () => {
    const onValueChange = vi.fn()
    render(
      <ToggleGroup.Root aria-label="Style" multiple defaultValue={["bold"]} onValueChange={onValueChange}>
        <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
        <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
      </ToggleGroup.Root>,
    )
    expect(screen.getByRole("group", { name: "Style" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Bold", pressed: true })).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Italic" }))
    expect(screen.getByRole("button", { name: "Italic", pressed: true })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Bold", pressed: true })).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Bold" }))
    expect(screen.getByRole("button", { name: "Bold", pressed: false })).toBeTruthy()
    expect(onValueChange.mock.calls).toEqual([[["bold", "italic"]], [["italic"]]])
  })

  test("controlled: follows value and reports clicks", async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Align value={["left"]} onValueChange={onValueChange} />)
    await userEvent.click(item("Right"))
    expect(onValueChange).toHaveBeenCalledWith(["right"])
    expect(item("Left").getAttribute("aria-checked")).toBe("true")
    rerender(<Align value={["right"]} onValueChange={onValueChange} />)
    expect(item("Right").getAttribute("aria-checked")).toBe("true")
    expect(item("Left").getAttribute("aria-checked")).toBe("false")
  })

  test("controlled through state", async () => {
    function Controlled() {
      const [value, setValue] = useState(["center"])
      return (
        <>
          <Align value={value} onValueChange={setValue} />
          <output>{value.join()}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(item("Left"))
    expect(screen.getByRole("status").textContent).toBe("left")
    expect(item("Left").getAttribute("aria-checked")).toBe("true")
  })

  test("pass-through: className, rest props and ref on root and item", () => {
    const rootRef = createRef<HTMLDivElement>()
    const itemRef = createRef<HTMLButtonElement>()
    render(
      <ToggleGroup.Root
        ref={rootRef}
        aria-labelledby="l"
        className="mine"
        data-testid="root"
        variant="ghost"
        size="lg"
      >
        <span id="l">Alignment</span>
        <ToggleGroup.Item ref={itemRef} value="left" className="it" data-testid="item">
          Left
        </ToggleGroup.Item>
      </ToggleGroup.Root>,
    )
    const root = screen.getByTestId("root")
    expect(rootRef.current).toBe(root)
    expect(root.className).toBe("parley-toggle-group mine")
    expect(screen.getByRole("radiogroup", { name: "Alignment" })).toBe(root)
    const it = screen.getByTestId("item")
    expect(itemRef.current).toBe(it)
    expect(it.className).toBe("it")
    expect(it.dataset.variant).toBe("ghost")
    expect(it.dataset.size).toBe("lg")
  })

  test("a name is required by the types", () => {
    // @ts-expect-error a group without aria-label or aria-labelledby
    const missing = <ToggleGroup.Root />
    expect(missing).toBeTruthy()
  })

  test("items outside ToggleGroup.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<ToggleGroup.Item value="x">X</ToggleGroup.Item>)).toThrow(
      "ToggleGroup.Item must be used inside ToggleGroup.Root",
    )
    error.mockRestore()
  })

  test("axe: single empty and checked, multiple pressed, ghost, disabled", async () => {
    render(
      <div>
        <Align />
        <Align defaultValue={["center"]} variant="ghost" />
        <ToggleGroup.Root aria-label="Style" multiple defaultValue={["bold"]}>
          <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
          <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
        </ToggleGroup.Root>
        <ToggleGroup.Root aria-label="Off" disabled>
          <ToggleGroup.Item value="a">A</ToggleGroup.Item>
        </ToggleGroup.Root>
      </div>,
    )
    await expectNoAxeViolations()
    await userEvent.tab()
    await userEvent.tab()
    await expectFocus("Left")
    await expectNoAxeViolations()
  })
})
