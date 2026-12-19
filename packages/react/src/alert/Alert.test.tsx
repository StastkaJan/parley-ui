import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, type ComponentProps } from "react"
import { describe, expect, test } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Alert } from "."

const tones = ["info", "success", "warning", "danger"] as const

function Example(props: ComponentProps<typeof Alert.Root>) {
  return (
    <Alert.Root data-testid="alert" {...props}>
      <Alert.Title>Trial ends soon</Alert.Title>
      <Alert.Description>
        Your trial ends in 3 days. <a href="#billing">Add billing details</a>
      </Alert.Description>
    </Alert.Root>
  )
}

describe("Alert", () => {
  test("static by default: no role, info tone, the hidden tone name starts the text", () => {
    render(<Example />)
    const alert = screen.getByTestId("alert")
    expect(alert.getAttribute("role")).toBeNull()
    expect(screen.queryByRole("alert")).toBeNull()
    expect(screen.queryByRole("status")).toBeNull()
    expect(alert.dataset.tone).toBe("info")
    expect(alert.textContent).toMatch(/^NoteTrial ends soon/)
    expect(screen.getByText("Note").className).toBe("parley-visually-hidden")
  })

  test("each tone has its own hidden name and a hidden icon", () => {
    const names = { info: "Note", success: "Success", warning: "Warning", danger: "Error" }
    const icons = new Set<string>()
    for (const tone of tones) {
      const { unmount } = render(<Example tone={tone} />)
      const alert = screen.getByTestId("alert")
      expect(alert.dataset.tone).toBe(tone)
      expect(alert.textContent!.startsWith(names[tone])).toBe(true)
      const icon = alert.querySelector("svg")!
      expect(icon.getAttribute("aria-hidden")).toBe("true")
      icons.add(icon.innerHTML)
      unmount()
    }
    expect(icons.size).toBe(4)
  })

  test("role alert and status pass through for dynamic alerts", () => {
    const { rerender } = render(<Example tone="danger" role="alert" />)
    expect(screen.getByRole("alert").textContent).toMatch(/^ErrorTrial ends soon/)
    rerender(<Example tone="success" role="status" />)
    expect(screen.getByRole("status").textContent).toMatch(/^SuccessTrial ends soon/)
  })

  test("keyboard: the alert is not a tab stop; Tab reaches the link inside", async () => {
    render(<Example />)
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Add billing details" }))
  })

  test("pass-through on every part", () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Alert.Root ref={ref} className="r" id="a" tone="warning">
        <Alert.Title className="t">Title</Alert.Title>
        <Alert.Description className="d">Body</Alert.Description>
      </Alert.Root>,
    )
    expect(ref.current?.id).toBe("a")
    expect(ref.current?.className).toBe("parley-alert r")
    expect(screen.getByText("Title").className).toBe("parley-alert-title t")
    expect(screen.getByText("Body").className).toBe("parley-alert-description d")
  })

  test("messages: the prop and the provider change the tone name", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ alert: { warning: "Upozornění" } }}>
        <Example tone="warning" />
      </ParleyProvider>,
    )
    expect(screen.getByText("Upozornění")).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ alert: { warning: "Upozornění" } }}>
        <Example tone="warning" messages={{ warning: "Pozor" }} />
      </ParleyProvider>,
    )
    expect(screen.getByText("Pozor")).toBeTruthy()
  })

  test("axe: every tone, and as a live alert", async () => {
    render(
      <div>
        {tones.map((tone) => (
          <Example key={tone} tone={tone} data-testid={tone} />
        ))}
        <Example tone="danger" role="alert" data-testid="live" />
      </div>,
    )
    await expectNoAxeViolations()
  })

  test("the info tone draws with --parley-color-info, not the primary colour", () => {
    render(
      <>
        <Alert.Root data-testid="info">Note</Alert.Root>
        <span data-testid="info-token" style={{ color: "var(--parley-color-info)" }} />
        <span data-testid="primary-token" style={{ color: "var(--parley-color-primary)" }} />
      </>,
    )
    const icon = screen.getByTestId("info").querySelector<SVGElement>('[data-part="icon"]')!
    const color = (id: string) => getComputedStyle(screen.getByTestId(id)).color
    expect(getComputedStyle(icon).color).toBe(color("info-token"))
    expect(color("info-token")).not.toBe(color("primary-token"))
  })

  test("the tinted background keeps the tone's hue: info is bluish, not pink", () => {
    render(
      <>
        <Alert.Root data-testid="info">Note</Alert.Root>
        <Alert.Root data-testid="danger" tone="danger">
          Error
        </Alert.Root>
      </>,
    )
    const rgb = (id: string) => {
      const context = document.createElement("canvas").getContext("2d")!
      context.fillStyle = getComputedStyle(screen.getByTestId(id)).backgroundColor
      context.fillRect(0, 0, 1, 1)
      const [r, , b] = context.getImageData(0, 0, 1, 1).data
      return { r: r!, b: b! }
    }
    expect(rgb("info").b).toBeGreaterThan(rgb("info").r)
    expect(rgb("danger").r).toBeGreaterThan(rgb("danger").b)
  })
})
