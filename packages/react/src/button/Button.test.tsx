import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { cdp } from "vitest/browser"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Button } from "."

describe("Button", () => {
  test("renders a native button with its name, type=button by default", () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole("button", { name: "Save" })
    expect(button.tagName).toBe("BUTTON")
    expect(button.getAttribute("type")).toBe("button")
    expect(button.dataset.variant).toBe("solid")
    expect(button.dataset.tone).toBe("primary")
    expect(button.dataset.size).toBe("md")
  })

  test("keyboard: Enter and Space activate, Tab reaches it", async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    const button = screen.getByRole("button")
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(button)
    await userEvent.keyboard("{Enter}")
    await userEvent.keyboard(" ")
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  test("disabled does not fire", async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    )
    await userEvent.click(screen.getByRole("button"))
    expect(onClick).not.toHaveBeenCalled()
  })

  test("loading: busy, focusable, ignores clicks, adds Loading to the name", async () => {
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Save</Button>)
    const button = screen.getByRole("button")
    button.focus()
    rerender(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    )
    expect(button.getAttribute("aria-busy")).toBe("true")
    expect(button.getAttribute("aria-disabled")).toBe("true")
    expect(document.activeElement).toBe(button)
    expect(button).toHaveAccessibleName("Save Loading")
    await userEvent.click(button)
    await userEvent.keyboard("{Enter}")
    expect(onClick).not.toHaveBeenCalled()
  })

  test("loading hides the label with opacity, which forced colors keep, and the name stays", async () => {
    await cdp().send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] })
    try {
      render(<Button loading>Save</Button>)
      const button = screen.getByRole("button")
      expect(matchMedia("(forced-colors: active)").matches).toBe(true)
      expect(getComputedStyle(screen.getByText("Save")).opacity).toBe("0")
      expect(button).toHaveAccessibleName("Save Loading")
    } finally {
      await cdp().send("Emulation.setEmulatedMedia", { features: [] })
    }
  })

  test("loading keeps the width", () => {
    const { rerender } = render(<Button>Save changes</Button>)
    const width = screen.getByRole("button").getBoundingClientRect().width
    rerender(<Button loading>Save changes</Button>)
    expect(screen.getByRole("button").getBoundingClientRect().width).toBe(width)
  })

  test("submit type submits its form", async () => {
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault())
    render(
      <form onSubmit={(e) => onSubmit(e.nativeEvent as SubmitEvent)}>
        <Button type="submit">Send</Button>
      </form>,
    )
    await userEvent.click(screen.getByRole("button"))
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  test("a loading submit button does not submit its form, by click or by Enter in a field", async () => {
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault())
    render(
      <form aria-label="Profile" onSubmit={(e) => onSubmit(e.nativeEvent as SubmitEvent)}>
        <input aria-label="Name" />
        <Button type="submit" loading>
          Save
        </Button>
      </form>,
    )
    await userEvent.click(screen.getByRole("button"))
    await userEvent.type(screen.getByRole("textbox"), "Jana{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test("iconOnly needs a name", () => {
    // @ts-expect-error an icon-only button without aria-label or aria-labelledby
    const missing = <Button iconOnly>×</Button>
    expect(missing).toBeTruthy()
    render(
      <Button iconOnly aria-label="Close">
        ×
      </Button>,
    )
    expect(screen.getByRole("button", { name: "Close" }).dataset.iconOnly).toBe("true")
  })

  test("pass-through: className merges, rest props and ref reach the button", () => {
    const ref = createRef<HTMLButtonElement>()
    render(
      <Button ref={ref} className="mine" data-testid="b" id="x" data-part="custom">
        Save
      </Button>,
    )
    const button = screen.getByTestId("b")
    expect(ref.current).toBe(button)
    expect(button.className).toBe("parley-button mine")
    expect(button.id).toBe("x")
    expect(button.dataset.part).toBe("custom")
  })

  test("messages: the prop and the provider change the loading text", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ button: { loading: "Načítání" } }}>
        <Button loading>Uložit</Button>
      </ParleyProvider>,
    )
    expect(screen.getByRole("button")).toHaveAccessibleName("Uložit Načítání")
    rerender(
      <ParleyProvider messages={{ button: { loading: "Načítání" } }}>
        <Button loading messages={{ loading: "Ukládám" }}>
          Uložit
        </Button>
      </ParleyProvider>,
    )
    expect(screen.getByRole("button")).toHaveAccessibleName("Uložit Ukládám")
  })

  test("meets the 24px minimum target in the smallest size", () => {
    render(
      <Button size="sm" iconOnly aria-label="Add">
        +
      </Button>,
    )
    const { width, height } = screen.getByRole("button").getBoundingClientRect()
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(24)
  })

  test("axe: default, every variant, disabled and loading", async () => {
    render(
      <div>
        {(["solid", "soft", "outline", "ghost"] as const).map((variant) =>
          (["primary", "neutral", "danger", "success"] as const).map((tone) => (
            <Button key={variant + tone} variant={variant} tone={tone}>
              {`${variant} ${tone}`}
            </Button>
          )),
        )}
        <Button disabled>Disabled</Button>
        <Button loading>Loading</Button>
      </div>,
    )
    await expectNoAxeViolations()
  })
})
