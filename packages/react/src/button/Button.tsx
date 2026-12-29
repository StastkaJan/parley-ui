import type { ToneOf } from "../utils"
import { cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import type { ComponentProps, MouseEvent } from "react"
import { useMessages, Styles } from "../provider"
import buttonCss from "../styles/generated/button"

interface ButtonBaseProps extends Omit<ComponentProps<"button">, "type"> {
  /** Visual weight. */
  variant?: "solid" | "soft" | "outline" | "ghost" | undefined
  /** Colour role. */
  tone?: ToneOf<"primary" | "neutral" | "danger" | "success"> | undefined
  /** Control height. */
  size?: "sm" | "md" | "lg" | undefined
  /** Shows a spinner and ignores clicks; stays focusable and announces "Loading". */
  loading?: boolean | undefined
  /** Native button type. */
  type?: "button" | "submit" | "reset" | undefined
  /** Overrides the `button` messages. */
  messages?: MessageOverrides<"button"> | undefined
}

type IconOnlyProps =
  | { iconOnly: true; "aria-label": string; "aria-labelledby"?: string | undefined }
  | { iconOnly: true; "aria-labelledby": string; "aria-label"?: string | undefined }
  | { iconOnly?: false | undefined }

/** Props of `Button`. An `iconOnly` button needs `aria-label` or `aria-labelledby`. */
export type ButtonProps = ButtonBaseProps & IconOnlyProps

/** An action trigger: a native `<button>` with variants, tones, sizes and a loading state. */
export function Button({
  variant = "solid",
  tone = "primary",
  size = "md",
  loading = false,
  iconOnly = false,
  type = "button",
  messages,
  className,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  const m = useMessages("button", messages)
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }
  return (
    <>
      <Styles name="button" css={buttonCss} />
      <button
        data-scope="button"
        data-part="root"
        data-variant={variant}
        data-tone={tone}
        data-size={size}
        data-icon-only={iconOnly || undefined}
        data-loading={loading || undefined}
        type={type}
        aria-busy={loading || undefined}
        aria-disabled={loading || rest["aria-disabled"] || undefined}
        className={cx("parley-button", className)}
        onClick={handleClick}
        {...rest}
      >
        <span data-scope="button" data-part="label">
          {children}
        </span>
        {loading && (
          <span data-scope="button" data-part="spinner">
            <span className="parley-visually-hidden">{m.loading}</span>
          </span>
        )}
      </button>
    </>
  )
}
