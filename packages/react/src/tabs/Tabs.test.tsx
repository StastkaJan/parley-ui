import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Tabs, type TabsRootProps } from "."

function Settings(props: Partial<TabsRootProps>) {
  return (
    <>
      <p>
        <button type="button">Before</button>
      </p>
      <Tabs.Root defaultValue="general" {...props}>
        <Tabs.List aria-label="Settings">
          <Tabs.Trigger value="general">General</Tabs.Trigger>
          <Tabs.Trigger value="voice">Voice</Tabs.Trigger>
          <Tabs.Trigger value="privacy">Privacy</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="general">General settings text.</Tabs.Content>
        <Tabs.Content value="voice">
          <label>
            Speed <input />
          </label>
        </Tabs.Content>
        <Tabs.Content value="privacy">Privacy text.</Tabs.Content>
      </Tabs.Root>
    </>
  )
}

const tab = (name: string) => screen.getByRole("tab", { name })
const expectFocus = (name: string) => vi.waitFor(() => expect(document.activeElement).toBe(tab(name)))
const expectSelected = (name: string) =>
  vi.waitFor(() => expect(tab(name).getAttribute("aria-selected")).toBe("true"))
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

describe("Tabs", () => {
  test("a named tablist; the selected tab controls the visible panel", () => {
    render(<Settings />)
    const list = screen.getByRole("tablist", { name: "Settings" })
    expect(list.getAttribute("aria-orientation")).toBe("horizontal")
    expect(tab("General").getAttribute("aria-selected")).toBe("true")
    expect(tab("Voice").getAttribute("aria-selected")).toBe("false")
    const panel = screen.getByRole("tabpanel", { name: "General" })
    expect(tab("General").getAttribute("aria-controls")).toBe(panel.id)
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1)
    expect(panel.closest(".parley-tabs")?.getAttribute("data-scope")).toBe("tabs")
  })

  test("keyboard (automatic): one Tab stop, arrows select with wrap, Home/End, Tab into the panel", async () => {
    const onValueChange = vi.fn()
    render(<Settings onValueChange={onValueChange} />)
    screen.getByRole("button", { name: "Before" }).focus()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Before" }))

    await userEvent.tab()
    await expectFocus("General")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Voice")
    await expectSelected("Voice")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Privacy")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("General")
    await expectSelected("General")
    await userEvent.keyboard("{ArrowLeft}")
    await expectFocus("Privacy")
    await expectSelected("Privacy")
    await userEvent.keyboard("{Home}")
    await expectFocus("General")
    await userEvent.keyboard("{End}")
    await expectFocus("Privacy")
    await expectSelected("Privacy")
    expect(onValueChange).toHaveBeenLastCalledWith("privacy")

    await nextFrame()
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("tabpanel", { name: "Privacy" }))
    await userEvent.tab({ shift: true })
    await expectFocus("Privacy")
  })

  test("a panel with focusable content is not a Tab stop; Tab goes to its content", async () => {
    render(<Settings defaultValue="voice" />)
    await nextFrame()
    expect(screen.getByRole("tabpanel", { name: "Voice" }).hasAttribute("tabindex")).toBe(false)
    await userEvent.tab()
    await userEvent.tab()
    await expectFocus("Voice")
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Speed" }))
  })

  test("manual activation: arrows move focus only, Enter and Space select", async () => {
    render(<Settings activationMode="manual" />)
    await userEvent.tab()
    await userEvent.tab()
    await expectFocus("General")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Voice")
    await nextFrame()
    expect(tab("Voice").getAttribute("aria-selected")).toBe("false")
    await userEvent.keyboard("{Enter}")
    await expectSelected("Voice")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("Privacy")
    await userEvent.keyboard(" ")
    await expectSelected("Privacy")
  })

  test("RTL: ArrowLeft moves forward, ArrowRight back", async () => {
    render(
      <ParleyProvider dir="rtl">
        <Settings />
      </ParleyProvider>,
    )
    expect(screen.getByRole("tablist").getAttribute("dir")).toBe("rtl")
    await userEvent.tab()
    await userEvent.tab()
    await expectFocus("General")
    await userEvent.keyboard("{ArrowLeft}")
    await expectFocus("Voice")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("General")
  })

  test("vertical uses Up/Down; loopFocus=false stops at the ends; disabled tabs are skipped", async () => {
    render(
      <Tabs.Root defaultValue="a" orientation="vertical" loopFocus={false}>
        <Tabs.List aria-label="Letters">
          <Tabs.Trigger value="a">A</Tabs.Trigger>
          <Tabs.Trigger value="b" disabled>
            B
          </Tabs.Trigger>
          <Tabs.Trigger value="c">C</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="a">a</Tabs.Content>
        <Tabs.Content value="b">b</Tabs.Content>
        <Tabs.Content value="c">c</Tabs.Content>
      </Tabs.Root>,
    )
    expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe("vertical")
    expect(tab("B")).toBeDisabled()
    await userEvent.tab()
    await expectFocus("A")
    await userEvent.keyboard("{ArrowRight}")
    await expectFocus("A")
    await userEvent.keyboard("{ArrowDown}")
    await expectFocus("C")
    await userEvent.keyboard("{ArrowDown}")
    await expectFocus("C")
    await userEvent.keyboard("{ArrowUp}")
    await expectFocus("A")
  })

  test("clicking a tab selects it (uncontrolled)", async () => {
    render(<Settings />)
    await userEvent.click(tab("Privacy"))
    await expectSelected("Privacy")
    expect(screen.getByRole("tabpanel", { name: "Privacy" })).toBeTruthy()
  })

  test("controlled: follows value and reports clicks", async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Settings value="general" onValueChange={onValueChange} />)
    await userEvent.click(tab("Voice"))
    expect(onValueChange).toHaveBeenCalledWith("voice")
    expect(tab("General").getAttribute("aria-selected")).toBe("true")
    rerender(<Settings value="voice" onValueChange={onValueChange} />)
    await expectSelected("Voice")
  })

  test("controlled through state", async () => {
    function Controlled() {
      const [value, setValue] = useState("general")
      return (
        <>
          <Settings value={value} onValueChange={setValue} />
          <output>{value}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(tab("Privacy"))
    expect(screen.getByRole("status").textContent).toBe("privacy")
    await expectSelected("Privacy")
  })

  test("lazyMount: a panel mounts on first selection and then stays", async () => {
    render(<Settings lazyMount />)
    expect(screen.queryByText("Privacy text.")).toBeNull()
    await userEvent.click(tab("Privacy"))
    expect(screen.getByText("Privacy text.")).toBeTruthy()
    await userEvent.click(tab("General"))
    expect(screen.getByText("Privacy text.", { selector: "[hidden]" })).toBeTruthy()
  })

  test("indicator: hidden until measured, then sized to the selected tab", async () => {
    render(
      <Tabs.Root defaultValue="a">
        <Tabs.List aria-label="Letters">
          <Tabs.Trigger value="a">Alpha</Tabs.Trigger>
          <Tabs.Trigger value="b">Bravo bravo</Tabs.Trigger>
          <Tabs.Indicator data-testid="bar" />
        </Tabs.List>
      </Tabs.Root>,
    )
    const bar = screen.getByTestId("bar")
    await vi.waitFor(() => expect(bar.hidden).toBe(false))
    expect(bar.style.getPropertyValue("--width")).toBe(`${tab("Alpha").offsetWidth}px`)
    await userEvent.click(tab("Bravo bravo"))
    await vi.waitFor(() =>
      expect(bar.style.getPropertyValue("--width")).toBe(`${tab("Bravo bravo").offsetWidth}px`),
    )
  })

  test("pass-through: className, rest props and ref on every part", () => {
    const refs = {
      root: createRef<HTMLDivElement>(),
      list: createRef<HTMLDivElement>(),
      trigger: createRef<HTMLButtonElement>(),
      content: createRef<HTMLDivElement>(),
    }
    render(
      <Tabs.Root ref={refs.root} defaultValue="a" className="r" data-testid="root">
        <Tabs.List ref={refs.list} className="l" data-testid="list" aria-label="Letters">
          <Tabs.Trigger ref={refs.trigger} value="a" className="t" data-testid="trigger">
            A
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content ref={refs.content} value="a" className="c" data-testid="content">
          a
        </Tabs.Content>
      </Tabs.Root>,
    )
    expect(screen.getByTestId("root").className).toBe("parley-tabs r")
    for (const part of ["list", "trigger", "content"] as const) {
      expect(screen.getByTestId(part).className).toBe(part[0])
      expect(refs[part].current).toBe(screen.getByTestId(part))
    }
    expect(refs.root.current).toBe(screen.getByTestId("root"))
  })

  test("parts outside Tabs.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Tabs.Trigger value="x">X</Tabs.Trigger>)).toThrow(
      "Tabs.Trigger must be used inside Tabs.Root",
    )
    expect(() => render(<Tabs.Content value="x" />)).toThrow("Tabs.Content must be used inside Tabs.Root")
    error.mockRestore()
  })

  test("axe: default, focused panel, vertical with a disabled tab and an indicator", async () => {
    render(
      <div>
        <Settings />
        <Tabs.Root defaultValue="a" orientation="vertical">
          <Tabs.List aria-label="Letters">
            <Tabs.Trigger value="a">A</Tabs.Trigger>
            <Tabs.Trigger value="b" disabled>
              B
            </Tabs.Trigger>
            <Tabs.Indicator />
          </Tabs.List>
          <Tabs.Content value="a">a</Tabs.Content>
          <Tabs.Content value="b">b</Tabs.Content>
        </Tabs.Root>
      </div>,
    )
    await expectNoAxeViolations()
    await userEvent.click(tab("Voice"))
    await nextFrame()
    await expectNoAxeViolations()
  })
})
