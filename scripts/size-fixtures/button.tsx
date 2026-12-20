import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"

export function Button({ className, ...rest }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-scope="button"
      data-part="root"
      className={cx("parley-button", className)}
      {...rest}
    />
  )
}
