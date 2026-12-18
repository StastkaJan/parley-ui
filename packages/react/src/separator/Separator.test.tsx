import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test } from "vitest"
import { expectNoAxeViolations } from "../test/axe"
import { Separator } from "."

describe("Separator", () => {
  test("horizontal is an <hr> with the separator role", () => {
    render(<Separator />)
    const separator = screen.getByRole("separator")
    expect(separator.tagName).toBe("HR")
    expect(separator.dataset.orientation).toBe("horizontal")
    expect(separator.getAttribute("aria-orientation")).toBeNull()
    expect(separator.getBoundingClientRect().height).toBe(1)
  })

  test("vertical is a div with role=separator and aria-orientation", () => {
    render(
      <div style={{ display: "flex", blockSize: "2rem" }}>
        <span>A</span>
        <Separator orientation="vertical" />
        <span>B</span>
      </div>,
    )
    const separator = screen.getByRole("separator")
    expect(separator.tagName).toBe("DIV")
    expect(separator.getAttribute("aria-orientation")).toBe("vertical")
    const { width, height } = separator.getBoundingClientRect()
    expect([width, height]).toEqual([1, 32])
  })

  test("decorative is hidden from the accessibility tree in both orientations", () => {
    render(
      <>
        <Separator decorative data-testid="h" />
        <Separator decorative orientation="vertical" data-testid="v" />
      </>,
    )
    expect(screen.queryByRole("separator")).toBeNull()
    expect(screen.getByTestId("h").getAttribute("role")).toBe("none")
    expect(screen.getByTestId("v").getAttribute("role")).toBe("none")
    expect(screen.getByTestId("v").dataset.orientation).toBe("vertical")
  })

  test("keyboard: not a Tab stop", async () => {
    render(
      <>
        <Separator />
        <button type="button">Next</button>
      </>,
    )
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button"))
  })

  test("pass-through: className merges, rest props and ref reach the element", () => {
    const ref = createRef<HTMLDivElement>()
    const { rerender } = render(<Separator ref={ref} className="mine" id="x" />)
    expect(ref.current).toBe(screen.getByRole("separator"))
    expect(ref.current?.className).toBe("parley-separator mine")
    expect(ref.current?.id).toBe("x")
    rerender(<Separator ref={ref} orientation="vertical" className="mine" />)
    expect(ref.current).toBe(screen.getByRole("separator"))
    expect(ref.current?.className).toBe("parley-separator mine")
  })

  test("axe: horizontal, vertical, decorative", async () => {
    render(
      <div style={{ display: "flex", blockSize: "2rem" }}>
        <Separator />
        <Separator orientation="vertical" />
        <Separator decorative />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
