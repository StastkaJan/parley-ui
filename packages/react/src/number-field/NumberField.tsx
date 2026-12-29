import { composeRefs, cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import { NumberFormatter } from "@internationalized/number"
import * as numberInput from "@zag-js/number-input"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { useId, useLayoutEffect, useRef, type ComponentProps, type KeyboardEvent } from "react"
import { useField } from "../field"
import { useLocale, useMessages, Styles } from "../provider"
import numberFieldCss from "../styles/generated/number-field"

export interface NumberFieldProps extends Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "type" | "size" | "min" | "max" | "step" | "dir" | "children"
> {
  /** Controlled value; `null` is empty. `undefined` means uncontrolled. */
  value?: number | null | undefined
  /** Starting value when uncontrolled. */
  defaultValue?: number | null | undefined
  /** Called with the parsed number (`null` when empty) as the user types, steps or blurs. */
  onValueChange?: ((value: number | null) => void) | undefined
  /** Lowest allowed value. Steps stop at it; a typed value below it stays, marks the input invalid and blocks form submit. */
  min?: number | undefined
  /** Highest allowed value. Steps stop at it; a typed value above it stays, marks the input invalid and blocks form submit. */
  max?: number | undefined
  /** Arrow keys and the buttons move by one step; Page Up/Down by ten. */
  step?: number | undefined
  /** `Intl.NumberFormat` options for the shown text, e.g. `{ style: "currency", currency: "CZK" }`. */
  formatOptions?: Intl.NumberFormatOptions | undefined
  /** Control height. */
  size?: "sm" | "md" | "lg" | undefined
  /** Marks the input `aria-invalid`. Defaults to the surrounding `Field`, then to whether the value is out of range. */
  invalid?: boolean | undefined
  /** Overrides the `numberField` messages (button names, range errors). */
  messages?: MessageOverrides<"numberField"> | undefined
}

const localeFormat: Intl.NumberFormatOptions = {}

const toText = (value: number | null | undefined, format: NumberFormatter) =>
  value === undefined ? undefined : value === null || Number.isNaN(value) ? "" : format.format(value)

/** Enter an exact number, formatted for the provider locale, with − and + buttons. Built on the Zag `number-input` machine. */
export function NumberField({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  formatOptions,
  size = "md",
  invalid,
  messages,
  name,
  id,
  disabled,
  required,
  readOnly,
  className,
  style,
  ref,
  "aria-describedby": ownDescribedBy,
  ...rest
}: NumberFieldProps) {
  const { "aria-describedby": describedBy, ...field } = useField({ "aria-describedby": ownDescribedBy })
  const { locale, dir } = useLocale()
  const m = useMessages("numberField", messages)
  const format = new NumberFormatter(
    locale,
    (formatOptions ?? localeFormat) as ConstructorParameters<typeof NumberFormatter>[1],
  )
  const service = useMachine(numberInput.machine, {
    id: useId(),
    ids: { input: id ?? field.id },
    dir,
    locale,
    formatOptions: formatOptions ?? localeFormat,
    min,
    max,
    step,
    clampValueOnBlur: false,
    value: toText(value, format),
    defaultValue: toText(defaultValue, format),
    onValueChange: onValueChange
      ? (details: numberInput.ValueChangeDetails) =>
          onValueChange(Number.isNaN(details.valueAsNumber) ? null : details.valueAsNumber)
      : undefined,
    disabled: disabled ?? field.disabled,
    required: required ?? field.required,
    readOnly,
    invalid: invalid ?? !!field["aria-invalid"],
    translations: { incrementLabel: m.increment, decrementLabel: m.decrement },
  } as Parameters<typeof useMachine<numberInput.Machine>>[1])
  const api = numberInput.connect(service, normalizeProps)
  const input = useRef<HTMLInputElement>(null)
  const n = api.valueAsNumber
  const rangeError =
    max !== undefined && n > max
      ? m.tooHigh(format.format(max))
      : min !== undefined && n < min
        ? m.tooLow(format.format(min))
        : ""
  useLayoutEffect(() => {
    input.current?.setCustomValidity(rangeError)
  }, [rangeError])
  const isInvalid = invalid ?? (!!field["aria-invalid"] || rangeError !== "")
  const marks = { "aria-invalid": isInvalid || undefined, "data-invalid": isInvalid ? "" : undefined }
  const pageKeys = (event: KeyboardEvent) => {
    const type = { PageUp: "INPUT.ARROW_UP", PageDown: "INPUT.ARROW_DOWN" }[event.key]
    if (!type || readOnly) return
    event.preventDefault()
    service.send({ type, step: step * 10 })
  }
  return (
    <>
      <Styles name="number-field" css={numberFieldCss} />
      <div
        {...mergeProps(api.getRootProps(), { className: cx("parley-number-field", className), style })}
        data-invalid={marks["data-invalid"]}
        data-size={size}
      >
        <div {...api.getControlProps()} {...marks}>
          <button {...api.getDecrementTriggerProps()}>
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              focusable="false"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3 8h10" />
            </svg>
          </button>
          <input
            {...mergeProps(api.getInputProps(), marks, { onKeyDown: pageKeys }, rest)}
            aria-describedby={describedBy}
            ref={composeRefs(input, ref)}
          />
          <button {...api.getIncrementTriggerProps()}>
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              focusable="false"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3 8h10M8 3v10" />
            </svg>
          </button>
        </div>
        {name !== undefined && (
          <input
            type="hidden"
            name={name}
            form={rest.form}
            value={Number.isNaN(api.valueAsNumber) ? "" : String(api.valueAsNumber)}
          />
        )}
      </div>
    </>
  )
}
