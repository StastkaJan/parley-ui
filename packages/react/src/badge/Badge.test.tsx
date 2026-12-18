import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test } from "vitest"
import { expectNoAxeViolations } from "../test/axe"
import { Badge } from "."

const variants = ["solid", "soft", "outline"] as const
const tones = ["neutral", "primary", "danger", "success", "warning"] as const

function All() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
      {variants.map((variant) =>
        tones.map((tone) =>
          (["sm", "md"] as const).map((size) => (
            <Badge key={variant + tone + size} variant={variant} tone={tone} size={size}>
              {`${variant} ${tone}`}
            </Badge>
          )),
        ),
      )}
    </div>
  )
}

describe("Badge", () => {
  test("a non-interactive span with its text and defaults", () => {
    render(<Badge>New</Badge>)
    const badge = screen.getByText("New")
    expect(badge.tagName).toBe("SPAN")
    expect(badge.getAttribute("role")).toBeNull()
    expect(badge.tabIndex).toBe(-1)
    expect(badge.dataset.variant).toBe("soft")
    expect(badge.dataset.tone).toBe("neutral")
    expect(badge.dataset.size).toBe("md")
  })

  test("keyboard: not a Tab stop", async () => {
    render(
      <>
        <Badge>New</Badge>
        <button type="button">Next</button>
      </>,
    )
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }))
  })

  test("pass-through: className merges, rest props and ref reach the span", () => {
    const ref = createRef<HTMLSpanElement>()
    render(
      <Badge ref={ref} className="mine" data-testid="b" id="x" variant="solid" tone="danger" size="sm">
        3
      </Badge>,
    )
    const badge = screen.getByTestId("b")
    expect(ref.current).toBe(badge)
    expect(badge.className).toBe("parley-badge mine")
    expect(badge.id).toBe("x")
    expect([badge.dataset.variant, badge.dataset.tone, badge.dataset.size]).toEqual(["solid", "danger", "sm"])
  })

  test("axe: every variant, tone and size in light", async () => {
    render(<All />)
    await expectNoAxeViolations()
  })

  test("axe: every variant, tone and size in dark", async () => {
    render(
      <>
        <Badge variant="solid">light</Badge>
        <div
          data-parley-color-scheme="dark"
          style={{ background: "var(--parley-color-bg)", padding: "1rem" }}
        >
          <Badge variant="solid">dark</Badge>
          <All />
        </div>
      </>,
    )
    const bg = (text: string) => getComputedStyle(screen.getByText(text)).backgroundColor
    expect(bg("dark")).not.toBe(bg("light"))
    await expectNoAxeViolations(screen.getByText("dark").parentElement!)
  })
})
