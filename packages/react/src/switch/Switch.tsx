import { composeRefs, cx } from "@parley-ui/core/utils"
import { useId, useRef, type ChangeEvent, type ComponentProps, type ReactNode } from "react"
import { useField } from "../field"
import { useControllableState, useFormReset } from "../utils"
import { Styles } from "../provider"
import switchCss from "../styles/generated/switch"

export interface SwitchProps extends Omit<
  ComponentProps<"input">,
  "type" | "role" | "checked" | "defaultChecked" | "size" | "children"
> {
  /** Controlled state. */
  checked?: boolean | undefined
  /** Starting state when uncontrolled. */
  defaultChecked?: boolean | undefined
  /** Called with the new state after a click or Space. */
  onCheckedChange?: ((checked: boolean) => void) | undefined
  /** Visible label; names the switch. */
  label: ReactNode
  /** Hint under the label, linked with `aria-describedby`. */
  description?: ReactNode | undefined
  /** Track size. */
  size?: "sm" | "md" | undefined
  /** Marks the switch `aria-invalid` and shows the invalid style. Defaults to the surrounding `Field`. */
  invalid?: boolean | undefined
}

/** An on/off setting that applies at once: a native checkbox with `role="switch"` inside its label. */
export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  description,
  size = "md",
  invalid,
  disabled,
  className,
  style,
  onChange,
  ref,
  id: ownId,
  "aria-describedby": ownDescribedBy,
  ...rest
}: SwitchProps) {
  const [on, setOn] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  })
  const input = useRef<HTMLInputElement>(null)
  useFormReset(input, on, setOn)
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event)
    setOn(event.target.checked)
  }
  const id = useId()
  const labelId = `${id}-label`
  const descriptionId = description ? `${id}-description` : undefined
  const field = useField({
    id: ownId,
    "aria-describedby": [ownDescribedBy, descriptionId].filter(Boolean).join(" ") || undefined,
    "aria-label": rest["aria-label"],
  })
  const isDisabled = disabled ?? field.disabled
  const isInvalid = invalid ?? !!field["aria-invalid"]
  const state = on ? "checked" : "unchecked"
  return (
    <>
      <Styles name="switch" css={switchCss} />
      <label
        data-scope="switch"
        data-part="root"
        data-state={state}
        data-size={size}
        data-disabled={isDisabled || undefined}
        data-invalid={isInvalid || undefined}
        className={cx("parley-switch", className)}
        style={style}
      >
        <input
          data-scope="switch"
          data-part="control"
          data-state={state}
          type="checkbox"
          role="switch"
          id={field.id ?? id}
          checked={on}
          disabled={isDisabled}
          required={field.required}
          aria-labelledby={rest["aria-label"] === undefined ? labelId : undefined}
          aria-describedby={field["aria-describedby"]}
          aria-invalid={isInvalid || undefined}
          onChange={handleChange}
          ref={composeRefs(ref, input)}
          {...rest}
        />
        <span data-scope="switch" data-part="label" id={labelId}>
          {label}
        </span>
        {description && (
          <span data-scope="switch" data-part="description" id={descriptionId}>
            {description}
          </span>
        )}
      </label>
    </>
  )
}
