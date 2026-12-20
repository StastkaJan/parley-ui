import { render, screen } from "@testing-library/react"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { Field } from "../field"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Meter } from "."
import { meterTone } from "./Meter"

describe("Meter", () => {
  test("a native meter named by its label, with value, min and max", () => {
    render(<Meter label="Disk" value={30} />)
    const meter = screen.getByRole("meter", { name: "Disk" })
    expect(meter.tagName).toBe("METER")
    expect((meter as HTMLMeterElement).value).toBe(30)
    expect((meter as HTMLMeterElement).min).toBe(0)
    expect((meter as HTMLMeterElement).max).toBe(100)
    expect(meter.closest(".parley-meter")?.hasAttribute("data-tone")).toBe(false)
  })

  test("inside Field: Field.Label names it and Field.Description describes it", () => {
    render(
      <Field.Root>
        <Field.Label>Disk</Field.Label>
        <Meter value={30} />
        <Field.Description>Of 512 GB.</Field.Description>
      </Field.Root>,
    )
    expect(screen.getByRole("meter", { name: "Disk" })).toHaveAccessibleDescription("Of 512 GB.")
    expect(document.querySelectorAll("label")).toHaveLength(1)
  })

  test("inside Field: an own aria-describedby comes first and keeps the Field's description; an own id is still named", () => {
    render(
      <>
        <p id="extra">Updated hourly.</p>
        <Field.Root>
          <Field.Label>Disk</Field.Label>
          <Meter id="disk" value={30} aria-describedby="extra" />
          <Field.Description>Of 512 GB.</Field.Description>
        </Field.Root>
      </>,
    )
    const meter = screen.getByRole("meter", { name: "Disk" })
    expect(meter.id).toBe("disk")
    expect(meter).toHaveAccessibleDescription("Updated hourly. Of 512 GB.")
  })

  test("dev warning only without a name: no label, Field.Label, outside label, aria-label, aria-labelledby or title", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    try {
      render(
        <>
          <Meter label="Named" value={3} max={10} />
          <Meter aria-label="Named" value={3} max={10} />
          <Meter title="Named" value={3} max={10} />
          <span id="outside-name">Named</span>
          <Meter aria-labelledby="outside-name" value={3} max={10} />
          <label htmlFor="outside">Named</label>
          <Meter id="outside" value={3} max={10} />
          <Field.Root>
            <Field.Label>Named</Field.Label>
            <Meter value={3} max={10} />
          </Field.Root>
        </>,
      )
      expect(warn).not.toHaveBeenCalled()
      render(<Meter title=" " value={3} max={10} />)
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("Meter has no accessible name"))
    } finally {
      warn.mockRestore()
    }
  })

  test("tone follows low, high and optimum", () => {
    const tone = (props: { value: number; low?: number; high?: number; optimum?: number }) => {
      const { unmount } = render(<Meter label="M" {...props} />)
      const result = screen.getByRole("meter").dataset.tone
      expect(screen.getByRole("meter").closest(".parley-meter")?.getAttribute("data-tone") ?? undefined).toBe(
        result,
      )
      unmount()
      return result
    }
    expect(tone({ value: 50, low: 20, high: 80 })).toBe("success")
    expect(tone({ value: 90, low: 20, high: 80 })).toBe("warning")
    expect(tone({ value: 95, low: 20, high: 80, optimum: 10 })).toBe("danger")
    expect(tone({ value: 5, low: 20, high: 80, optimum: 90 })).toBe("danger")
  })

  test("meterTone: every region and each boundary", () => {
    expect(meterTone(50, 0, 100)).toBeUndefined()
    expect(meterTone(20, 0, 100, 20, 80)).toBe("success")
    expect(meterTone(80, 0, 100, 20, 80)).toBe("success")
    expect(meterTone(19, 0, 100, 20, 80)).toBe("warning")
    expect(meterTone(81, 0, 100, 20, 80)).toBe("warning")
    expect(meterTone(20, 0, 100, 20, 80, 0)).toBe("success")
    expect(meterTone(21, 0, 100, 20, 80, 0)).toBe("warning")
    expect(meterTone(80, 0, 100, 20, 80, 0)).toBe("warning")
    expect(meterTone(81, 0, 100, 20, 80, 0)).toBe("danger")
    expect(meterTone(80, 0, 100, 20, 80, 100)).toBe("success")
    expect(meterTone(79, 0, 100, 20, 80, 100)).toBe("warning")
    expect(meterTone(20, 0, 100, 20, 80, 100)).toBe("warning")
    expect(meterTone(19, 0, 100, 20, 80, 100)).toBe("danger")
    expect(meterTone(-5, 0, 100, 20, 80, 100)).toBe("danger")
    expect(meterTone(500, 0, 100, 20, 80, 100)).toBe("success")
    expect(meterTone(50, 0, 100, 90, 10)).toBe("success")
    expect(meterTone(0, 0, 0, 0, 0, 0)).toBe("success")
  })

  test("showValue: a percent of the range in the provider locale; formatValue sets aria-valuetext", () => {
    const { rerender } = render(<Meter label="Battery" value={15} min={10} max={20} showValue />)
    expect(screen.getByText("50%")).toBeTruthy()
    expect(screen.getByRole("meter").hasAttribute("aria-valuetext")).toBe(false)
    rerender(
      <ParleyProvider locale="cs">
        <Meter label="Baterie" value={15} min={10} max={20} showValue />
      </ParleyProvider>,
    )
    expect(document.querySelector('[data-part="value-text"]')?.textContent).toBe(
      new Intl.NumberFormat("cs", { style: "percent" }).format(0.5),
    )
    rerender(
      <Meter
        label="Storage"
        value={7}
        max={10}
        showValue
        formatValue={(v, _min, max) => `${v} of ${max} GB`}
      />,
    )
    expect(screen.getByRole("meter", { name: "Storage" }).getAttribute("aria-valuetext")).toBe("7 of 10 GB")
    expect(screen.getByText("7 of 10 GB")).toBeTruthy()
  })

  test("wrapper rule: style on the wrapper; aria-label and ref on the <meter>", () => {
    const ref = createRef<HTMLMeterElement>()
    render(<Meter label="CPU" aria-label="Processor" value={0.5} style={{ marginTop: "7px" }} ref={ref} />)
    const meter = screen.getByRole("meter", { name: "Processor" })
    expect(ref.current).toBe(meter)
    expect(meter.style.marginTop).toBe("")
    expect(meter.parentElement?.style.marginTop).toBe("7px")
    expect(meter.parentElement?.hasAttribute("aria-label")).toBe(false)
  })

  test("pass-through: className on the wrapper, rest props and ref on the <meter>", () => {
    const ref = createRef<HTMLMeterElement>()
    render(<Meter ref={ref} label="CPU" value={1} className="mine" data-testid="m" id="m1" />)
    const meter = screen.getByTestId("m")
    expect(ref.current).toBe(meter)
    expect(meter.id).toBe("m1")
    expect(screen.getByRole("meter", { name: "CPU" })).toBe(meter)
    expect(meter.parentElement?.className).toBe("parley-meter mine")
  })

  test("axe: neutral and every tone", async () => {
    render(
      <div>
        <Meter label="Neutral" value={40} showValue />
        <Meter label="Good" value={50} low={20} high={80} showValue />
        <Meter label="Fair" value={90} low={20} high={80} showValue />
        <Meter label="Poor" value={95} low={20} high={80} optimum={0} showValue />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
