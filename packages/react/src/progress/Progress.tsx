import { composeRefs, cx } from "@parley-ui/core/utils"
import { type ComponentProps, type ReactNode } from "react"
import { Styles } from "../provider"
import { RangeLayout, useRangeField } from "../utils"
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
  const { controlId, describedBy, track, percent } = useRangeField<HTMLProgressElement>(
    "Progress",
    label,
    id,
    ownDescribedBy,
    rest,
  )
  const indeterminate = value == null
  const state = indeterminate ? "indeterminate" : max > 0 && value >= max ? "complete" : "loading"
  const text = indeterminate ? undefined : (formatValue?.(value, max) ?? percent(max > 0 ? value / max : 0))
  return (
    <>
      <Styles name="progress" css={progressCss} />
      <RangeLayout
        scope="progress"
        state={state}
        className={cx("parley-progress", className)}
        style={style}
        label={label}
        controlId={controlId}
        valueText={showValue ? text : undefined}
      >
        <progress
          data-scope="progress"
          data-part="track"
          data-state={state}
          id={controlId}
          max={max}
          value={indeterminate ? undefined : max > 0 ? value : 0}
          aria-valuetext={formatValue ? text : undefined}
          aria-describedby={describedBy}
          ref={composeRefs(ref, track)}
          {...rest}
        />
      </RangeLayout>
    </>
  )
}
