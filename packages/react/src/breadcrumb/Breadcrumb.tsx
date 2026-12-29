import { cx, safeUrl } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import { createContext, use, type ComponentProps } from "react"
import { useMessages, Styles } from "../provider"
import breadcrumbCss from "../styles/generated/breadcrumb"

const BreadcrumbContext = createContext(false)

function useBreadcrumbContext(part: string) {
  if (!use(BreadcrumbContext)) throw new Error(`Breadcrumb.${part} must be used inside Breadcrumb.Root`)
}

export interface BreadcrumbRootProps extends ComponentProps<"nav"> {
  /** Overrides the `breadcrumb` messages. */
  messages?: MessageOverrides<"breadcrumb"> | undefined
}

/** The trail of links to the current page: a `<nav>` named from messages around an ordered list. */
function Root({ messages, className, children, ...rest }: BreadcrumbRootProps) {
  const m = useMessages("breadcrumb", messages)
  return (
    <>
      <Styles name="breadcrumb" css={breadcrumbCss} />
      <BreadcrumbContext value>
        <nav
          data-scope="breadcrumb"
          data-part="root"
          aria-label={m.label}
          className={cx("parley-breadcrumb", className)}
          {...rest}
        >
          <ol data-scope="breadcrumb" data-part="list">
            {children}
          </ol>
        </nav>
      </BreadcrumbContext>
    </>
  )
}

/** One step in the trail. The separator before it is drawn in CSS and hidden from screen readers. */
function Item({ className, ...rest }: ComponentProps<"li">) {
  useBreadcrumbContext("Item")
  return (
    <li
      data-scope="breadcrumb"
      data-part="item"
      className={cx("parley-breadcrumb-item", className)}
      {...rest}
    />
  )
}

export interface BreadcrumbLinkProps extends ComponentProps<"a"> {
  /** Marks the link as the current page (`aria-current="page"`). Set it on the last item. */
  current?: boolean | undefined
}

/** A link in the trail. `href` must be http, https, mailto or relative. */
function Link({ current = false, href, className, children, ...rest }: BreadcrumbLinkProps) {
  useBreadcrumbContext("Link")
  return (
    <a
      data-scope="breadcrumb"
      data-part="link"
      aria-current={current ? "page" : undefined}
      href={safeUrl(href)}
      className={cx("parley-breadcrumb-link", className)}
      {...rest}
    >
      {children}
    </a>
  )
}

/** Where the current page sits in the site: `Breadcrumb.Root`, `Breadcrumb.Item`, `Breadcrumb.Link`. */
export const Breadcrumb = { Root, Item, Link }
