import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { createRef } from "react"
import { describe, expect, test, vi } from "vitest"
import { expectNoAxeViolations } from "../test/axe"
import { Table, type TableRootProps } from "."

function Invoices(props: Partial<TableRootProps>) {
  return (
    <Table.Root data-testid="root" {...props}>
      <Table.Caption>Invoices</Table.Caption>
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>Client</Table.HeaderCell>
          <Table.HeaderCell aria-sort="ascending">Due</Table.HeaderCell>
          <Table.HeaderCell numeric>Amount</Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.HeaderCell>Acme</Table.HeaderCell>
          <Table.Cell>2026-01-05</Table.Cell>
          <Table.Cell numeric>1,200</Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.HeaderCell>Globex</Table.HeaderCell>
          <Table.Cell>2026-02-10</Table.Cell>
          <Table.Cell numeric>80</Table.Cell>
        </Table.Row>
      </Table.Body>
      <Table.Footer>
        <Table.Row>
          <Table.HeaderCell colSpan={2}>Total</Table.HeaderCell>
          <Table.Cell numeric>1,280</Table.Cell>
        </Table.Row>
      </Table.Footer>
    </Table.Root>
  )
}

describe("Table", () => {
  test("a table named by its caption, with column and row headers", () => {
    render(<Invoices />)
    const table = screen.getByRole("table", { name: "Invoices" })
    expect(table.tagName).toBe("TABLE")
    expect(screen.getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Client", "Due", "Amount"])
    expect(screen.getAllByRole("rowheader").map((c) => c.textContent)).toEqual(["Acme", "Globex", "Total"])
    expect(screen.getByRole("columnheader", { name: "Client" }).getAttribute("scope")).toBe("col")
    expect(screen.getByRole("rowheader", { name: "Acme" }).getAttribute("scope")).toBe("row")
  })

  test("aria-sort and an explicit scope pass through", () => {
    render(<Invoices />)
    expect(screen.getByRole("columnheader", { name: "Due" }).getAttribute("aria-sort")).toBe("ascending")
    render(
      <Table.Root>
        <Table.Body>
          <Table.Row>
            <Table.HeaderCell scope="col">X</Table.HeaderCell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    )
    expect(screen.getByText("X").getAttribute("scope")).toBe("col")
  })

  test("variants reach data attributes; numeric cells are marked", () => {
    const { rerender } = render(<Invoices />)
    const root = screen.getByTestId("root")
    expect(root.dataset.density).toBe("comfortable")
    expect(root.dataset.striped).toBeUndefined()
    expect(root.dataset.stickyHeader).toBeUndefined()
    rerender(<Invoices density="compact" striped stickyHeader />)
    expect(root.dataset.density).toBe("compact")
    expect(root.dataset.striped).toBe("true")
    expect(root.dataset.stickyHeader).toBe("true")
    expect(screen.getByText("1,200").dataset.numeric).toBe("true")
    expect(getComputedStyle(screen.getByText("1,200")).textAlign).toBe("end")
  })

  test("keyboard: not a tab stop while it fits", async () => {
    render(
      <>
        <Invoices />
        <button type="button">After</button>
      </>,
    )
    const root = screen.getByTestId("root")
    await vi.waitFor(() => expect(root.dataset.overflowing).toBeUndefined())
    expect(root.getAttribute("role")).toBeNull()
    expect(root.hasAttribute("tabindex")).toBe(false)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }))
  })

  test("keyboard: when it overflows, it is a focusable region named by the caption", async () => {
    render(<Invoices style={{ inlineSize: "8rem" }} />)
    const region = await screen.findByRole("region", { name: "Invoices" })
    expect(region).toBe(screen.getByTestId("root"))
    expect(region.tabIndex).toBe(0)
    await userEvent.tab()
    expect(document.activeElement).toBe(region)
  })

  test("the region goes away when the table fits again", async () => {
    const { rerender } = render(<Invoices style={{ inlineSize: "8rem" }} />)
    await screen.findByRole("region")
    rerender(<Invoices style={{ inlineSize: "40rem" }} />)
    await vi.waitFor(() => expect(screen.queryByRole("region")).toBeNull())
  })

  test("stickyHeader with a max-block-size: vertical overflow makes it a focusable named region", async () => {
    render(<Invoices stickyHeader style={{ maxBlockSize: "4rem" }} />)
    const region = await screen.findByRole("region", { name: "Invoices" })
    expect(region.scrollWidth).toBeLessThanOrEqual(region.clientWidth)
    expect(region.tabIndex).toBe(0)
  })

  test("without a Caption: aria-label names the region only while it scrolls; with neither, a dev warning", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    try {
      const table = (props: Partial<TableRootProps>) => (
        <Table.Root data-testid="bare" style={{ inlineSize: "4rem" }} {...props}>
          <Table.Body>
            <Table.Row>
              <Table.Cell style={{ whiteSpace: "nowrap" }}>A long cell that does not fit</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table.Root>
      )
      const { rerender } = render(table({ "aria-label": "Orders" }))
      await screen.findByRole("region", { name: "Orders" })
      expect(warn).not.toHaveBeenCalled()
      rerender(table({ "aria-label": "Orders", style: { inlineSize: "40rem" } }))
      await vi.waitFor(() => expect(screen.queryByRole("region")).toBeNull())
      expect(screen.getByTestId("bare").hasAttribute("aria-label")).toBe(false)
      rerender(table({}))
      await vi.waitFor(() =>
        expect(warn).toHaveBeenCalledWith(expect.stringContaining("Add a Table.Caption or an aria-label")),
      )
    } finally {
      warn.mockRestore()
    }
  })

  test("pass-through: className, rest props and ref on every part", () => {
    const ref = createRef<HTMLDivElement>()
    const cellRef = createRef<HTMLTableCellElement>()
    render(
      <Table.Root ref={ref} className="r" data-testid="root">
        <Table.Caption className="c">Cap</Table.Caption>
        <Table.Head className="h" data-testid="head">
          <Table.Row className="row">
            <Table.HeaderCell className="hc">H</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body className="b" data-testid="body">
          <Table.Row>
            <Table.Cell ref={cellRef} className="cell" data-testid="cell">
              C
            </Table.Cell>
          </Table.Row>
        </Table.Body>
        <Table.Footer className="f" data-testid="foot" />
      </Table.Root>,
    )
    expect(ref.current).toBe(screen.getByTestId("root"))
    expect(ref.current?.className).toBe("parley-table r")
    expect(screen.getByText("Cap").className).toBe("parley-table-caption c")
    expect(screen.getByTestId("head").className).toBe("parley-table-head h")
    expect(screen.getByText("H").closest("tr")?.className).toBe("parley-table-row row")
    expect(screen.getByText("H").className).toBe("parley-table-header-cell hc")
    expect(screen.getByTestId("body").className).toBe("parley-table-body b")
    expect(screen.getByTestId("foot").className).toBe("parley-table-foot f")
    expect(cellRef.current).toBe(screen.getByTestId("cell"))
    expect(cellRef.current?.className).toBe("parley-table-cell cell")
  })

  test("parts outside Table.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Table.Caption>x</Table.Caption>)).toThrow(
      "Table.Caption must be used inside Table.Root",
    )
    expect(() => render(<Table.Body />)).toThrow("Table.Body must be used inside Table.Root")
    expect(() => render(<Table.Cell />)).toThrow("Table.Cell must be used inside Table.Root")
    error.mockRestore()
  })

  test("axe: default, striped compact sticky, overflowing region", async () => {
    const { rerender } = render(<Invoices />)
    await expectNoAxeViolations()
    rerender(<Invoices density="compact" striped stickyHeader />)
    await expectNoAxeViolations()
    rerender(<Invoices style={{ inlineSize: "8rem" }} />)
    await screen.findByRole("region")
    await expectNoAxeViolations()
  })
})
