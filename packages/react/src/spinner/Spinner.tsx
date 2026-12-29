import { cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import type { ComponentProps, ReactNode } from "react"
import { useMessages, Styles } from "../provider"
import spinnerCss from "../styles/generated/spinner"

export interface SpinnerProps extends Omit<ComponentProps<"span">, "children"> {
  /** Diameter, from `--parley-size-icon-*`. */
  size?: "sm" | "md" | "lg" | undefined
  /** Visually hidden text announced instead of `spinner.loading`, e.g. "Loading results". */
  label?: ReactNode | undefined
  /** Overrides the `spinner` messages. */
  messages?: MessageOverrides<"spinner"> | undefined
}

/** A standalone loading indicator: a `role="status"` region with a visually hidden label. */
export function Spinner({ size = "md", label, messages, className, ...rest }: SpinnerProps) {
  const m = useMessages("spinner", messages)
  return (
    <>
      <Styles name="spinner" css={spinnerCss} />
      <span
        data-scope="spinner"
        data-part="root"
        data-size={size}
        role="status"
        className={cx("parley-spinner", className)}
        {...rest}
      >
        <span className="parley-visually-hidden">{label ?? m.loading}</span>
      </span>
    </>
  )
}
