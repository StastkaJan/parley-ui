import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"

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
  if (decorative) return <div {...props} role="none" {...rest} />
  if (orientation === "vertical")
    return <div {...props} role="separator" aria-orientation="vertical" {...rest} />
  return <hr {...props} {...(rest as ComponentProps<"hr">)} />
}
