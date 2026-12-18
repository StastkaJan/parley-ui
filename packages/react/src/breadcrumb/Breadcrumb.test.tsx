import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Breadcrumb, type BreadcrumbRootProps } from "."

function Trail(props: BreadcrumbRootProps) {
  return (
    <Breadcrumb.Root {...props}>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="/settings">Settings</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="/settings/profile" current>
          Profile
        </Breadcrumb.Link>
      </Breadcrumb.Item>
    </Breadcrumb.Root>
  )
}

describe("Breadcrumb", () => {
  test("a navigation landmark named from messages, with an ordered list of links", () => {
    render(<Trail />)
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" })
    expect(nav.className).toBe("parley-breadcrumb")
    expect(nav.querySelector("ol")).toBeTruthy()
    expect(screen.getAllByRole("listitem")).toHaveLength(3)
    expect(screen.getAllByRole("link").map((l) => l.textContent)).toEqual(["Home", "Settings", "Profile"])
  })

  test("aria-current=page only on the current link", () => {
    render(<Trail />)
    expect(screen.getAllByRole("link").map((l) => l.getAttribute("aria-current"))).toEqual([
      null,
      null,
      "page",
    ])
  })

  test("the separator is CSS only: no text in the items besides the links", () => {
    render(<Trail />)
    for (const item of screen.getAllByRole("listitem")) {
      expect(item.textContent).toBe(item.querySelector("a")!.textContent)
    }
  })

  test("keyboard: Tab moves through the links in order", async () => {
    render(<Trail />)
    expect(document.activeElement).toBe(document.body)
    for (const name of ["Home", "Settings", "Profile"]) {
      await userEvent.tab()
      expect(document.activeElement).toBe(screen.getByRole("link", { name }))
    }
  })

  test("unsafe hrefs are dropped", () => {
    render(
      <Breadcrumb.Root>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="javascript:alert(1)">Bad</Breadcrumb.Link>
        </Breadcrumb.Item>
      </Breadcrumb.Root>,
    )
    expect(screen.getByText("Bad").getAttribute("href")).toBeNull()
  })

  test("messages: the label from the prop and from the provider", () => {
    const { rerender } = render(<Trail messages={{ label: "You are here" }} />)
    expect(screen.getByRole("navigation", { name: "You are here" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ breadcrumb: { label: "Drobečky" } }}>
        <Trail />
      </ParleyProvider>,
    )
    expect(screen.getByRole("navigation", { name: "Drobečky" })).toBeTruthy()
  })

  test("pass-through on every part", () => {
    const ref = createRef<HTMLElement>()
    const itemRef = createRef<HTMLLIElement>()
    const linkRef = createRef<HTMLAnchorElement>()
    render(
      <Breadcrumb.Root ref={ref} className="r" data-testid="root">
        <Breadcrumb.Item ref={itemRef} className="i" data-testid="item">
          <Breadcrumb.Link ref={linkRef} href="/" className="l" data-testid="link">
            Home
          </Breadcrumb.Link>
        </Breadcrumb.Item>
      </Breadcrumb.Root>,
    )
    expect(ref.current).toBe(screen.getByTestId("root"))
    expect(ref.current?.className).toBe("parley-breadcrumb r")
    expect(itemRef.current).toBe(screen.getByTestId("item"))
    expect(itemRef.current?.className).toBe("parley-breadcrumb-item i")
    expect(linkRef.current).toBe(screen.getByTestId("link"))
    expect(linkRef.current?.className).toBe("parley-breadcrumb-link l")
  })

  test("parts outside Breadcrumb.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Breadcrumb.Item>x</Breadcrumb.Item>)).toThrow(
      "Breadcrumb.Item must be used inside Breadcrumb.Root",
    )
    expect(() => render(<Breadcrumb.Link href="/">x</Breadcrumb.Link>)).toThrow(
      "Breadcrumb.Link must be used inside Breadcrumb.Root",
    )
    error.mockRestore()
  })

  test("axe: default, focused link, RTL", async () => {
    const { rerender } = render(<Trail />)
    await expectNoAxeViolations()
    await userEvent.tab()
    await expectNoAxeViolations()
    rerender(
      <ParleyProvider dir="rtl">
        <Trail />
      </ParleyProvider>,
    )
    await expectNoAxeViolations()
  })
})
