import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"
import { useField } from "../field"
import { Styles } from "../provider"
import nativeSelectCss from "../styles/generated/native-select"

export interface NativeSelectProps extends Omit<ComponentProps<"select">, "size"> {
  /** Control height. */
  size?: "sm" | "md" | "lg" | undefined
}

/** A styled native `<select>` with `<option>` / `<optgroup>` children. `className` and `style` go on the wrapper; rest props and `ref` go to the `<select>`. Joins `Field` like `Input`. */
export function NativeSelect({
  size = "md",
  className,
  style,
  id,
  "aria-describedby": describedBy,
  ...rest
}: NativeSelectProps) {
  const field = useField({ id, "aria-describedby": describedBy, "aria-label": rest["aria-label"] })
  return (
    <>
      <Styles name="native-select" css={nativeSelectCss} />
      <span
        data-scope="native-select"
        data-part="root"
        data-size={size}
        data-disabled={(rest.disabled ?? field.disabled) || undefined}
        className={cx("parley-native-select", className)}
        style={style}
      >
        <select data-scope="native-select" data-part="select" {...field} {...rest} />
      </span>
    </>
  )
}
