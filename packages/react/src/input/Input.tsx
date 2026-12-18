import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"
import { useField } from "../field"

export interface InputProps extends Omit<ComponentProps<"input">, "type" | "size"> {
  /** Text-like input types. For numbers use NumberField. */
  type?: "text" | "email" | "tel" | "url" | "password" | "search" | undefined
  /** Control height. */
  size?: "sm" | "md" | "lg" | undefined
}

/** A single-line text input. Inside `Field.Root` it takes its id, description, invalid, required and disabled state; explicit props win. */
export function Input({ type = "text", size = "md", className, ...rest }: InputProps) {
  const field = useField()
  return (
    <input
      data-scope="input"
      data-part="root"
      data-size={size}
      type={type}
      {...field}
      className={cx("parley-input", className)}
      {...rest}
    />
  )
}
