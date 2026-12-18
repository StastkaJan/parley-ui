import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test } from "vitest"
import { Spinner } from "../spinner"
import { expectNoAxeViolations } from "../test/axe"
import { Skeleton } from "."

describe("Skeleton", () => {
  test("hidden from assistive technology, text shape by default", () => {
    render(<Skeleton data-testid="s" />)
    const skeleton = screen.getByTestId("s")
    expect(skeleton.getAttribute("aria-hidden")).toBe("true")
    expect(skeleton.dataset.shape).toBe("text")
  })

  test("keyboard: not focusable; Tab passes over it", async () => {
    render(
      <>
        <Skeleton />
        <button type="button">Next</button>
      </>,
    )
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }))
  })

  test("shapes: text is one line tall, circle is round and square, style sets the size", () => {
    render(
      <div style={{ inlineSize: "300px", lineHeight: "20px" }}>
        <Skeleton data-testid="text" />
        <Skeleton shape="circle" data-testid="circle" />
        <Skeleton shape="rect" data-testid="rect" style={{ blockSize: "120px" }} />
      </div>,
    )
    expect(screen.getByTestId("text").getBoundingClientRect().height).toBe(20)
    const circle = screen.getByTestId("circle")
    const { width, height } = circle.getBoundingClientRect()
    expect(width).toBe(height)
    expect(getComputedStyle(circle).borderRadius).not.toBe("0px")
    expect(screen.getByTestId("rect").getBoundingClientRect()).toMatchObject({ width: 300, height: 120 })
  })

  test("shimmers only without a reduced-motion preference", () => {
    render(<Skeleton data-testid="s" />)
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    expect(getComputedStyle(screen.getByTestId("s")).animationName).toBe(
      reduce ? "none" : "parley-skeleton-shimmer",
    )
  })

  test("pass-through: className, rest props and ref on the div", () => {
    const ref = createRef<HTMLDivElement>()
    render(<Skeleton ref={ref} className="mine" data-testid="s" id="x" />)
    const skeleton = screen.getByTestId("s")
    expect(ref.current).toBe(skeleton)
    expect(skeleton.className).toBe("parley-skeleton mine")
    expect(skeleton.id).toBe("x")
  })

  test("axe: every shape inside a busy region announced by a Spinner", async () => {
    render(
      <section aria-busy="true" aria-label="Messages">
        <Spinner label="Loading messages" />
        <Skeleton shape="circle" />
        <Skeleton />
        <Skeleton shape="rect" />
      </section>,
    )
    expect(screen.getByRole("region", { name: "Messages" }).getAttribute("aria-busy")).toBe("true")
    await expectNoAxeViolations()
  })
})
