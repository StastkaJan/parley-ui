import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { Field } from "../field"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Slider, type SliderProps } from "."

function Volume(props: Partial<SliderProps>) {
  return (
    <>
      <button type="button">Before</button>
      <Slider label="Volume" defaultValue={[50]} {...props} />
      <button type="button">After</button>
    </>
  )
}

const now = (el: HTMLElement) => Number(el.getAttribute("aria-valuenow"))

describe("Slider", () => {
  test("a thumb with role slider, named by the label, with min, max and value", async () => {
    render(<Volume />)
    const thumb = screen.getByRole("slider", { name: "Volume" })
    expect(thumb.getAttribute("aria-valuemin")).toBe("0")
    expect(thumb.getAttribute("aria-valuemax")).toBe("100")
    expect(now(thumb)).toBe(50)
    expect(thumb.getAttribute("aria-orientation")).toBe("horizontal")
    const root = thumb.closest(".parley-slider") as HTMLElement
    expect(root.dataset.scope).toBe("slider")
    expect(root.dataset.part).toBe("root")
    await vi.waitFor(() => expect(getComputedStyle(thumb).visibility).toBe("visible"))
  })

  test("keyboard: Tab in, arrows ± step, Page ± 10 steps, Home/End, Tab out", async () => {
    const onValueChange = vi.fn()
    render(<Volume onValueChange={onValueChange} />)
    const thumb = screen.getByRole("slider", { name: "Volume" })
    screen.getByRole("button", { name: "Before" }).focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(thumb)
    await userEvent.keyboard("{ArrowRight}")
    expect(now(thumb)).toBe(51)
    await userEvent.keyboard("{ArrowUp}")
    expect(now(thumb)).toBe(52)
    await userEvent.keyboard("{ArrowLeft}{ArrowDown}")
    expect(now(thumb)).toBe(50)
    await userEvent.keyboard("{PageUp}")
    expect(now(thumb)).toBe(60)
    await userEvent.keyboard("{PageDown}{PageDown}")
    expect(now(thumb)).toBe(40)
    await userEvent.keyboard("{Home}")
    expect(now(thumb)).toBe(0)
    await userEvent.keyboard("{ArrowLeft}")
    expect(now(thumb)).toBe(0)
    await userEvent.keyboard("{End}")
    expect(now(thumb)).toBe(100)
    await userEvent.keyboard("{ArrowRight}")
    expect(now(thumb)).toBe(100)
    expect(onValueChange).toHaveBeenLastCalledWith([100])
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }))
  })

  test("RTL: ArrowLeft increases, ArrowRight decreases", async () => {
    render(
      <ParleyProvider dir="rtl">
        <Volume />
      </ParleyProvider>,
    )
    const thumb = screen.getByRole("slider", { name: "Volume" })
    expect(thumb.closest(".parley-slider")?.getAttribute("dir")).toBe("rtl")
    thumb.focus()
    await userEvent.keyboard("{ArrowLeft}")
    expect(now(thumb)).toBe(51)
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    expect(now(thumb)).toBe(49)
  })

  test("min, max and step; vertical uses Up/Down and Right/Left", async () => {
    render(<Volume min={10} max={50} step={5} defaultValue={[20]} orientation="vertical" />)
    const thumb = screen.getByRole("slider", { name: "Volume" })
    expect(thumb.getAttribute("aria-orientation")).toBe("vertical")
    thumb.focus()
    await userEvent.keyboard("{ArrowUp}")
    expect(now(thumb)).toBe(25)
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    expect(now(thumb)).toBe(15)
    await userEvent.keyboard("{ArrowRight}")
    expect(now(thumb)).toBe(20)
    await userEvent.keyboard("{ArrowLeft}")
    expect(now(thumb)).toBe(15)
    await userEvent.keyboard("{Home}")
    expect(now(thumb)).toBe(10)
    await userEvent.keyboard("{End}")
    expect(now(thumb)).toBe(50)
  })

  test("range: two thumbs named Minimum and Maximum, each limited by the other", async () => {
    render(<Slider label="Price" defaultValue={[20, 80]} />)
    const [low, high] = screen.getAllByRole("slider")
    expect(low).toHaveAccessibleName("Price Minimum")
    expect(high).toHaveAccessibleName("Price Maximum")
    expect(low!.getAttribute("aria-valuemax")).toBe("80")
    expect(high!.getAttribute("aria-valuemin")).toBe("20")
    await userEvent.tab()
    expect(document.activeElement).toBe(low)
    await userEvent.keyboard("{End}")
    expect(now(low!)).toBe(80)
    await userEvent.tab()
    expect(document.activeElement).toBe(high)
    await userEvent.keyboard("{Home}")
    expect(now(high!)).toBe(80)
  })

  test("formatValue sets aria-valuetext per thumb", () => {
    render(<Slider label="Price" defaultValue={[20, 80]} formatValue={(v, i) => `${i}: ${v} Kč`} />)
    const [low, high] = screen.getAllByRole("slider")
    expect(low!.getAttribute("aria-valuetext")).toBe("0: 20 Kč")
    expect(high!.getAttribute("aria-valuetext")).toBe("1: 80 Kč")
  })

  test("disabled: thumbs leave the Tab order and ignore keys", async () => {
    render(<Volume disabled />)
    const thumb = screen.getByRole("slider", { name: "Volume" })
    expect(thumb.getAttribute("aria-disabled")).toBe("true")
    expect(thumb.hasAttribute("tabindex")).toBe(false)
    screen.getByRole("button", { name: "Before" }).focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }))
  })

  test("inside Field: label, description, invalid and disabled come from the Field", () => {
    const { rerender } = render(
      <Field.Root invalid>
        <Field.Label>Speed</Field.Label>
        <Slider defaultValue={[1]} />
        <Field.Description>Words per second.</Field.Description>
        <Field.Error>Too fast.</Field.Error>
      </Field.Root>,
    )
    const thumb = screen.getByRole("slider", { name: "Speed" })
    expect(thumb).toHaveAccessibleDescription("Words per second. Too fast.")
    expect(thumb.closest(".parley-slider")?.hasAttribute("data-invalid")).toBe(true)
    rerender(
      <Field.Root disabled>
        <Field.Label>Speed</Field.Label>
        <Slider defaultValue={[1]} />
      </Field.Root>,
    )
    expect(screen.getByRole("slider", { name: "Speed" }).getAttribute("aria-disabled")).toBe("true")
  })

  test("invalid: the prop sets aria-invalid on every thumb and data-invalid on the root, and wins over the Field; otherwise the Field decides", () => {
    const thumbs = () => screen.getAllByRole("slider")
    const root = () => thumbs()[0]!.closest(".parley-slider")!
    const { rerender } = render(<Slider label="Price" defaultValue={[10, 20]} invalid />)
    for (const thumb of thumbs()) expect(thumb.getAttribute("aria-invalid")).toBe("true")
    expect(root().hasAttribute("data-invalid")).toBe(true)
    rerender(
      <Field.Root invalid>
        <Field.Label>Price</Field.Label>
        <Slider defaultValue={[10, 20]} />
      </Field.Root>,
    )
    for (const thumb of thumbs()) expect(thumb.getAttribute("aria-invalid")).toBe("true")
    expect(root().hasAttribute("data-invalid")).toBe(true)
    rerender(
      <Field.Root invalid>
        <Field.Label>Price</Field.Label>
        <Slider defaultValue={[10, 20]} invalid={false} />
      </Field.Root>,
    )
    for (const thumb of thumbs()) expect(thumb.hasAttribute("aria-invalid")).toBe(false)
    expect(root().hasAttribute("data-invalid")).toBe(false)
  })

  test("aria-labelledby names the thumbs when there is no visible label", () => {
    render(
      <>
        <h2 id="h">Balance</h2>
        <Slider aria-labelledby="h" defaultValue={[0, 10]} />
      </>,
    )
    expect(screen.getAllByRole("slider").map((t) => t.textContent)).toEqual(["", ""])
    expect(screen.getByRole("slider", { name: "Balance Minimum" })).toBeTruthy()
  })

  test("forms: hidden inputs submit the values", async () => {
    render(
      <form aria-label="f">
        <Slider label="Volume" name="volume" defaultValue={[30]} />
        <Slider label="Price" name="price" defaultValue={[20, 80]} />
      </form>,
    )
    const form = screen.getByRole("form") as HTMLFormElement
    expect(new FormData(form).get("volume")).toBe("30")
    expect(new FormData(form).getAll("price[]")).toEqual(["20", "80"])
    screen.getByRole("slider", { name: "Volume" }).focus()
    await userEvent.keyboard("{ArrowRight}")
    await vi.waitFor(() => expect(new FormData(form).get("volume")).toBe("31"))
  })

  test("controlled: follows value and reports changes", async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Volume value={[10]} onValueChange={onValueChange} />)
    const thumb = screen.getByRole("slider", { name: "Volume" })
    thumb.focus()
    await userEvent.keyboard("{ArrowRight}")
    expect(onValueChange).toHaveBeenCalledWith([11])
    expect(now(thumb)).toBe(10)
    rerender(<Volume value={[70]} onValueChange={onValueChange} />)
    expect(now(thumb)).toBe(70)
  })

  test("controlled through state", async () => {
    function Controlled() {
      const [value, setValue] = useState([5])
      return (
        <>
          <Slider label="Volume" value={value} onValueChange={setValue} />
          <output>{value.join()}</output>
        </>
      )
    }
    render(<Controlled />)
    screen.getByRole("slider").focus()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    expect(screen.getByRole("status").textContent).toBe("7")
  })

  test("marks render along the track, hidden from screen readers", () => {
    render(
      <Volume
        marks={[
          { value: 0, label: "Mute" },
          { value: 100, label: "Max" },
        ]}
      />,
    )
    const group = document.querySelector('[data-part="marker-group"]')!
    expect(group.getAttribute("aria-hidden")).toBe("true")
    expect(group.querySelectorAll('[data-part="marker"]')).toHaveLength(2)
    expect(group.textContent).toBe("MuteMax")
  })

  test("thumbs have a hit area of at least 24 px", () => {
    render(<Volume />)
    const rect = screen.getByRole("slider").getBoundingClientRect()
    expect(rect.width).toBeGreaterThanOrEqual(24)
    expect(rect.height).toBeGreaterThanOrEqual(24)
  })

  test("messages: the prop and the provider rename the range thumbs", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ slider: { start: "Od", end: "Do" } }}>
        <Slider label="Cena" defaultValue={[1, 2]} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("slider", { name: "Cena Od" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ slider: { start: "Od", end: "Do" } }}>
        <Slider label="Cena" defaultValue={[1, 2]} messages={{ end: "Nejvýš" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("slider", { name: "Cena Od" })).toBeTruthy()
    expect(screen.getByRole("slider", { name: "Cena Nejvýš" })).toBeTruthy()
  })

  test("wrapper rule: style and ref on the root; aria-label and aria-describedby on the thumbs", () => {
    const ref = createRef<HTMLDivElement>()
    const { rerender } = render(
      <>
        <p id="hint">Room loudness</p>
        <Slider aria-label="Volume" aria-describedby="hint" style={{ marginTop: "7px" }} ref={ref} />
      </>,
    )
    expect(ref.current?.className).toBe("parley-slider")
    expect(ref.current?.style.marginTop).toBe("7px")
    expect(ref.current?.hasAttribute("aria-label")).toBe(false)
    expect(ref.current?.hasAttribute("aria-describedby")).toBe(false)
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveAccessibleDescription("Room loudness")
    rerender(<Slider aria-label="Price" defaultValue={[10, 90]} />)
    expect(screen.getByRole("slider", { name: "Price Minimum" })).toBeTruthy()
    expect(screen.getByRole("slider", { name: "Price Maximum" })).toBeTruthy()
  })

  test("inside a Field, thumbs are described by the own aria-describedby first, then the Field's description", () => {
    render(
      <>
        <p id="extra">Saved per device.</p>
        <Field.Root>
          <Field.Label>Speed</Field.Label>
          <Slider aria-describedby="extra" />
          <Field.Description>Words per second.</Field.Description>
        </Field.Root>
      </>,
    )
    expect(screen.getByRole("slider", { name: "Speed" })).toHaveAccessibleDescription(
      "Saved per device. Words per second.",
    )
  })

  test("pass-through: className, rest props and ref on the root", () => {
    const ref = createRef<HTMLDivElement>()
    render(<Slider ref={ref} label="Volume" className="mine" data-testid="root" />)
    const root = screen.getByTestId("root")
    expect(ref.current).toBe(root)
    expect(root.className).toBe("parley-slider mine")
    expect(root.contains(screen.getByRole("slider", { name: "Volume" }))).toBe(true)
  })

  test("axe: single, range with marks, vertical, disabled, invalid Field, focused", async () => {
    render(
      <div>
        <Volume
          marks={[
            { value: 0, label: "0" },
            { value: 100, label: "100" },
          ]}
        />
        <Slider label="Price" defaultValue={[20, 80]} />
        <Slider label="Height" orientation="vertical" defaultValue={[40]} />
        <Slider label="Off" disabled defaultValue={[40]} />
        <Field.Root invalid>
          <Field.Label>Speed</Field.Label>
          <Slider defaultValue={[1]} />
          <Field.Error>Too fast.</Field.Error>
        </Field.Root>
      </div>,
    )
    await vi.waitFor(() =>
      expect(getComputedStyle(screen.getAllByRole("slider")[0]!).visibility).toBe("visible"),
    )
    await expectNoAxeViolations()
    screen.getAllByRole("slider")[0]!.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expectNoAxeViolations()
  })
})
