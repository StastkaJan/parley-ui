import { composeRefs, cx } from "@parley-ui/core/utils"
import { createContext, use, useId, useMemo, useRef, type ComponentProps, type ReactNode } from "react"
import { useFormGroup } from "../form/group"
import { useControllableState, useFormReset } from "../utils"
import { Styles } from "../provider"
import radioGroupCss from "../styles/generated/radio-group"

interface RadioGroupContextValue {
  name: string
  value: string | null
  setValue: (value: string) => void
  disabled: boolean
  required: boolean
  invalid: boolean
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

function useRadioGroupContext(part: string): RadioGroupContextValue {
  const ctx = use(RadioGroupContext)
  if (!ctx) throw new Error(`RadioGroup.${part} must be used inside RadioGroup.Root`)
  return ctx
}

export interface RadioGroupRootProps extends Omit<ComponentProps<"fieldset">, "defaultValue" | "onChange"> {
  /** Visible group name, rendered as the `<legend>`. */
  legend: ReactNode
  /** Hint for the whole group, under the legend, linked with `aria-describedby`. */
  description?: ReactNode | undefined
  /** Error text for the whole group, linked with `aria-describedby`. Rendered only while the group is invalid. Inside `Form`, it replaces the native validation message. */
  error?: ReactNode | undefined
  /** Controlled selected value. `null` means nothing is selected. */
  value?: string | null | undefined
  /** Starting value when uncontrolled. */
  defaultValue?: string | null | undefined
  /** Called with the newly selected value, or `null` when a form reset clears the selection. */
  onValueChange?: ((value: string | null) => void) | undefined
  /** Form field name shared by the radios. Defaults to a generated one. */
  name?: string | undefined
  /** Layout direction. Arrow keys work in both directions either way. */
  orientation?: "vertical" | "horizontal" | undefined
  /** Disables every option. */
  disabled?: boolean | undefined
  /** One option must be chosen before the form submits (native validation). */
  required?: boolean | undefined
  /** Marks the group `aria-invalid`, shows the invalid style and the `error`. Inside `Form`, a failed submit sets it until an option is chosen; an explicit value wins. */
  invalid?: boolean | undefined
}

/** Pick exactly one of a few visible options: native radios in a `<fieldset>`. */
function Root({
  legend,
  description,
  error,
  value,
  defaultValue = null,
  onValueChange,
  name,
  orientation = "vertical",
  disabled = false,
  required = false,
  invalid,
  className,
  children,
  ref,
  "aria-describedby": ownDescribedBy,
  ...rest
}: RadioGroupRootProps) {
  const id = useId()
  const errorNode = useRef<HTMLParagraphElement>(null)
  const root = useRef<HTMLFieldSetElement>(null)
  const [current, setValue] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const formError = useFormGroup(name ?? id, root, errorNode, current)
  const isInvalid = invalid ?? formError !== undefined
  const errorText = isInvalid ? (error ?? formError) : undefined
  const describedBy = [
    ...new Set(
      [
        ...(ownDescribedBy?.split(/\s+/) ?? []),
        description ? `${id}-description` : undefined,
        errorText ? `${id}-error` : undefined,
      ].filter(Boolean),
    ),
  ].join(" ")
  useFormReset(root, current, setValue)
  const context = useMemo<RadioGroupContextValue>(
    () => ({
      name: name ?? id,
      value: current,
      setValue,
      disabled,
      required,
      invalid: isInvalid,
    }),
    [name, id, current, setValue, disabled, required, isInvalid],
  )
  return (
    <>
      <Styles name="radio-group" css={radioGroupCss} />
      <fieldset
        data-scope="radio-group"
        data-part="root"
        data-orientation={orientation}
        data-disabled={disabled || undefined}
        data-invalid={isInvalid || undefined}
        disabled={disabled || undefined}
        role="radiogroup"
        aria-labelledby={`${id}-legend`}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy || undefined}
        className={cx("parley-radio-group", className)}
        ref={composeRefs(ref, root)}
        {...rest}
      >
        <legend data-scope="radio-group" data-part="legend" id={`${id}-legend`}>
          {legend}
        </legend>
        {description && (
          <p data-scope="radio-group" data-part="group-description" id={`${id}-description`}>
            {description}
          </p>
        )}
        {errorText && (
          <p data-scope="radio-group" data-part="group-error" id={`${id}-error`} ref={errorNode}>
            {errorText}
          </p>
        )}
        <div data-scope="radio-group" data-part="items">
          <RadioGroupContext value={context}>{children}</RadioGroupContext>
        </div>
      </fieldset>
    </>
  )
}

export interface RadioGroupItemProps extends Omit<
  ComponentProps<"input">,
  "type" | "value" | "checked" | "defaultChecked" | "name" | "children"
> {
  /** The value this option selects. */
  value: string
  /** Visible label; names the radio. */
  label: ReactNode
  /** Hint under the label, linked with `aria-describedby`. */
  description?: ReactNode | undefined
  /** Disables this option only. */
  disabled?: boolean | undefined
}

/** One option: a native radio inside its label. `className` and `style` go on the label; rest props and `ref` on the `<input>`. */
function Item({
  value,
  label,
  description,
  disabled = false,
  className,
  style,
  onChange,
  ref,
  ...rest
}: RadioGroupItemProps) {
  const ctx = useRadioGroupContext("Item")
  const id = useId()
  const labelId = `${id}-label`
  const descriptionId = description ? `${id}-description` : undefined
  const checked = ctx.value === value
  const state = checked ? "checked" : "unchecked"
  const isDisabled = disabled || ctx.disabled
  const input = useRef<HTMLInputElement>(null)
  useFormReset(input, checked)
  return (
    <label
      data-scope="radio-group"
      data-part="item"
      data-state={state}
      data-disabled={isDisabled || undefined}
      data-invalid={ctx.invalid || undefined}
      className={cx("parley-radio", className)}
      style={style}
    >
      <input
        data-scope="radio-group"
        data-part="control"
        data-state={state}
        id={`${id}-control`}
        type="radio"
        name={ctx.name}
        value={value}
        checked={checked}
        disabled={isDisabled || undefined}
        required={ctx.required || undefined}
        aria-labelledby={rest["aria-label"] === undefined ? labelId : undefined}
        aria-describedby={descriptionId}
        onChange={(event) => {
          onChange?.(event)
          if (event.target.checked) ctx.setValue(value)
        }}
        ref={composeRefs(ref, input)}
        {...rest}
      />
      <span data-scope="radio-group" data-part="label" id={labelId}>
        {label}
      </span>
      {description && (
        <span data-scope="radio-group" data-part="description" id={descriptionId}>
          {description}
        </span>
      )}
    </label>
  )
}

/** A single choice from a few options: `RadioGroup.Root` and `RadioGroup.Item`. */
export const RadioGroup = { Root, Item }
