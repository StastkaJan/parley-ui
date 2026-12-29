import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"
import { Styles } from "../provider"
import separatorCss from "../styles/generated/separator"

export interface SeparatorProps extends Omit<ComponentProps<"div">, "children"> {
  /** Direction of the line. */
  orientation?: "horizontal" | "vertical" | undefined
  /** Visual only: hidden from assistive technology. */
  decorative?: boolean | undefined
}

/** A line between groups of content: `<hr>`, or `role="separator"` when vertical. */
export function Separator({
  orientation = "horizontal",
  decorative = false,
  className,
  ...rest
}: SeparatorProps) {
  const props = {
    "data-scope": "separator",
    "data-part": "root",
    "data-orientation": orientation,
    className: cx("parley-separator", className),
  }
  return (
    <>
      <Styles name="separator" css={separatorCss} />
      {decorative ? (
        <div {...props} role="none" {...rest} />
      ) : orientation === "vertical" ? (
        <div {...props} role="separator" aria-orientation="vertical" {...rest} />
      ) : (
        <hr {...props} {...(rest as ComponentProps<"hr">)} />
      )}
    </>
  )
}
