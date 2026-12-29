import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"
import { useField } from "../field"
import { Styles } from "../provider"
import textareaCss from "../styles/generated/textarea"

export interface TextareaProps extends ComponentProps<"textarea"> {
  /** Text size and padding. */
  size?: "sm" | "md" | "lg" | undefined
  /** Whether the user can drag the height. */
  resize?: "none" | "vertical" | undefined
}

/** A multi-line text input. Inside `Field.Root` it takes its id, description, invalid, required and disabled state; explicit props win. */
export function Textarea({
  size = "md",
  resize = "vertical",
  className,
  id,
  "aria-describedby": describedBy,
  ...rest
}: TextareaProps) {
  const field = useField({ id, "aria-describedby": describedBy, "aria-label": rest["aria-label"] })
  return (
    <>
      <Styles name="textarea" css={textareaCss} />
      <textarea
        data-scope="textarea"
        data-part="root"
        data-size={size}
        data-resize={resize}
        {...field}
        className={cx("parley-textarea", className)}
        {...rest}
      />
    </>
  )
}
