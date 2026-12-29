import { composeRefs, cx } from "@parley-ui/core/utils"
import {
  createContext,
  use,
  useLayoutEffect,
  useRef,
  type ChangeEvent,
  type ComponentProps,
  type ReactNode,
} from "react"
import { useField } from "../field"
import { ChoiceLabel, useChoiceIds, useControllableState, useFormReset } from "../utils"
import { Styles } from "../provider"
import checkboxCss from "../styles/generated/checkbox"

export interface CheckboxGroupContextValue {
  value: string[]
  name: string | undefined
  disabled: boolean
  required: boolean
  invalid: boolean
  errorId: string | undefined
  toggle: (value: string, checked: boolean) => void
  register: (value: string, disabled: boolean) => () => void
}

export const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null)

export type CheckedState = boolean | "indeterminate"

export interface CheckboxProps extends Omit<
  ComponentProps<"input">,
  "type" | "checked" | "defaultChecked" | "value" | "children"
> {
  /** Controlled state. `"indeterminate"` shows the mixed mark; clicking it reports `true`. */
  checked?: CheckedState | undefined
  /** Starting state when uncontrolled. */
  defaultChecked?: CheckedState | undefined
  /** Called with the new state after a click or Space. */
  onCheckedChange?: ((checked: boolean) => void) | undefined
  /** Visible label; names the checkbox. */
  label: ReactNode
  /** Hint under the label, linked with `aria-describedby`. */
  description?: ReactNode | undefined
  /** Value submitted with the form, and the item's key inside `CheckboxGroup`. */
  value?: string | undefined
  /** Marks the checkbox `aria-invalid` and shows the invalid style. Inside an invalid `CheckboxGroup` it is invalid too. */
  invalid?: boolean | undefined
}

/** One on/off choice that takes effect on submit: a native checkbox inside its label. */
export function Checkbox({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  description,
  value,
  invalid,
  disabled,
  name,
  className,
  style,
  ref,
  onChange,
  id: ownId,
  "aria-describedby": ownDescribedBy,
  ...rest
}: CheckboxProps) {
  const group = use(CheckboxGroupContext)
  const inGroup = group !== null && value !== undefined
  const register = group?.register
  const ownDisabled = disabled ?? false
  useLayoutEffect(() => {
    if (register && value !== undefined) return register(value, ownDisabled)
  }, [register, value, ownDisabled])

  const [state, setState] = useControllableState<CheckedState>({
    value: inGroup ? group.value.includes(value) : checked,
    defaultValue: defaultChecked,
    onChange: (next) => onCheckedChange?.(next === true),
  })
  const input = useRef<HTMLInputElement>(null)
  useFormReset(input, state, inGroup ? undefined : setState)
  useLayoutEffect(() => {
    if (input.current) input.current.indeterminate = state === "indeterminate"
  }, [state])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event)
    const next = event.target.checked
    setState(next)
    if (inGroup) group.toggle(value, next)
    // The browser clears `indeterminate` on click; restore it in case a controlled parent keeps the state.
    event.target.indeterminate = state === "indeterminate"
  }

  const ids = useChoiceIds(description, rest["aria-label"])
  const { id, descriptionId } = ids
  const fromField = useField({
    id: group ? undefined : ownId,
    "aria-describedby": [ownDescribedBy, descriptionId].filter(Boolean).join(" ") || undefined,
    "aria-label": rest["aria-label"],
  })
  const field = group ? {} : fromField
  const dataState = state === "indeterminate" ? "indeterminate" : state ? "checked" : "unchecked"
  const isDisabled = ownDisabled || (inGroup && group.disabled) || !!field.disabled
  const isInvalid = invalid ?? ((inGroup && group.invalid) || !!field["aria-invalid"])

  return (
    <>
      <Styles name="checkbox" css={checkboxCss} />
      <ChoiceLabel
        scope="checkbox"
        state={dataState}
        disabled={isDisabled}
        invalid={isInvalid}
        className={cx("parley-checkbox", className)}
        style={style}
        ids={ids}
        label={label}
        description={description}
      >
        <input
          data-scope="checkbox"
          data-part="control"
          data-state={dataState}
          id={ownId ?? field.id ?? id}
          type="checkbox"
          checked={state === true}
          value={value}
          name={inGroup ? (name ?? group.name) : name}
          disabled={isDisabled || undefined}
          required={(inGroup && group.required) || field.required}
          aria-labelledby={ids.labelledBy}
          aria-describedby={
            group
              ? [ownDescribedBy, descriptionId, group.errorId].filter(Boolean).join(" ") || undefined
              : field["aria-describedby"]
          }
          aria-invalid={isInvalid || undefined}
          onChange={handleChange}
          ref={composeRefs(ref, input)}
          {...rest}
        />
      </ChoiceLabel>
    </>
  )
}
