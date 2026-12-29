import { cx, safeUrl } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import * as pagination from "@zag-js/pagination"
import { useId, type ComponentProps } from "react"
import { useLocale, useMessages, Styles } from "../provider"
import paginationCss from "../styles/generated/pagination"

export interface PaginationProps extends Omit<ComponentProps<"nav">, "children"> {
  /** Total number of items across all pages. */
  count: number
  /** Items per page. */
  pageSize?: number | undefined
  /** Controlled current page, starting at 1. `undefined` means uncontrolled. */
  page?: number | undefined
  /** Starting page when uncontrolled. */
  defaultPage?: number | undefined
  /** Called with the new page. */
  onPageChange?: ((page: number) => void) | undefined
  /** Renders links instead of buttons: returns the URL of a page (http, https, mailto or relative). Control `page` from the URL. */
  getHref?: ((page: number) => string) | undefined
  /** Overrides the `pagination` messages. */
  messages?: MessageOverrides<"pagination"> | undefined
}

const chevron = (
  <svg
    viewBox="0 0 16 16"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m6 3.5 4.5 4.5L6 12.5" />
  </svg>
)

/** Page navigation: a `<nav>` with previous and next, page numbers with `aria-current`, and ellipses for skipped pages. */
export function Pagination({
  count,
  pageSize = 10,
  page,
  defaultPage,
  onPageChange,
  getHref,
  messages,
  className,
  ...rest
}: PaginationProps) {
  const m = useMessages("pagination", messages)
  const { dir } = useLocale()
  const service = useMachine(pagination.machine, {
    id: useId(),
    dir,
    count,
    pageSize,
    page,
    ...(defaultPage !== undefined && { defaultPage }),
    onPageChange: onPageChange ? (details) => onPageChange(details.page) : undefined,
    type: getHref ? "link" : "button",
    getPageUrl: getHref ? (details) => getHref(details.page) : undefined,
    translations: {
      rootLabel: m.label,
      prevTriggerLabel: m.previous,
      nextTriggerLabel: m.next,
      itemLabel: (details) => m.page(details.page),
    },
  })
  const api = pagination.connect(service, normalizeProps)
  const Tag = getHref ? "a" : "button"
  if (count <= 0) return null
  const safe = (props: object) =>
    "href" in props ? { ...props, href: safeUrl(props.href as string) } : props

  return (
    <>
      <Styles name="pagination" css={paginationCss} />
      <nav {...mergeProps(api.getRootProps(), { className: cx("parley-pagination", className) }, rest)}>
        <ul data-scope="pagination" data-part="list">
          <li>
            <Tag {...safe(api.getPrevTriggerProps())}>{chevron}</Tag>
          </li>
          {api.pages.map((item, index) =>
            item.type === "page" ? (
              <li key={item.value}>
                <Tag {...safe(api.getItemProps(item))}>{item.value}</Tag>
              </li>
            ) : (
              <li key={`ellipsis-${index}`} aria-hidden="true">
                <span {...api.getEllipsisProps({ index })} />
              </li>
            ),
          )}
          <li>
            <Tag {...safe(api.getNextTriggerProps())}>{chevron}</Tag>
          </li>
        </ul>
      </nav>
    </>
  )
}
