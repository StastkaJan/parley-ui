import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"

/** Props of `VisuallyHidden`: any `span` props. */
export type VisuallyHiddenProps = ComponentProps<"span">

/** Text that screen readers read but that is not shown: a `span` clipped to 1px. */
export function VisuallyHidden({ className, ...rest }: VisuallyHiddenProps) {
  return (
    <span
      data-scope="visually-hidden"
      data-part="root"
      className={cx("parley-visually-hidden", className)}
      {...rest}
    />
  )
}
