import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Accordion, type AccordionRootProps } from "."

function Faq(props: Partial<AccordionRootProps>) {
  return (
    <Accordion.Root {...props}>
      <Accordion.Item value="ship">
        <Accordion.Trigger>Shipping</Accordion.Trigger>
        <Accordion.Content>Ships in two days.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="return">
        <Accordion.Trigger>Returns</Accordion.Trigger>
        <Accordion.Content>
          <p>
            Use the <a href="#returns">Return form</a> within 30 days.
          </p>
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="pay">
        <Accordion.Trigger>Payment</Accordion.Trigger>
        <Accordion.Content>Card or invoice.</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
}

const trigger = (name: string) => screen.getByRole("button", { name })
const expanded = () => screen.getAllByRole("button").filter((b) => b.getAttribute("aria-expanded") === "true")
const names = () => expanded().map((b) => b.textContent)
const expectFocus = (name: string) => vi.waitFor(() => expect(document.activeElement).toBe(trigger(name)))

describe("Accordion", () => {
  test("buttons in h3 headings control named regions; all closed by default", () => {
    render(<Faq />)
    const headings = screen.getAllByRole("heading", { level: 3 })
    expect(headings.map((h) => h.textContent)).toEqual(["Shipping", "Returns", "Payment"])
    expect(trigger("Shipping").getAttribute("aria-expanded")).toBe("false")
    const region = document.getElementById(trigger("Shipping").getAttribute("aria-controls")!)!
    expect(region.hidden).toBe(true)
    expect(region.getAttribute("role")).toBe("region")
    expect(region.getAttribute("aria-labelledby")).toBe(trigger("Shipping").id)
    expect(
      screen.getByText("Ships in two days.").closest(".parley-accordion")?.getAttribute("data-scope"),
    ).toBe("accordion")
  })

  test("headingLevel sets the heading element", () => {
    render(<Faq headingLevel={2} />)
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3)
  })

  test("keyboard: Tab moves between triggers, arrows and Home/End move focus, Enter and Space toggle", async () => {
    render(<Faq multiple />)
    await userEvent.tab()
    await expectFocus("Shipping")
    await userEvent.keyboard("{Enter}")
    expect(names()).toEqual(["Shipping"])
    expect(screen.getByRole("region", { name: "Shipping" }).hidden).toBe(false)
    await userEvent.tab()
    await expectFocus("Returns")
    await userEvent.keyboard("{ArrowDown}")
    await expectFocus("Payment")
    await userEvent.keyboard("{ArrowDown}")
    await expectFocus("Shipping")
    await userEvent.keyboard("{ArrowUp}")
    await expectFocus("Payment")
    await userEvent.keyboard("{Home}")
    await expectFocus("Shipping")
    await userEvent.keyboard("{End}")
    await expectFocus("Payment")
    await userEvent.keyboard(" ")
    expect(names()).toEqual(["Shipping", "Payment"])
    await userEvent.keyboard("{Home}")
    await expectFocus("Shipping")
    await userEvent.keyboard(" ")
    expect(names()).toEqual(["Payment"])
  })

  test("Tab reaches focusable content of an open item, not of a closed one", async () => {
    render(<Faq defaultValue={["return"]} />)
    await userEvent.tab()
    await userEvent.tab()
    await expectFocus("Returns")
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Return form" }))
    await userEvent.tab()
    await expectFocus("Payment")
  })

  test("single: opening one closes the other; the open one stays open and is aria-disabled", async () => {
    const onValueChange = vi.fn()
    render(<Faq onValueChange={onValueChange} />)
    await userEvent.click(trigger("Shipping"))
    expect(names()).toEqual(["Shipping"])
    expect(trigger("Shipping").getAttribute("aria-disabled")).toBe("true")
    await userEvent.click(trigger("Shipping"))
    expect(names()).toEqual(["Shipping"])
    await userEvent.click(trigger("Returns"))
    expect(names()).toEqual(["Returns"])
    expect(trigger("Shipping").hasAttribute("aria-disabled")).toBe(false)
    expect(onValueChange.mock.calls).toEqual([[["ship"]], [["return"]]])
  })

  test("collapsible: the open item closes again and is not aria-disabled", async () => {
    render(<Faq collapsible />)
    await userEvent.click(trigger("Shipping"))
    expect(trigger("Shipping").hasAttribute("aria-disabled")).toBe(false)
    await userEvent.click(trigger("Shipping"))
    expect(names()).toEqual([])
  })

  test("RTL: arrows still move focus (vertical); dir reaches the parts", async () => {
    render(
      <ParleyProvider dir="rtl">
        <Faq />
      </ParleyProvider>,
    )
    expect(trigger("Shipping").getAttribute("dir")).toBe("rtl")
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    await expectFocus("Returns")
  })

  test("disabled item is skipped and can't open; disabled root disables all", async () => {
    const { rerender } = render(
      <Accordion.Root>
        <Accordion.Item value="a">
          <Accordion.Trigger>A</Accordion.Trigger>
          <Accordion.Content>a</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="b" disabled>
          <Accordion.Trigger>B</Accordion.Trigger>
          <Accordion.Content>b</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="c">
          <Accordion.Trigger>C</Accordion.Trigger>
          <Accordion.Content>c</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>,
    )
    expect(trigger("B")).toBeDisabled()
    await userEvent.tab()
    await expectFocus("A")
    await userEvent.keyboard("{ArrowDown}")
    await expectFocus("C")
    rerender(
      <Accordion.Root disabled>
        <Accordion.Item value="a">
          <Accordion.Trigger>A</Accordion.Trigger>
          <Accordion.Content>a</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>,
    )
    expect(trigger("A")).toBeDisabled()
  })

  test("controlled: follows value and reports clicks", async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Faq value={["ship"]} onValueChange={onValueChange} />)
    await userEvent.click(trigger("Returns"))
    expect(onValueChange).toHaveBeenCalledWith(["return"])
    expect(names()).toEqual(["Shipping"])
    rerender(<Faq value={["return"]} onValueChange={onValueChange} />)
    expect(names()).toEqual(["Returns"])
  })

  test("controlled through state", async () => {
    function Controlled() {
      const [value, setValue] = useState<string[]>([])
      return (
        <>
          <Faq multiple value={value} onValueChange={setValue} />
          <output>{value.join()}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(trigger("Payment"))
    await userEvent.click(trigger("Shipping"))
    expect(screen.getByRole("status").textContent).toBe("pay,ship")
    expect(names()).toEqual(["Shipping", "Payment"])
  })

  test("opening animates the content height with keyframes", async () => {
    render(<Faq />)
    await userEvent.click(trigger("Shipping"))
    const region = screen.getByRole("region", { name: "Shipping" })
    expect(getComputedStyle(region).animationName).toBe("parley-accordion-open")
    expect(getComputedStyle(region).display).toBe("grid")
  })

  test("pass-through: className, rest props and ref on every part", () => {
    const refs = {
      root: createRef<HTMLDivElement>(),
      item: createRef<HTMLDivElement>(),
      trigger: createRef<HTMLButtonElement>(),
      content: createRef<HTMLDivElement>(),
    }
    render(
      <Accordion.Root ref={refs.root} className="r" data-testid="root" defaultValue={["a"]}>
        <Accordion.Item ref={refs.item} value="a" className="i" data-testid="item">
          <Accordion.Trigger ref={refs.trigger} className="t" data-testid="trigger">
            A
          </Accordion.Trigger>
          <Accordion.Content ref={refs.content} className="c" data-testid="content">
            a
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>,
    )
    expect(screen.getByTestId("root").className).toBe("parley-accordion r")
    for (const part of ["item", "trigger", "content"] as const) {
      expect(screen.getByTestId(part).className).toBe(part[0])
      expect(refs[part].current).toBe(screen.getByTestId(part))
    }
    expect(refs.root.current).toBe(screen.getByTestId("root"))
  })

  test("parts outside their parents throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Accordion.Item value="x" />)).toThrow(
      "Accordion.Item must be used inside Accordion.Root",
    )
    expect(() =>
      render(
        <Accordion.Root>
          <Accordion.Trigger>X</Accordion.Trigger>
        </Accordion.Root>,
      ),
    ).toThrow("Accordion.Trigger must be used inside Accordion.Item")
    error.mockRestore()
  })

  test("axe: closed, open, disabled", async () => {
    render(
      <div>
        <Faq />
        <Faq defaultValue={["return"]} headingLevel={2} />
        <Faq disabled />
      </div>,
    )
    await expectNoAxeViolations()
    await userEvent.click(screen.getAllByRole("button", { name: "Shipping" })[0]!)
    await expectNoAxeViolations()
  })
})
