import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"
import { Styles } from "../provider"
import skeletonCss from "../styles/generated/skeleton"

export interface SkeletonProps extends Omit<ComponentProps<"div">, "children"> {
  /** Placeholder shape. Size it with `style` or a class. */
  shape?: "text" | "rect" | "circle" | undefined
}

/** A placeholder block shown while content loads. Hidden from assistive technology. */
export function Skeleton({ shape = "text", className, ...rest }: SkeletonProps) {
  return (
    <>
      <Styles name="skeleton" css={skeletonCss} />
      <div
        data-scope="skeleton"
        data-part="root"
        data-shape={shape}
        aria-hidden="true"
        className={cx("parley-skeleton", className)}
        {...rest}
      />
    </>
  )
}
