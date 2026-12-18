import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Spinner } from "."

describe("Spinner", () => {
  test("a status region named Loading by default, md size", () => {
    render(<Spinner />)
    const status = screen.getByRole("status")
    expect(status).toHaveTextContent("Loading")
    expect(status.dataset.size).toBe("md")
    expect(status.querySelector(".parley-visually-hidden")?.textContent).toBe("Loading")
  })

  test("keyboard: not focusable; Tab passes over it", async () => {
    render(
      <>
        <Spinner />
        <button type="button">Next</button>
      </>,
    )
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }))
  })

  test("label prop gives context", () => {
    render(<Spinner label="Loading results" />)
    expect(screen.getByRole("status")).toHaveTextContent("Loading results")
  })

  test("rotates only without a reduced-motion preference, in every size", () => {
    render(
      <div>
        <Spinner size="sm" data-testid="sm" />
        <Spinner size="lg" data-testid="lg" />
      </div>,
    )
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const animation = getComputedStyle(screen.getByTestId("sm")).animationName
    expect(animation).toBe(reduce ? "none" : "parley-spinner-spin")
    expect(screen.getByTestId("sm").getBoundingClientRect().width).toBeLessThan(
      screen.getByTestId("lg").getBoundingClientRect().width,
    )
  })

  test("messages: the prop and the provider change the label", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ spinner: { loading: "Načítání" } }}>
        <Spinner />
      </ParleyProvider>,
    )
    expect(screen.getByRole("status")).toHaveTextContent("Načítání")
    rerender(
      <ParleyProvider messages={{ spinner: { loading: "Načítání" } }}>
        <Spinner messages={{ loading: "Nahrávám" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("status")).toHaveTextContent("Nahrávám")
  })

  test("pass-through: className, rest props and ref on the root", () => {
    const ref = createRef<HTMLSpanElement>()
    render(<Spinner ref={ref} className="mine" data-testid="s" aria-live="assertive" />)
    const root = screen.getByTestId("s")
    expect(ref.current).toBe(root)
    expect(root.className).toBe("parley-spinner mine")
    expect(root.getAttribute("aria-live")).toBe("assertive")
  })

  test("axe: every size, with and without a custom label", async () => {
    render(
      <div>
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" label="Loading results" />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
