import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test } from "vitest"
import { expectNoAxeViolations } from "../test/axe"
import { VisuallyHidden } from "."

function IconButton() {
  return (
    <button type="button">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" />
      </svg>
      <VisuallyHidden>Close</VisuallyHidden>
    </button>
  )
}

describe("VisuallyHidden", () => {
  test("its text names the control it sits in", () => {
    render(<IconButton />)
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy()
  })

  test("takes no visible space: clipped to 1px and out of the flow", () => {
    render(<VisuallyHidden>Hidden text</VisuallyHidden>)
    const span = screen.getByText("Hidden text")
    expect(span.tagName).toBe("SPAN")
    const { width, height } = span.getBoundingClientRect()
    expect([width, height]).toEqual([1, 1])
    const style = getComputedStyle(span)
    expect(style.position).toBe("absolute")
    expect(style.clipPath).toBe("inset(50%)")
  })

  test("keyboard: Tab skips it and reaches the control it names", async () => {
    render(<IconButton />)
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }))
  })

  test("pass-through: className merges, rest props and ref reach the span", () => {
    const ref = createRef<HTMLSpanElement>()
    render(
      <VisuallyHidden ref={ref} className="mine" id="x" data-testid="vh">
        Text
      </VisuallyHidden>,
    )
    const span = screen.getByTestId("vh")
    expect(ref.current).toBe(span)
    expect(span.className).toBe("parley-visually-hidden mine")
    expect(span.id).toBe("x")
  })

  test("axe", async () => {
    render(<IconButton />)
    await expectNoAxeViolations()
  })
})
