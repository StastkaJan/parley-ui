import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"
import { Styles } from "../provider"
import cardCss from "../styles/generated/card"

export interface CardRootProps extends ComponentProps<"div"> {
  /** Surface style. */
  variant?: "outline" | "elevated" | "filled" | undefined
}

/** A surface that groups content about one subject. Not interactive. */
function Root({ variant = "outline", className, ...rest }: CardRootProps) {
  return (
    <>
      <Styles name="card" css={cardCss} />
      <div
        data-scope="card"
        data-part="root"
        data-variant={variant}
        className={cx("parley-card", className)}
        {...rest}
      />
    </>
  )
}

/** Holds the title and description at the top. */
function Header({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div data-scope="card" data-part="header" className={cx("parley-card-header", className)} {...rest} />
  )
}

export interface CardTitleProps extends ComponentProps<"h3"> {
  /** Heading level, to fit the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined
}

/** The card's heading, `h3` by default. */
function Title({ headingLevel = 3, className, ...rest }: CardTitleProps) {
  const Heading = `h${headingLevel}` as const
  return (
    <Heading data-scope="card" data-part="title" className={cx("parley-card-title", className)} {...rest} />
  )
}

/** Supporting text under the title. */
function Description({ className, ...rest }: ComponentProps<"p">) {
  return (
    <p
      data-scope="card"
      data-part="description"
      className={cx("parley-card-description", className)}
      {...rest}
    />
  )
}

/** The main content. */
function Body({ className, ...rest }: ComponentProps<"div">) {
  return <div data-scope="card" data-part="body" className={cx("parley-card-body", className)} {...rest} />
}

/** Actions or meta at the bottom. */
function Footer({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div data-scope="card" data-part="footer" className={cx("parley-card-footer", className)} {...rest} />
  )
}

/** A content surface: `Card.Root`, `Card.Header`, `Card.Title`, `Card.Description`, `Card.Body`, `Card.Footer`. */
export const Card = { Root, Header, Title, Description, Body, Footer }
