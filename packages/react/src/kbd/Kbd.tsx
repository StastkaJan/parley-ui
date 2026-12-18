import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"

export interface KbdProps extends ComponentProps<"kbd"> {
  /** Text size. */
  size?: "sm" | "md" | undefined
}

/** A key or shortcut the user presses, styled as a key cap: `<kbd>`. */
export function Kbd({ size = "md", className, ...rest }: KbdProps) {
  return (
    <kbd
      data-scope="kbd"
      data-part="root"
      data-size={size}
      className={cx("parley-kbd", className)}
      {...rest}
    />
  )
}
