import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { expectNoAxeViolations } from "../test/axe"
import { Toggle } from "."

describe("Toggle", () => {
  test("renders a native button with its name, not pressed by default", () => {
    render(<Toggle>Bold</Toggle>)
    const toggle = screen.getByRole("button", { name: "Bold", pressed: false })
    expect(toggle.tagName).toBe("BUTTON")
    expect(toggle.getAttribute("type")).toBe("button")
    expect(toggle.dataset.state).toBe("off")
    expect(toggle.dataset.variant).toBe("outline")
    expect(toggle.dataset.size).toBe("md")
  })

  test("keyboard: Tab reaches it, Space and Enter flip aria-pressed (uncontrolled)", async () => {
    const onPressedChange = vi.fn()
    render(<Toggle onPressedChange={onPressedChange}>Bold</Toggle>)
    const toggle = screen.getByRole("button")
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(toggle)
    expect(toggle.getAttribute("aria-pressed")).toBe("false")
    await userEvent.keyboard(" ")
    expect(toggle.getAttribute("aria-pressed")).toBe("true")
    expect(toggle.dataset.state).toBe("on")
    await userEvent.keyboard("{Enter}")
    expect(toggle.getAttribute("aria-pressed")).toBe("false")
    expect(document.activeElement).toBe(toggle)
    expect(onPressedChange.mock.calls).toEqual([[true], [false]])
  })

  test("defaultPressed starts it on", () => {
    render(<Toggle defaultPressed>Bold</Toggle>)
    expect(screen.getByRole("button", { pressed: true })).toBeTruthy()
  })

  test("controlled: follows the pressed prop and reports clicks", async () => {
    const onPressedChange = vi.fn()
    const { rerender } = render(
      <Toggle pressed={false} onPressedChange={onPressedChange}>
        Bold
      </Toggle>,
    )
    const toggle = screen.getByRole("button")
    await userEvent.click(toggle)
    expect(onPressedChange).toHaveBeenCalledWith(true)
    expect(toggle.getAttribute("aria-pressed")).toBe("false")
    rerender(
      <Toggle pressed onPressedChange={onPressedChange}>
        Bold
      </Toggle>,
    )
    expect(toggle.getAttribute("aria-pressed")).toBe("true")
  })

  test("controlled through state", async () => {
    function Controlled() {
      const [pressed, setPressed] = useState(true)
      return (
        <Toggle pressed={pressed} onPressedChange={setPressed}>
          Bold
        </Toggle>
      )
    }
    render(<Controlled />)
    await userEvent.click(screen.getByRole("button"))
    expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("false")
  })

  test("disabled does not toggle", async () => {
    const onPressedChange = vi.fn()
    render(
      <Toggle disabled onPressedChange={onPressedChange}>
        Bold
      </Toggle>,
    )
    await userEvent.click(screen.getByRole("button"))
    expect(onPressedChange).not.toHaveBeenCalled()
    expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("false")
  })

  test("an onClick that calls preventDefault stops the toggle", async () => {
    const onPressedChange = vi.fn()
    render(
      <Toggle onClick={(event) => event.preventDefault()} onPressedChange={onPressedChange}>
        Bold
      </Toggle>,
    )
    await userEvent.click(screen.getByRole("button"))
    expect(onPressedChange).not.toHaveBeenCalled()
    expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("false")
  })

  test("pass-through: className merges, rest props, onClick and ref reach the button", async () => {
    const ref = createRef<HTMLButtonElement>()
    const onClick = vi.fn()
    render(
      <Toggle ref={ref} className="mine" data-testid="t" id="x" onClick={onClick} variant="ghost" size="sm">
        Bold
      </Toggle>,
    )
    const toggle = screen.getByTestId("t")
    expect(ref.current).toBe(toggle)
    expect(toggle.className).toBe("parley-toggle mine")
    expect(toggle.id).toBe("x")
    expect(toggle.dataset.variant).toBe("ghost")
    expect(toggle.dataset.size).toBe("sm")
    await userEvent.click(toggle)
    expect(onClick).toHaveBeenCalledOnce()
    expect(toggle.getAttribute("aria-pressed")).toBe("true")
  })

  test("axe: off, on, disabled, every variant and size", async () => {
    render(
      <div>
        {(["outline", "ghost"] as const).map((variant) =>
          (["sm", "md", "lg"] as const).map((size) => (
            <Toggle key={variant + size} variant={variant} size={size}>
              {`${variant} ${size}`}
            </Toggle>
          )),
        )}
        <Toggle defaultPressed>On</Toggle>
        <Toggle defaultPressed variant="ghost">
          On ghost
        </Toggle>
        <Toggle disabled>Disabled</Toggle>
      </div>,
    )
    await expectNoAxeViolations()
  })
})
