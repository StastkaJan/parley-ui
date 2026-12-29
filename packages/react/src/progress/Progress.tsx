import { composeRefs, cx } from "@parley-ui/core/utils"
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react"
import { useField } from "../field"
import { useLocale, Styles } from "../provider"
import progressCss from "../styles/generated/progress"

export interface ProgressProps extends Omit<ComponentProps<"progress">, "value" | "max" | "children"> {
  /** Current value. `null` or `undefined` shows an indeterminate bar. */
  value?: number | null | undefined
  /** The value at which the task is done. */
  max?: number | undefined
  /** Visible label; names the bar. Inside `Field.Root` use `Field.Label` instead. */
  label?: ReactNode | undefined
  /** Shows the value next to the label: a percent in the provider locale, or the `formatValue` text. */
  showValue?: boolean | undefined
  /** Text for the value, e.g. "3 of 10 files". Also read by screen readers as `aria-valuetext`. */
  formatValue?: ((value: number, max: number) => string) | undefined
}

/** Shows how far a task has got: a native `<progress>` with a label and an optional value. */
export function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  formatValue,
  className,
  style,
  id,
  ref,
  "aria-describedby": ownDescribedBy,
  ...rest
}: ProgressProps) {
  const field = useField({ id, "aria-describedby": ownDescribedBy })
  const { locale } = useLocale()
  const ownId = useId()
  const controlId = field.id ?? ownId
  const track = useRef<HTMLProgressElement>(null)
  const ariaLabel = rest["aria-label"]
  const ariaLabelledBy = rest["aria-labelledby"]
  const title = rest.title?.trim()
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" &&
      !ariaLabel &&
      !ariaLabelledBy &&
      !title &&
      !track.current?.labels?.length
    ) {
      console.warn("parley-ui: Progress has no accessible name. Add a label, a Field.Label or an aria-label.")
    }
  }, [label, ariaLabel, ariaLabelledBy, title, controlId])
  const indeterminate = value == null
  const state = indeterminate ? "indeterminate" : max > 0 && value >= max ? "complete" : "loading"
  const text = indeterminate
    ? undefined
    : (formatValue?.(value, max) ??
      new Intl.NumberFormat(locale, { style: "percent" }).format(
        max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0,
      ))
  return (
    <>
      <Styles name="progress" css={progressCss} />
      <div
        data-scope="progress"
        data-part="root"
        data-state={state}
        className={cx("parley-progress", className)}
        style={style}
      >
        {label != null && (
          <label data-scope="progress" data-part="label" htmlFor={controlId}>
            {label}
          </label>
        )}
        {showValue && text !== undefined && (
          <span data-scope="progress" data-part="value-text">
            {text}
          </span>
        )}
        <progress
          data-scope="progress"
          data-part="track"
          data-state={state}
          id={controlId}
          max={max}
          value={indeterminate ? undefined : max > 0 ? value : 0}
          aria-valuetext={formatValue ? text : undefined}
          aria-describedby={field["aria-describedby"]}
          ref={composeRefs(ref, track)}
          {...rest}
        />
      </div>
    </>
  )
}
