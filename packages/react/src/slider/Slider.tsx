import { cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import * as slider from "@zag-js/slider"
import { useId, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { useField } from "../field"
import { useFieldLabelId } from "../field/Field"
import { useLocale, useMessages, Styles } from "../provider"
import sliderCss from "../styles/generated/slider"

export interface SliderMark {
  /** Where the mark sits. */
  value: number
  /** Text under the mark. */
  label?: ReactNode | undefined
}

export interface SliderProps extends Omit<
  ComponentProps<"div">,
  "defaultValue" | "dir" | "onChange" | "children"
> {
  /** Controlled values, one per thumb; two values make a range. `undefined` means uncontrolled. */
  value?: number[] | undefined
  /** Starting values when uncontrolled. Defaults to `[min]`. */
  defaultValue?: number[] | undefined
  /** Called with the new values while the user drags or presses keys. */
  onValueChange?: ((value: number[]) => void) | undefined
  /** Lowest value. */
  min?: number | undefined
  /** Highest value. */
  max?: number | undefined
  /** Distance between allowed values; arrow keys move by one step. */
  step?: number | undefined
  /** Which way the track runs. */
  orientation?: "horizontal" | "vertical" | undefined
  /** Ticks with optional text along the track. Hidden from screen readers. */
  marks?: SliderMark[] | undefined
  /** Text for a thumb's value, read by screen readers as `aria-valuetext`, e.g. `(v) => \`${v} %\``. */
  formatValue?: ((value: number, index: number) => string) | undefined
  /** Visible label; names the thumbs. Inside `Field.Root` use `Field.Label` instead. */
  label?: ReactNode | undefined
  /** Form field name; each thumb submits its value through a hidden input (`name[]` for a range). */
  name?: string | undefined
  /** Disables every thumb. */
  disabled?: boolean | undefined
  /** Marks every thumb `aria-invalid` and shows the invalid style. Defaults to the surrounding `Field`. */
  invalid?: boolean | undefined
  /** Overrides the `slider` messages. */
  messages?: MessageOverrides<"slider"> | undefined
}

/** Pick one value, or a range, by dragging a thumb or with the arrow keys. Built on the Zag `slider` machine. */
export function Slider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  orientation = "horizontal",
  marks,
  formatValue,
  label,
  name,
  disabled,
  invalid,
  messages,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: SliderProps) {
  const field = useField({ "aria-describedby": ariaDescribedBy })
  const fieldLabelId = useFieldLabelId()
  const isInvalid = invalid ?? !!field["aria-invalid"]
  const { dir } = useLocale()
  const m = useMessages("slider", messages)
  const id = useId()
  const count = (value ?? defaultValue ?? [min]).length
  const thumbId = (index: number) => `${id}-thumb-${index}`
  const labelId = fieldLabelId ?? ariaLabelledBy ?? (label != null ? `${id}-label` : undefined)
  const thumbName = (index: number) =>
    count < 2 ? undefined : index === 0 ? m.start : index === count - 1 ? m.end : undefined
  const thumbs = Array.from({ length: count }, (_, index) => index)
  const service = useMachine(slider.machine, {
    id,
    ids: { label: `${id}-label`, thumb: thumbId },
    dir,
    thumbAlignment: "center",
    min,
    max,
    step,
    orientation,
    name,
    value,
    defaultValue,
    disabled: disabled ?? field.disabled ?? false,
    invalid: isInvalid,
    onValueChange: onValueChange
      ? (details: slider.ValueChangeDetails) => onValueChange(details.value)
      : undefined,
    getAriaValueText: formatValue
      ? (details: slider.ValueTextDetails) => formatValue(details.value, details.index)
      : undefined,
    "aria-label": thumbs.map((index) =>
      labelId ? thumbName(index) : [ariaLabel, thumbName(index)].filter(Boolean).join(" ") || undefined,
    ),
    "aria-labelledby": thumbs.map(
      (index) => [labelId, thumbName(index) && thumbId(index)].filter(Boolean).join(" ") || undefined,
    ),
  } as Parameters<typeof useMachine<slider.Machine>>[1])
  const api = slider.connect(service, normalizeProps)
  const crossAxis: Record<string, (index: number) => void> =
    orientation === "horizontal"
      ? { ArrowUp: api.increment, ArrowDown: api.decrement }
      : { ArrowRight: api.increment, ArrowLeft: api.decrement }
  return (
    <>
      <Styles name="slider" css={sliderCss} />
      <div {...mergeProps(api.getRootProps(), { className: cx("parley-slider", className) }, rest)}>
        {label != null && <label {...api.getLabelProps()}>{label}</label>}
        <div {...api.getControlProps()}>
          <div {...api.getTrackProps()}>
            <div {...api.getRangeProps()} />
          </div>
          {api.value.map((_, index) => (
            <div
              key={index}
              {...mergeProps(api.getThumbProps({ index }), {
                "aria-describedby": field["aria-describedby"],
                "aria-invalid": isInvalid || undefined,
                onKeyDown: (event: KeyboardEvent) => crossAxis[event.key]?.(index),
              })}
            >
              <input {...api.getHiddenInputProps({ index })} />
            </div>
          ))}
        </div>
        {marks && (
          <div {...api.getMarkerGroupProps()}>
            {marks.map((mark) => (
              <span key={mark.value} {...api.getMarkerProps({ value: mark.value })}>
                {mark.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
