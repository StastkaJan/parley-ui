import type { ToneOf } from "../utils"
import { cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import type { ComponentProps, ReactNode } from "react"
import { useMessages, Styles } from "../provider"
import alertCss from "../styles/generated/alert"

type AlertTone = ToneOf<"info" | "success" | "warning" | "danger">

const icons: Record<AlertTone, ReactNode> = {
  info: (
    <>
      <circle cx="8" cy="8" r="6.5" />
      <path d="M8 7.5v4M8 4.75v.5" />
    </>
  ),
  success: (
    <>
      <circle cx="8" cy="8" r="6.5" />
      <path d="m5.25 8.25 1.75 1.75 3.75-4" />
    </>
  ),
  warning: (
    <>
      <path d="M8 1.75 15 14H1L8 1.75Z" />
      <path d="M8 6.5v3.5M8 11.75v.5" />
    </>
  ),
  danger: (
    <>
      <circle cx="8" cy="8" r="6.5" />
      <path d="m5.75 5.75 4.5 4.5m0-4.5-4.5 4.5" />
    </>
  ),
}

export interface AlertRootProps extends ComponentProps<"div"> {
  /** Kind of message; sets the colour, the icon and the hidden tone name. */
  tone?: AlertTone | undefined
  /** Overrides the `alert` messages. */
  messages?: MessageOverrides<"alert"> | undefined
}

/** A static message box. No live region by default; pass `role="alert"` or `role="status"` when you insert it dynamically. */
function Root({ tone = "info", messages, className, children, ...rest }: AlertRootProps) {
  const m = useMessages("alert", messages)
  return (
    <>
      <Styles name="alert" css={alertCss} />
      <div
        data-scope="alert"
        data-part="root"
        data-tone={tone}
        className={cx("parley-alert", className)}
        {...rest}
      >
        <svg
          data-scope="alert"
          data-part="icon"
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icons[tone]}
        </svg>
        <div data-scope="alert" data-part="content">
          <span className="parley-visually-hidden">{m[tone]}</span>
          {children}
        </div>
      </div>
    </>
  )
}

/** A short heading line. Not a heading element; wrap a heading inside if the page outline needs one. */
function Title({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div data-scope="alert" data-part="title" className={cx("parley-alert-title", className)} {...rest} />
  )
}

/** The message body. */
function Description({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div
      data-scope="alert"
      data-part="description"
      className={cx("parley-alert-description", className)}
      {...rest}
    />
  )
}

/** A static message: `Alert.Root`, `Alert.Title`, `Alert.Description`. */
export const Alert = { Root, Title, Description }
