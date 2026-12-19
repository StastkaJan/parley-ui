import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { cdp, page } from "vitest/browser"
import { Button } from "../button"
import { Field } from "../field"
import { Form } from "../form"
import { expectNoAxeViolations } from "../test/axe"
import { Switch } from "."

const decode = async (base64: string) => {
  const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob())
  const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!
  context.drawImage(bitmap, 0, 0)
  return context.getImageData(0, 0, bitmap.width, bitmap.height)
}

describe("Switch", () => {
  test("a native checkbox with role switch, named by its label, described by its description", () => {
    render(<Switch label="Voice input" description="Uses your microphone." />)
    const control = screen.getByRole("switch", { name: "Voice input" })
    expect(control.tagName).toBe("INPUT")
    expect(control.getAttribute("type")).toBe("checkbox")
    expect(control).toHaveAccessibleDescription("Uses your microphone.")
    expect(control).not.toBeChecked()
    expect(control.closest("label")?.dataset.size).toBe("md")
  })

  test("keyboard: Tab reaches it, Space toggles it", async () => {
    const onCheckedChange = vi.fn()
    render(<Switch label="Voice input" onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole("switch")
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(control)
    await userEvent.keyboard(" ")
    expect(control).toBeChecked()
    expect(control.dataset.state).toBe("checked")
    expect(control.closest("label")?.dataset.state).toBe("checked")
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard(" ")
    expect(control).not.toBeChecked()
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
  })

  test("the whole row toggles and is at least 24px tall in both sizes", async () => {
    const { rerender } = render(<Switch label="Voice input" size="sm" />)
    const row = screen.getByRole("switch").closest("label")!
    expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(24)
    await userEvent.click(screen.getByText("Voice input"))
    expect(screen.getByRole("switch")).toBeChecked()
    rerender(<Switch label="Voice input" size="md" />)
    expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(24)
  })

  test("the thumb moves to the end when on, with a logical offset so RTL mirrors it", async () => {
    render(
      <div className="no-motion">
        <style>{".no-motion *::after { transition: none }"}</style>
        <Switch label="LTR" />
        <div dir="rtl">
          <Switch label="RTL" />
        </div>
      </div>,
    )
    const thumbX = (name: string) => {
      const el = screen.getByRole("switch", { name })
      return parseFloat(getComputedStyle(el, "::after").marginInlineStart)
    }
    const off = thumbX("LTR")
    await userEvent.click(screen.getByRole("switch", { name: "LTR" }))
    await userEvent.click(screen.getByRole("switch", { name: "RTL" }))
    expect(thumbX("LTR")).toBeGreaterThan(off + 10)
    expect(thumbX("RTL")).toBe(thumbX("LTR"))
  })

  test("controlled: follows the prop, not the click", async () => {
    const onCheckedChange = vi.fn()
    const { rerender } = render(<Switch label="Voice" checked={false} onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole("switch")
    await userEvent.click(control)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(control).not.toBeChecked()
    rerender(<Switch label="Voice" checked onCheckedChange={onCheckedChange} />)
    expect(control).toBeChecked()
  })

  test("uncontrolled defaultChecked; submits name=value only when on; disabled ignores clicks", async () => {
    const onCheckedChange = vi.fn()
    render(
      <form aria-label="Settings">
        <Switch label="Voice" name="voice" value="yes" defaultChecked />
        <Switch label="Sounds" name="sounds" disabled onCheckedChange={onCheckedChange} />
      </form>,
    )
    const form = screen.getByRole("form") as HTMLFormElement
    expect(new FormData(form).get("voice")).toBe("yes")
    await userEvent.click(screen.getByRole("switch", { name: "Voice" }))
    expect(new FormData(form).get("voice")).toBeNull()
    await userEvent.click(screen.getByRole("switch", { name: "Sounds" }))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  test("a form reset restores the default state, and the next click still reports", async () => {
    const onCheckedChange = vi.fn()
    render(
      <form aria-label="Settings">
        <Switch label="Voice" onCheckedChange={onCheckedChange} />
        <button type="reset">Reset</button>
      </form>,
    )
    const control = screen.getByRole("switch")
    await userEvent.click(control)
    expect(control).toBeChecked()
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(control).not.toBeChecked()
    expect(control.dataset.state).toBe("unchecked")
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
    await userEvent.click(control)
    expect(control).toBeChecked()
    expect(control.dataset.state).toBe("checked")
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
  })

  test("a reset the page cancels with preventDefault changes and reports nothing", async () => {
    const onCheckedChange = vi.fn()
    render(
      <form data-testid="form" onReset={(event) => event.preventDefault()}>
        <Switch label="Wi-Fi" defaultChecked onCheckedChange={onCheckedChange} />
      </form>,
    )
    const control = screen.getByRole("switch")
    await userEvent.click(control)
    onCheckedChange.mockClear()
    ;(screen.getByTestId("form") as HTMLFormElement).reset()
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(control).not.toBeChecked()
    expect(control.dataset.state).toBe("unchecked")
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  test("controlled: a form reset reports the first value, and the DOM follows the prop when the parent keeps it", async () => {
    const onCheckedChange = vi.fn()
    const ui = (checked: boolean) => (
      <form aria-label="Settings">
        <Switch label="Voice" checked={checked} onCheckedChange={onCheckedChange} />
        <button type="reset">Reset</button>
      </form>
    )
    const { rerender } = render(ui(false))
    rerender(ui(true))
    const control = screen.getByRole("switch")
    expect(control).toBeChecked()
    await userEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
    await vi.waitFor(() => expect(control).toBeChecked())
    expect(control.dataset.state).toBe("checked")
  })

  test("invalid: the prop sets aria-invalid and data-invalid and wins over the Field; otherwise the Field decides", () => {
    const control = () => screen.getByRole("switch", { name: "Voice" })
    const { rerender } = render(<Switch label="Voice" invalid />)
    expect(control().getAttribute("aria-invalid")).toBe("true")
    expect(control().closest("label")?.dataset.invalid).toBe("true")
    rerender(
      <Field.Root invalid>
        <Switch label="Voice" />
      </Field.Root>,
    )
    expect(control().getAttribute("aria-invalid")).toBe("true")
    expect(control().closest("label")?.dataset.invalid).toBe("true")
    rerender(
      <Field.Root invalid>
        <Switch label="Voice" invalid={false} />
      </Field.Root>,
    )
    expect(control().hasAttribute("aria-invalid")).toBe(false)
    expect(control().closest("label")?.hasAttribute("data-invalid")).toBe(false)
  })

  test("forced colors: invalid draws a dashed outline outside the track, apart from the focus ring, checked or not", async () => {
    await cdp().send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] })
    try {
      const cases = ["off", "off-invalid", "on", "on-invalid", "on-focused", "on-invalid-focused"]
      render(
        <>
          {cases.map((id) => (
            <div key={id} data-testid={id} style={{ padding: 16, inlineSize: "fit-content" }}>
              <Switch label="Voice" invalid={id.includes("invalid")} defaultChecked={id.startsWith("on")} />
            </div>
          ))}
        </>,
      )
      expect(matchMedia("(forced-colors: active)").matches).toBe(true)
      const shot = async (id: string) => {
        if (id.endsWith("focused")) {
          const input = screen.getByTestId(id).querySelector("input")!
          input.focus()
          expect(input.matches(":focus-visible")).toBe(true)
        }
        return page.screenshot({ element: screen.getByTestId(id), save: false })
      }
      const shots: Record<string, ImageData> = {}
      for (const id of cases) shots[id] = await decode(await shot(id))
      const strongDiff = (a: string, b: string) => {
        const [x, y] = [shots[a]!, shots[b]!]
        expect([x.width, x.height]).toEqual([y.width, y.height])
        let count = 0
        for (let i = 0; i < x.data.length; i += 4) {
          const delta = Math.max(...[0, 1, 2].map((c) => Math.abs(x.data[i + c]! - y.data[i + c]!)))
          if (delta > 128) count++
        }
        return count
      }
      expect(strongDiff("on-focused", "on")).toBeGreaterThanOrEqual(50)
      expect(strongDiff("off-invalid", "off")).toBeGreaterThanOrEqual(50)
      expect(strongDiff("on-invalid", "on")).toBeGreaterThanOrEqual(50)
      expect(strongDiff("on-invalid", "on-focused")).toBeGreaterThanOrEqual(50)
      expect(strongDiff("on-invalid-focused", "on-focused")).toBeGreaterThanOrEqual(50)
      expect(strongDiff("on-invalid-focused", "on-invalid")).toBeGreaterThanOrEqual(50)
    } finally {
      await cdp().send("Emulation.setEmulatedMedia", { features: [] })
    }
  })

  test("an own aria-label replaces aria-labelledby", () => {
    render(<Switch label="Voice" aria-label="Voice input" />)
    expect(screen.getByRole("switch", { name: "Voice input" }).hasAttribute("aria-labelledby")).toBe(false)
  })

  test("inside Field.Root: described by its description, Field.Description and Field.Error; required, disabled and invalid from the Field", () => {
    render(
      <Field.Root invalid required disabled>
        <Switch label="Voice input" description="Uses your microphone." />
        <Field.Description>Needed for dictation.</Field.Description>
        <Field.Error>Turn it on to dictate.</Field.Error>
      </Field.Root>,
    )
    const control = screen.getByRole("switch", { name: "Voice input" }) as HTMLInputElement
    expect(control.getAttribute("aria-describedby")!.split(" ")).toEqual([
      screen.getByText("Uses your microphone.").id,
      screen.getByText("Needed for dictation.").id,
      screen.getByText("Turn it on to dictate.").id,
    ])
    expect(control).toHaveAccessibleDescription(
      "Uses your microphone. Needed for dictation. Turn it on to dictate.",
    )
    expect(control.required).toBe(true)
    expect(control.disabled).toBe(true)
    expect(control.closest("label")!.hasAttribute("data-disabled")).toBe(true)
    expect(control.getAttribute("aria-invalid")).toBe("true")
  })

  test("inside a Form: a failed submit's error is its accessible description", async () => {
    render(
      <Form>
        <Field.Root required>
          <Switch label="Voice input" />
          <Field.Error />
        </Field.Root>
        <Button type="submit">Send</Button>
      </Form>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Send" }))
    const control = screen.getByRole("switch", { name: "Voice input" })
    expect(control.getAttribute("aria-invalid")).toBe("true")
    expect(control).toHaveAccessibleDescription("Voice input is required")
  })

  test("wrapper rule: style on the label; aria-label and ref on the input", () => {
    const ref = createRef<HTMLInputElement>()
    render(<Switch label="Wi-Fi" aria-label="Wireless" style={{ marginTop: "7px" }} ref={ref} />)
    const control = screen.getByRole("switch", { name: "Wireless" })
    expect(ref.current).toBe(control)
    expect(control.style.marginTop).toBe("")
    expect(control.closest("label")?.style.marginTop).toBe("7px")
    expect(control.closest("label")?.hasAttribute("aria-label")).toBe(false)
  })

  test("pass-through: className on the label, rest props and ref on the input", () => {
    const ref = createRef<HTMLInputElement>()
    render(<Switch label="Voice" ref={ref} className="mine" data-testid="s" id="x" />)
    const control = screen.getByTestId("s")
    expect(ref.current).toBe(control)
    expect(control.id).toBe("x")
    expect(control.closest("label")?.className).toBe("parley-switch mine")
  })

  test("axe: off, on, small, disabled, with description, invalid", async () => {
    render(
      <div>
        <Switch label="One" />
        <Switch label="Two" defaultChecked />
        <Switch label="Three" size="sm" />
        <Switch label="Four" disabled />
        <Switch label="Five" description="Hint" />
        <Switch label="Six" invalid />
      </div>,
    )
    await expectNoAxeViolations()
  })
})
