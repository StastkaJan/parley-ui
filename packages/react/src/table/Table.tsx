import { composeRefs, cx } from "@parley-ui/core/utils"
import {
  createContext,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react"
import { Styles } from "../provider"
import tableCss from "../styles/generated/table"

interface TableContextValue {
  captionId: string
  setHasCaption: (present: boolean) => void
}

const TableContext = createContext<TableContextValue | null>(null)
const SectionContext = createContext<"head" | "body" | "foot">("body")

function useTableContext(part: string): TableContextValue {
  const ctx = use(TableContext)
  if (!ctx) throw new Error(`Table.${part} must be used inside Table.Root`)
  return ctx
}

export interface TableRootProps extends ComponentProps<"div"> {
  /** Row height and cell padding. */
  density?: "compact" | "comfortable" | undefined
  /** Shades every other body row. */
  striped?: boolean | undefined
  /** Keeps the head row visible while the body scrolls. Give the root a `max-block-size` for vertical scrolling. */
  stickyHeader?: boolean | undefined
}

/** A scroll container around a `<table>`. When the table overflows, it becomes a focusable region named by the caption (or `aria-label`), so keyboard users can scroll it. */
function Root({
  density = "comfortable",
  striped = false,
  stickyHeader = false,
  className,
  children,
  ref,
  "aria-label": label,
  ...rest
}: TableRootProps) {
  const captionId = useId()
  const [hasCaption, setHasCaption] = useState(false)
  const [overflowing, setOverflowing] = useState(false)
  const own = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = own.current!
    const measure = () => setOverflowing(el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight)
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [])

  const named = hasCaption || !!label || !!rest["aria-labelledby"]
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && overflowing && !named) {
      console.warn(
        "parley-ui: Table scrolls, so its root is a focusable region, and it has no name. Add a Table.Caption or an aria-label.",
      )
    }
  }, [overflowing, named])

  return (
    <>
      <Styles name="table" css={tableCss} />
      <TableContext value={{ captionId, setHasCaption }}>
        <div
          data-scope="table"
          data-part="root"
          data-density={density}
          data-striped={striped || undefined}
          data-sticky-header={stickyHeader || undefined}
          data-overflowing={overflowing || undefined}
          className={cx("parley-table", className)}
          {...(overflowing && {
            role: "region",
            tabIndex: 0,
            ...(hasCaption ? { "aria-labelledby": captionId } : label && { "aria-label": label }),
          })}
          {...rest}
          ref={composeRefs(own, ref)}
        >
          <table data-scope="table" data-part="table">
            {children}
          </table>
        </div>
      </TableContext>
    </>
  )
}

/** The table's title. Names the scroll region too; hide it visually with `VisuallyHidden` if the page already shows a heading. */
function Caption({ className, ...rest }: ComponentProps<"caption">) {
  const { captionId, setHasCaption } = useTableContext("Caption")
  useLayoutEffect(() => {
    setHasCaption(true)
    return () => setHasCaption(false)
  }, [setHasCaption])
  return (
    <caption
      data-scope="table"
      data-part="caption"
      id={captionId}
      className={cx("parley-table-caption", className)}
      {...rest}
    />
  )
}

function section(tag: "thead" | "tbody" | "tfoot", part: string, name: "head" | "body" | "foot") {
  const Tag = tag
  function Section({ className, ...rest }: ComponentProps<typeof tag>) {
    useTableContext(part)
    return (
      <SectionContext value={name}>
        <Tag
          data-scope="table"
          data-part={name}
          className={cx(`parley-table-${name}`, className)}
          {...rest}
        />
      </SectionContext>
    )
  }
  return Section
}

/** The `<thead>`. Header cells in it default to `scope="col"`. */
const Head = section("thead", "Head", "head")
/** The `<tbody>`. Header cells in it default to `scope="row"`. */
const Body = section("tbody", "Body", "body")
/** The `<tfoot>`, for totals. Header cells in it default to `scope="row"`. */
const Footer = section("tfoot", "Footer", "foot")

/** A `<tr>`. */
function Row({ className, ...rest }: ComponentProps<"tr">) {
  useTableContext("Row")
  return <tr data-scope="table" data-part="row" className={cx("parley-table-row", className)} {...rest} />
}

export interface TableHeaderCellProps extends ComponentProps<"th"> {
  /** Aligns the content to the end and uses tabular figures, for numbers. */
  numeric?: boolean | undefined
}

/** A `<th>`. `scope` defaults to `col` in the head and `row` elsewhere. For a sortable column, set `aria-sort` and put a button inside. */
function HeaderCell({ numeric = false, className, ...rest }: TableHeaderCellProps) {
  useTableContext("HeaderCell")
  const section = use(SectionContext)
  return (
    <th
      data-scope="table"
      data-part="header-cell"
      data-numeric={numeric || undefined}
      scope={section === "head" ? "col" : "row"}
      className={cx("parley-table-header-cell", className)}
      {...rest}
    />
  )
}

export interface TableCellProps extends ComponentProps<"td"> {
  /** Aligns the content to the end and uses tabular figures, for numbers. */
  numeric?: boolean | undefined
}

/** A `<td>`. */
function Cell({ numeric = false, className, ...rest }: TableCellProps) {
  useTableContext("Cell")
  return (
    <td
      data-scope="table"
      data-part="cell"
      data-numeric={numeric || undefined}
      className={cx("parley-table-cell", className)}
      {...rest}
    />
  )
}

/** A styled HTML table: `Table.Root`, `Table.Caption`, `Table.Head`, `Table.Body`, `Table.Footer`, `Table.Row`, `Table.HeaderCell`, `Table.Cell`. */
export const Table = { Root, Caption, Head, Body, Footer, Row, HeaderCell, Cell }
