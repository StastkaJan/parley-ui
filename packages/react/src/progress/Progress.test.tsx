import { render, screen } from "@testing-library/react"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { Field } from "../field"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Progress } from "."

describe("Progress", () => {
  test("a native progressbar named by its label, with value and max", () => {
    render(<Progress label="Upload" value={30} />)
    const bar = screen.getByRole("progressbar", { name: "Upload" })
    expect(bar.tagName).toBe("PROGRESS")
    expect((bar as HTMLProgressElement).value).toBe(30)
    expect((bar as HTMLProgressElement).max).toBe(100)
    expect(bar.dataset.state).toBe("loading")
    expect(bar.closest(".parley-progress")?.getAttribute("data-state")).toBe("loading")
    expect(bar.matches(":indeterminate")).toBe(false)
    expect(screen.queryByText("30%")).toBeNull()
  })

  test("no value is indeterminate; a value at max is complete; back to indeterminate works", () => {
    const { rerender } = render(<Progress label="Upload" />)
    const bar = screen.getByRole("progressbar", { name: "Upload" })
    expect(bar.matches(":indeterminate")).toBe(true)
    expect(bar.hasAttribute("value")).toBe(false)
    expect(bar.dataset.state).toBe("indeterminate")
    rerender(<Progress label="Upload" value={5} max={5} />)
    expect(bar.matches(":indeterminate")).toBe(false)
    expect(bar.dataset.state).toBe("complete")
    rerender(<Progress label="Upload" value={null} />)
    expect(bar.matches(":indeterminate")).toBe(true)
  })

  test("showValue: a percent in the provider locale, clamped to 0–100 %", () => {
    const { rerender } = render(<Progress label="Upload" value={25} showValue />)
    expect(screen.getByText("25%")).toBeTruthy()
    rerender(<Progress label="Upload" value={150} showValue />)
    expect(screen.getByText("100%")).toBeTruthy()
    rerender(
      <ParleyProvider locale="cs">
        <Progress label="Nahrávání" value={1} max={4} showValue />
      </ParleyProvider>,
    )
    expect(document.querySelector('[data-part="value-text"]')?.textContent).toBe(
      new Intl.NumberFormat("cs", { style: "percent" }).format(0.25),
    )
    rerender(<Progress label="Upload" showValue />)
    expect(document.querySelector('[data-part="value-text"]')).toBeNull()
  })

  test("showValue: a negative value shows 0 %", () => {
    render(<Progress label="Upload" value={-5} showValue />)
    expect(screen.getByText("0%")).toBeTruthy()
  })

  test("max 0 shows 0 %, not NaN, is not complete, and the native bar is empty", () => {
    const { rerender } = render(<Progress label="Upload" value={0} max={0} showValue />)
    expect(screen.getByText("0%")).toBeTruthy()
    expect(screen.getByRole("progressbar").dataset.state).toBe("loading")
    rerender(<Progress label="Upload" value={5} max={0} showValue />)
    expect((screen.getByRole("progressbar") as HTMLProgressElement).position).toBe(0)
    expect(screen.getByText("0%")).toBeTruthy()
  })

  test("formatValue: the visible text and aria-valuetext", () => {
    render(<Progress label="Files" value={3} max={10} showValue formatValue={(v, max) => `${v} of ${max}`} />)
    const bar = screen.getByRole("progressbar", { name: "Files" })
    expect(bar.getAttribute("aria-valuetext")).toBe("3 of 10")
    expect(screen.getByText("3 of 10")).toBeTruthy()
  })

  test("inside Field: an own aria-describedby comes first and keeps the Field's description", () => {
    render(
      <>
        <p id="extra">Do not close the tab.</p>
        <Field.Root>
          <Field.Label>Backup</Field.Label>
          <Progress value={10} aria-describedby="extra" />
          <Field.Description>About a minute left.</Field.Description>
        </Field.Root>
      </>,
    )
    expect(screen.getByRole("progressbar", { name: "Backup" })).toHaveAccessibleDescription(
      "Do not close the tab. About a minute left.",
    )
  })

  test("dev warning only without a name: no label, Field.Label, outside label, aria-label, aria-labelledby or title", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    try {
      render(
        <>
          <Progress label="Named" value={3} max={10} />
          <Progress aria-label="Named" value={3} max={10} />
          <Progress title="Named" value={3} max={10} />
          <span id="outside-name">Named</span>
          <Progress aria-labelledby="outside-name" value={3} max={10} />
          <label htmlFor="outside">Named</label>
          <Progress id="outside" value={3} max={10} />
          <Field.Root>
            <Field.Label>Named</Field.Label>
            <Progress value={3} max={10} />
          </Field.Root>
        </>,
      )
      expect(warn).not.toHaveBeenCalled()
      render(<Progress title=" " value={3} max={10} />)
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("Progress has no accessible name"))
    } finally {
      warn.mockRestore()
    }
  })

  test("inside Field: an own id is still named by Field.Label", () => {
    render(
      <Field.Root>
        <Field.Label>Backup</Field.Label>
        <Progress id="backup" value={10} />
      </Field.Root>,
    )
    expect(screen.getByRole("progressbar", { name: "Backup" }).id).toBe("backup")
  })

  test("inside Field: Field.Label names it and Field.Description describes it", () => {
    render(
      <Field.Root>
        <Field.Label>Backup</Field.Label>
        <Progress value={10} />
        <Field.Description>About a minute left.</Field.Description>
      </Field.Root>,
    )
    expect(screen.getByRole("progressbar", { name: "Backup" })).toHaveAccessibleDescription(
      "About a minute left.",
    )
  })

  test("indeterminate motion only without a reduced-motion preference", () => {
    render(<Progress aria-label="Working" />)
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    expect(getComputedStyle(screen.getByRole("progressbar")).animationName).toBe(
      reduce ? "none" : "parley-progress-slide",
    )
  })

  test("wrapper rule: style on the wrapper; aria-label and ref on the <progress>", () => {
    const ref = createRef<HTMLProgressElement>()
    render(<Progress aria-label="Upload" value={50} style={{ marginTop: "7px" }} ref={ref} />)
    const bar = screen.getByRole("progressbar", { name: "Upload" })
    expect(ref.current).toBe(bar)
    expect(bar.style.marginTop).toBe("")
    expect(bar.closest<HTMLElement>(".parley-progress")?.style.marginTop).toBe("7px")
    expect(bar.closest(".parley-progress")?.hasAttribute("aria-label")).toBe(false)
  })

  test("pass-through: className on the wrapper, rest props and ref on the <progress>", () => {
    const ref = createRef<HTMLProgressElement>()
    render(<Progress ref={ref} value={1} aria-label="Sync" className="mine" data-testid="bar" id="p1" />)
    const bar = screen.getByTestId("bar")
    expect(ref.current).toBe(bar)
    expect(bar.id).toBe("p1")
    expect(screen.getByRole("progressbar", { name: "Sync" })).toBe(bar)
    expect(bar.parentElement?.className).toBe("parley-progress mine")
  })

  test("axe: determinate, indeterminate, complete, in a Field", async () => {
    render(
      <div>
        <Progress label="One" value={40} showValue />
        <Progress label="Two" />
        <Progress label="Three" value={100} showValue />
        <Field.Root>
          <Field.Label>Four</Field.Label>
          <Progress value={10} />
        </Field.Root>
      </div>,
    )
    await expectNoAxeViolations()
  })
})
