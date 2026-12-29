import type { ToneOf } from "../utils"
import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"
import { Styles } from "../provider"
import badgeCss from "../styles/generated/badge"

export interface BadgeProps extends ComponentProps<"span"> {
  /** Visual weight. */
  variant?: "solid" | "soft" | "outline" | undefined
  /** Colour role. */
  tone?: ToneOf<"neutral" | "primary" | "danger" | "success" | "warning"> | undefined
  /** Text size. */
  size?: "sm" | "md" | undefined
}

/** A short, non-interactive label: status, count or category. */
export function Badge({ variant = "soft", tone = "neutral", size = "md", className, ...rest }: BadgeProps) {
  return (
    <>
      <Styles name="badge" css={badgeCss} />
      <span
        data-scope="badge"
        data-part="root"
        data-variant={variant}
        data-tone={tone}
        data-size={size}
        className={cx("parley-badge", className)}
        {...rest}
      />
    </>
  )
}
