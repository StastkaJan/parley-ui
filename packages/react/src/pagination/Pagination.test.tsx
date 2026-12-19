import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef, useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Pagination } from "."

const visible = () =>
  [...screen.getByRole("navigation").querySelectorAll("li")].map((li) =>
    li.getAttribute("aria-hidden") ? "…" : (li.firstElementChild?.textContent ?? ""),
  )
const current = () => screen.getByRole("navigation").querySelector("[aria-current='page']")?.textContent

describe("Pagination", () => {
  test("a navigation named from messages, with named previous, next and page buttons", () => {
    render(<Pagination count={100} />)
    const nav = screen.getByRole("navigation", { name: "Pagination" })
    expect(nav.className).toBe("parley-pagination")
    expect(nav.dataset.scope).toBe("pagination")
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled()
    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe("page")
    expect(screen.getByRole("button", { name: "Page 2" }).getAttribute("aria-current")).toBeNull()
    expect(visible()).toEqual(["", "1", "2", "3", "4", "5", "…", "10", ""])
  })

  test("ellipses on both sides of a middle page, hidden from screen readers", () => {
    render(<Pagination count={100} defaultPage={5} />)
    expect(visible()).toEqual(["", "1", "…", "4", "5", "6", "…", "10", ""])
    expect(current()).toBe("5")
    const ellipses = screen.getByRole("navigation").querySelectorAll("[data-part='ellipsis']")
    expect(ellipses).toHaveLength(2)
    expect(ellipses[0]!.closest("li")!.getAttribute("aria-hidden")).toBe("true")
  })

  test("count 0 renders nothing", () => {
    const { container } = render(<Pagination count={0} />)
    expect(container.innerHTML).toBe("")
  })

  test("pageSize sets the number of pages", () => {
    render(<Pagination count={45} pageSize={20} />)
    expect(visible()).toEqual(["", "1", "2", "3", ""])
  })

  test("keyboard: Tab skips the disabled previous button, Enter and Space pick pages, focus stays", async () => {
    const onPageChange = vi.fn()
    render(<Pagination count={100} onPageChange={onPageChange} />)
    expect(document.activeElement).toBe(document.body)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 1" }))
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 3" }))
    await userEvent.keyboard("{Enter}")
    expect(current()).toBe("3")
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 3" }))
    await userEvent.tab()
    await userEvent.keyboard(" ")
    expect(current()).toBe("4")
    expect(onPageChange.mock.calls).toEqual([[3], [4]])
  })

  test("previous and next move one page and disable at the ends", async () => {
    render(<Pagination count={30} />)
    const next = screen.getByRole("button", { name: "Next page" })
    const prev = screen.getByRole("button", { name: "Previous page" })
    await userEvent.click(next)
    expect(current()).toBe("2")
    expect(prev).toBeEnabled()
    await userEvent.click(next)
    expect(current()).toBe("3")
    expect(next).toBeDisabled()
    await userEvent.click(prev)
    expect(current()).toBe("2")
  })

  test("controlled: follows page and reports clicks", async () => {
    const onPageChange = vi.fn()
    const { rerender } = render(<Pagination count={100} page={2} onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole("button", { name: "Page 3" }))
    expect(onPageChange).toHaveBeenCalledWith(3)
    expect(current()).toBe("2")
    rerender(<Pagination count={100} page={7} onPageChange={onPageChange} />)
    expect(current()).toBe("7")
  })

  test("controlled through state", async () => {
    function Controlled() {
      const [page, setPage] = useState(1)
      return (
        <>
          <Pagination count={50} page={page} onPageChange={setPage} />
          <output>{page}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(screen.getByRole("status").textContent).toBe("2")
    expect(current()).toBe("2")
  })

  test("links: getHref renders anchors; previous on the first page is a disabled link without href", () => {
    render(<Pagination count={50} page={1} getHref={(p) => `?page=${p}`} />)
    const prev = screen.getByRole("link", { name: "Previous page" })
    expect(prev.tagName).toBe("A")
    expect(prev.getAttribute("aria-disabled")).toBe("true")
    expect(prev.hasAttribute("href")).toBe(false)
    expect(screen.getByRole("link", { name: "Next page" }).getAttribute("href")).toBe("?page=2")
    expect(screen.getByRole("link", { name: "Page 3" }).getAttribute("href")).toBe("?page=3")
    expect(screen.getByRole("link", { name: "Page 1" }).getAttribute("aria-current")).toBe("page")
    expect(screen.queryByRole("button")).toBeNull()
  })

  test("links: unsafe URLs are dropped", () => {
    render(<Pagination count={20} getHref={(p) => `javascript:go(${p})`} />)
    expect(screen.getByText("2").getAttribute("href")).toBeNull()
  })

  test("RTL: dir reaches the nav", () => {
    render(
      <ParleyProvider dir="rtl">
        <Pagination count={20} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("navigation").getAttribute("dir")).toBe("rtl")
  })

  test("messages: from the prop and the provider, page labels interpolate the number", () => {
    const { rerender } = render(
      <Pagination count={20} messages={{ label: "Results pages", page: (n) => `Go to ${n}` }} />,
    )
    expect(screen.getByRole("navigation", { name: "Results pages" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Go to 2" })).toBeTruthy()
    rerender(
      <ParleyProvider
        messages={{ pagination: { previous: "Předchozí", next: "Další", page: (n) => `Strana ${n}` } }}
      >
        <Pagination count={20} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Předchozí" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Další" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Strana 2" })).toBeTruthy()
  })

  test("pass-through: className, rest props and ref on the nav", () => {
    const ref = createRef<HTMLElement>()
    render(<Pagination ref={ref} count={20} className="mine" data-testid="nav" />)
    expect(ref.current).toBe(screen.getByTestId("nav"))
    expect(ref.current?.className).toBe("parley-pagination mine")
  })

  test("axe: first page, middle page, last page, links, focused", async () => {
    const { rerender } = render(<Pagination count={100} />)
    await expectNoAxeViolations()
    rerender(<Pagination count={100} page={5} />)
    await expectNoAxeViolations()
    rerender(<Pagination count={100} page={10} />)
    await expectNoAxeViolations()
    rerender(<Pagination count={100} page={1} getHref={(p) => `?page=${p}`} />)
    await expectNoAxeViolations()
    await userEvent.tab()
    await expectNoAxeViolations()
  })
})
