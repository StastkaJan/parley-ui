import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { userEvent as realKeys } from "vitest/browser"
import { expectNoAxeViolations } from "../test/axe"
import { Collapsible, type CollapsibleRootProps } from "."

function Details(props: Partial<CollapsibleRootProps>) {
  return (
    <Collapsible.Root {...props}>
      <Collapsible.Trigger>Order details</Collapsible.Trigger>
      <Collapsible.Content>
        <p>
          Two items. <a href="#edit">Edit order</a>
        </p>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

const details = () => screen.getByRole("group") as HTMLDetailsElement
const summary = () => screen.getByText("Order details")
const content = () => screen.getByText(/Two items/)

describe("Collapsible", () => {
  test("a native details and summary, closed by default", () => {
    render(<Details />)
    expect(details().tagName).toBe("DETAILS")
    expect(details().className).toBe("parley-collapsible")
    expect(details().open).toBe(false)
    expect(details().dataset.state).toBe("closed")
    expect(summary().tagName).toBe("SUMMARY")
    expect(content()).not.toBeVisible()
  })

  test("keyboard: Tab to the summary, Enter and Space toggle, Tab reaches open content", async () => {
    const onOpenChange = vi.fn()
    render(<Details onOpenChange={onOpenChange} />)
    await userEvent.tab()
    expect(document.activeElement).toBe(summary())
    await realKeys.keyboard("{Enter}")
    await vi.waitFor(() => expect(details().dataset.state).toBe("open"))
    expect(details().open).toBe(true)
    await vi.waitFor(() => expect(content()).toBeVisible())
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Edit order" }))
    await userEvent.tab({ shift: true })
    await realKeys.keyboard(" ")
    await vi.waitFor(() => expect(details().dataset.state).toBe("closed"))
    await vi.waitFor(() => expect(content()).not.toBeVisible())
    expect(onOpenChange.mock.calls).toEqual([[true], [false]])
  })

  test("uncontrolled: defaultOpen, and an open from outside the summary (find-in-page) is reported", async () => {
    const onOpenChange = vi.fn()
    render(<Details defaultOpen onOpenChange={onOpenChange} />)
    expect(details().open).toBe(true)
    expect(content()).toBeVisible()
    details().open = false
    await vi.waitFor(() => expect(details().dataset.state).toBe("closed"))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  test("controlled: reports clicks and stays as the parent says", async () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(<Details open={false} onOpenChange={onOpenChange} />)
    await userEvent.click(summary())
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true))
    await new Promise((r) => setTimeout(r, 50))
    expect(details().open).toBe(false)
    expect(details().dataset.state).toBe("closed")
    rerender(<Details open onOpenChange={onOpenChange} />)
    expect(details().open).toBe(true)
    expect(details().dataset.state).toBe("open")
    expect(onOpenChange).toHaveBeenCalledTimes(1)
  })

  test("controlled through state", async () => {
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <Details open={open} onOpenChange={setOpen} />
          <output>{String(open)}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(summary())
    await vi.waitFor(() => expect(screen.getByRole("status").textContent).toBe("true"))
    expect(details().open).toBe(true)
    await userEvent.click(summary())
    await vi.waitFor(() => expect(screen.getByRole("status").textContent).toBe("false"))
    expect(details().open).toBe(false)
  })

  test("pass-through: className, rest props and ref on every part; onToggle still runs", async () => {
    const refs = {
      root: createRef<HTMLDetailsElement>(),
      trigger: createRef<HTMLElement>(),
      content: createRef<HTMLDivElement>(),
    }
    const onToggle = vi.fn()
    render(
      <Collapsible.Root ref={refs.root} className="r" data-testid="root" name="faq" onToggle={onToggle}>
        <Collapsible.Trigger ref={refs.trigger} className="t" data-testid="trigger">
          More
        </Collapsible.Trigger>
        <Collapsible.Content ref={refs.content} className="c" data-testid="content">
          Text
        </Collapsible.Content>
      </Collapsible.Root>,
    )
    expect(screen.getByTestId("root").className).toBe("parley-collapsible r")
    expect(screen.getByTestId("root").getAttribute("name")).toBe("faq")
    expect(refs.root.current).toBe(screen.getByTestId("root"))
    for (const part of ["trigger", "content"] as const) {
      expect(screen.getByTestId(part).className).toBe(part[0])
      expect(refs[part].current).toBe(screen.getByTestId(part))
    }
    await userEvent.click(screen.getByText("More"))
    await vi.waitFor(() => expect(onToggle).toHaveBeenCalled())
  })

  test("parts outside Collapsible.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Collapsible.Trigger>X</Collapsible.Trigger>)).toThrow(
      "Collapsible.Trigger must be used inside Collapsible.Root",
    )
    expect(() => render(<Collapsible.Content />)).toThrow(
      "Collapsible.Content must be used inside Collapsible.Root",
    )
    error.mockRestore()
  })

  test("axe: closed and open", async () => {
    render(<Details />)
    await expectNoAxeViolations()
    await userEvent.click(summary())
    await vi.waitFor(() => expect(details().dataset.state).toBe("open"))
    await expectNoAxeViolations()
  })
})
