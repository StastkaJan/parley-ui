import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test } from "vitest"
import { Button } from "../button"
import { expectNoAxeViolations } from "../test/axe"
import { Card, type CardRootProps } from "."

function Example(props: CardRootProps) {
  return (
    <Card.Root data-testid="card" {...props}>
      <Card.Header>
        <Card.Title>Team plan</Card.Title>
        <Card.Description>For up to 10 people.</Card.Description>
      </Card.Header>
      <Card.Body>Shared inboxes and reports.</Card.Body>
      <Card.Footer>
        <Button>Choose plan</Button>
      </Card.Footer>
    </Card.Root>
  )
}

describe("Card", () => {
  test("the title is a level 3 heading by default; outline by default", () => {
    render(<Example />)
    const heading = screen.getByRole("heading", { name: "Team plan", level: 3 })
    expect(heading.tagName).toBe("H3")
    expect(screen.getByTestId("card").dataset.variant).toBe("outline")
  })

  test("level picks h2 to h6", () => {
    for (const level of [2, 3, 4, 5, 6] as const) {
      const { unmount } = render(<Card.Title headingLevel={level}>Title</Card.Title>)
      expect(screen.getByRole("heading", { level }).tagName).toBe(`H${level}`)
      unmount()
    }
  })

  test("keyboard: the card is not a tab stop; Tab goes straight to the controls inside", async () => {
    render(<Example />)
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Choose plan" }))
    expect(screen.getByTestId("card").tabIndex).toBe(-1)
  })

  test("pass-through on every part; a labelled region passes through", () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Card.Root ref={ref} className="r" role="region" aria-labelledby="t" variant="filled">
        <Card.Header className="h">
          <Card.Title id="t" className="t">
            Plan
          </Card.Title>
          <Card.Description className="d">Desc</Card.Description>
        </Card.Header>
        <Card.Body className="c">Body</Card.Body>
        <Card.Footer className="f">Foot</Card.Footer>
      </Card.Root>,
    )
    const region = screen.getByRole("region", { name: "Plan" })
    expect(ref.current).toBe(region)
    expect(region.className).toBe("parley-card r")
    expect(region.dataset.variant).toBe("filled")
    expect(screen.getByText("Plan").className).toBe("parley-card-title t")
    expect(screen.getByText("Desc").className).toBe("parley-card-description d")
    expect(screen.getByText("Body").className).toBe("parley-card-body c")
    expect(screen.getByText("Body").dataset.part).toBe("body")
    expect(screen.getByText("Foot").className).toBe("parley-card-footer f")
    expect(screen.getByText("Desc").parentElement!.className).toBe("parley-card-header h")
  })

  test("axe: every variant", async () => {
    render(
      <div>
        <Example variant="outline" />
        <Example variant="elevated" />
        <Example variant="filled" />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
