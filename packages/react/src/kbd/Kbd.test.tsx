import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test } from "vitest"
import { expectNoAxeViolations } from "../test/axe"
import { Kbd } from "."

describe("Kbd", () => {
  test("a <kbd> with its text, md by default", () => {
    render(<Kbd>Esc</Kbd>)
    const key = screen.getByText("Esc")
    expect(key.tagName).toBe("KBD")
    expect(key.dataset.size).toBe("md")
  })

  test("keyboard: not a Tab stop", async () => {
    render(
      <>
        <Kbd>Esc</Kbd>
        <button type="button">Next</button>
      </>,
    )
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button"))
  })

  test("nested keys form a shortcut", () => {
    render(
      <Kbd data-testid="combo">
        <Kbd>Ctrl</Kbd>+<Kbd>K</Kbd>
      </Kbd>,
    )
    expect(screen.getByTestId("combo").textContent).toBe("Ctrl+K")
  })

  test("pass-through: className merges, rest props and ref reach the kbd", () => {
    const ref = createRef<HTMLElement>()
    render(
      <Kbd ref={ref} className="mine" title="Escape" size="sm">
        Esc
      </Kbd>,
    )
    const key = screen.getByText("Esc")
    expect(ref.current).toBe(key)
    expect(key.className).toBe("parley-kbd mine")
    expect(key.title).toBe("Escape")
    expect(key.dataset.size).toBe("sm")
  })

  test("axe: both sizes, light and dark", async () => {
    render(
      <div>
        <Kbd size="sm">Tab</Kbd>
        <Kbd>Enter</Kbd>
        <div data-parley-color-scheme="dark" style={{ background: "var(--parley-color-bg)" }}>
          <Kbd size="sm">Tab</Kbd>
          <Kbd>Enter</Kbd>
        </div>
      </div>,
    )
    await expectNoAxeViolations()
  })
})
