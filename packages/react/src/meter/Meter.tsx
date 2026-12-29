import type { ToneOf } from "../utils"
import { composeRefs, cx } from "@parley-ui/core/utils"
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react"
import { useField } from "../field"
import { useLocale, Styles } from "../provider"
import meterCss from "../styles/generated/meter"

export interface MeterProps extends Omit<ComponentProps<"meter">, "value" | "min" | "max" | "children"> {
  /** The measured value. */
  value: number
  /** Lower end of the range. */
  min?: number | undefined
  /** Upper end of the range. */
  max?: number | undefined
  /** Values at or below this are "low". */
  low?: number | undefined
  /** Values at or above this are "high". */
  high?: number | undefined
  /** The best value. With `low` and `high` it decides the tone: success, warning or danger. */
  optimum?: number | undefined
  /** Visible label; names the meter. Inside `Field.Root` use `Field.Label` instead. */
  label?: ReactNode | undefined
  /** Shows the value next to the label: a percent of the range in the provider locale, or the `formatValue` text. */
  showValue?: boolean | undefined
  /** Text for the value, e.g. "7 of 10 GB". Also read by screen readers as `aria-valuetext`. */
  formatValue?: ((value: number, min: number, max: number) => string) | undefined
}

type MeterTone = ToneOf<"success" | "warning" | "danger">

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi)

/** The HTML gauge regions (optimum, suboptimal, even less good), as Chromium computes them. */
export function meterTone(
  value: number,
  min: number,
  max: number,
  lowProp?: number,
  highProp?: number,
  optimumProp?: number,
): MeterTone | undefined {
  if (lowProp === undefined && highProp === undefined && optimumProp === undefined) return undefined
  const top = Math.max(max, min)
  const v = clamp(value, min, top)
  const low = clamp(lowProp ?? min, min, top)
  const high = clamp(highProp ?? top, low, top)
  const optimum = clamp(optimumProp ?? (min + top) / 2, min, top)
  if (optimum >= low && optimum <= high) return v >= low && v <= high ? "success" : "warning"
  if (optimum < low) return v <= low ? "success" : v <= high ? "warning" : "danger"
  return v >= high ? "success" : v >= low ? "warning" : "danger"
}

/** A measurement within a known range, like disk usage: a native `<meter>` whose tone follows `low`, `high` and `optimum`. */
export function Meter({
  value,
  min = 0,
  max = 100,
  low,
  high,
  optimum,
  label,
  showValue = false,
  formatValue,
  className,
  style,
  id,
  ref,
  "aria-describedby": ownDescribedBy,
  ...rest
}: MeterProps) {
  const field = useField({ id, "aria-describedby": ownDescribedBy })
  const { locale } = useLocale()
  const ownId = useId()
  const controlId = field.id ?? ownId
  const track = useRef<HTMLMeterElement>(null)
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
      console.warn("parley-ui: Meter has no accessible name. Add a label, a Field.Label or an aria-label.")
    }
  }, [label, ariaLabel, ariaLabelledBy, title, controlId])
  const tone = meterTone(value, min, max, low, high, optimum)
  const text =
    formatValue?.(value, min, max) ??
    new Intl.NumberFormat(locale, { style: "percent" }).format(clamp((value - min) / (max - min || 1), 0, 1))
  return (
    <>
      <Styles name="meter" css={meterCss} />
      <div
        data-scope="meter"
        data-part="root"
        data-tone={tone}
        className={cx("parley-meter", className)}
        style={style}
      >
        {label != null && (
          <label data-scope="meter" data-part="label" htmlFor={controlId}>
            {label}
          </label>
        )}
        {showValue && (
          <span data-scope="meter" data-part="value-text">
            {text}
          </span>
        )}
        <meter
          data-scope="meter"
          data-part="track"
          data-tone={tone}
          id={controlId}
          value={value}
          min={min}
          max={max}
          low={low}
          high={high}
          optimum={optimum}
          aria-valuetext={formatValue ? text : undefined}
          aria-describedby={field["aria-describedby"]}
          ref={composeRefs(ref, track)}
          {...rest}
        />
      </div>
    </>
  )
}
