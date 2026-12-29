import { cx } from "@parley-ui/core/utils"
import type { ComponentProps } from "react"
import { useControllableState } from "../utils"
import { Styles } from "../provider"
import toggleCss from "../styles/generated/toggle"

export interface ToggleProps extends Omit<ComponentProps<"button">, "type"> {
  /** Controlled pressed state. `undefined` means uncontrolled. */
  pressed?: boolean | undefined
  /** Starting pressed state when uncontrolled. */
  defaultPressed?: boolean | undefined
  /** Called with the new pressed state. */
  onPressedChange?: ((pressed: boolean) => void) | undefined
  /** Visual weight. */
  variant?: "outline" | "ghost" | undefined
  /** Control height. */
  size?: "sm" | "md" | "lg" | undefined
}

/** An on/off button: a native `<button aria-pressed>`. */
export function Toggle({
  pressed: pressedProp,
  defaultPressed = false,
  onPressedChange,
  variant = "outline",
  size = "md",
  className,
  onClick,
  ...rest
}: ToggleProps) {
  const [pressed, setPressed] = useControllableState({
    value: pressedProp,
    defaultValue: defaultPressed,
    onChange: onPressedChange,
  })
  return (
    <>
      <Styles name="toggle" css={toggleCss} />
      <button
        data-scope="toggle"
        data-part="root"
        data-state={pressed ? "on" : "off"}
        data-variant={variant}
        data-size={size}
        type="button"
        aria-pressed={pressed}
        className={cx("parley-toggle", className)}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) setPressed(!pressed)
        }}
        {...rest}
      />
    </>
  )
}
