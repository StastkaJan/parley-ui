import { composeRefs, cx } from "@parley-ui/core/utils"
import { useCallback, useId, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { Checkbox, CheckboxGroupContext, type CheckboxGroupContextValue } from "../checkbox/Checkbox"
import { useFormGroup } from "../form/group"
import { useControllableState, useFormReset } from "../utils"
import { Styles } from "../provider"
import checkboxGroupCss from "../styles/generated/checkbox-group"

export interface CheckboxGroupProps extends Omit<ComponentProps<"fieldset">, "defaultValue" | "onChange"> {
  /** Visible group name, rendered as the `<legend>`. */
  legend: ReactNode
  /** Hint for the whole group, under the legend, linked with `aria-describedby`. */
  description?: ReactNode | undefined
  /** Error text for the whole group, linked from the fieldset and every item with `aria-describedby`. Rendered only while the group is invalid. Inside `Form`, it replaces the native validation message. */
  error?: ReactNode | undefined
  /** Controlled list of checked values. */
  value?: string[] | undefined
  /** Starting list when uncontrolled. */
  defaultValue?: string[] | undefined
  /** Called with the new list after any item or "select all" changes. */
  onValueChange?: ((value: string[]) => void) | undefined
  /** Form field name given to every item. `Form` shows the group's validation error only for a named group. */
  name?: string | undefined
  /** Disables the whole group, "select all" included. */
  disabled?: boolean | undefined
  /** At least one item must be checked before the form submits: every item is `required` while none is checked. */
  required?: boolean | undefined
  /** Marks every item `aria-invalid`, shows the invalid style and the `error`. Inside `Form`, a failed submit sets it until an item is checked; an explicit value wins. */
  invalid?: boolean | undefined
  /** Label of a parent checkbox rendered first: checked when all items are, mixed when some are; it selects or clears every enabled item. */
  selectAll?: ReactNode | undefined
}

/** Several related on/off choices in a `<fieldset>`, optionally with a "select all" parent. */
export function CheckboxGroup({
  legend,
  description,
  error,
  value,
  defaultValue = [],
  onValueChange,
  name,
  disabled = false,
  required = false,
  invalid,
  selectAll,
  className,
  children,
  ref,
  "aria-describedby": ownDescribedBy,
  ...rest
}: CheckboxGroupProps) {
  const id = useId()
  const root = useRef<HTMLFieldSetElement>(null)
  const errorNode = useRef<HTMLParagraphElement>(null)
  const [checked, setChecked] = useControllableState({ value, defaultValue, onChange: onValueChange })
  const formError = useFormGroup(name, root, errorNode, checked)
  const isInvalid = invalid ?? formError !== undefined
  const errorText = isInvalid ? (error ?? formError) : undefined
  const errorId = errorText ? `${id}-error` : undefined
  const describedBy = [
    ...new Set(
      [
        ...(ownDescribedBy?.split(/\s+/) ?? []),
        description ? `${id}-description` : undefined,
        errorId,
      ].filter(Boolean),
    ),
  ].join(" ")
  useFormReset(root, checked, setChecked)
  const [items, setItems] = useState<ReadonlyMap<string, boolean>>(new Map())
  const register = useCallback((item: string, itemDisabled: boolean) => {
    setItems((prev) => new Map(prev).set(item, itemDisabled))
    return () =>
      setItems((prev) => {
        const next = new Map(prev)
        next.delete(item)
        return next
      })
  }, [])
  const context = useMemo<CheckboxGroupContextValue>(
    () => ({
      value: checked,
      name,
      disabled,
      required: required && checked.length === 0,
      invalid: isInvalid,
      errorId,
      register,
      toggle: (item, on) => setChecked((prev) => (on ? [...prev, item] : prev.filter((v) => v !== item))),
    }),
    [checked, name, disabled, required, isInvalid, errorId, register, setChecked],
  )

  const all = [...items.keys()]
  const enabled = all.filter((item) => !items.get(item))
  const count = all.filter((item) => checked.includes(item)).length
  const parentState = count === 0 ? false : count === all.length ? true : "indeterminate"
  const allEnabledChecked = enabled.every((item) => checked.includes(item))
  const toggleAll = () =>
    setChecked((prev) =>
      allEnabledChecked
        ? prev.filter((v) => !enabled.includes(v))
        : [...prev, ...enabled.filter((v) => !prev.includes(v))],
    )

  return (
    <>
      <Styles name="checkbox-group" css={checkboxGroupCss} />
      <fieldset
        data-scope="checkbox-group"
        data-part="root"
        data-disabled={disabled || undefined}
        data-invalid={isInvalid || undefined}
        data-select-all={selectAll !== undefined || undefined}
        disabled={disabled || undefined}
        aria-describedby={describedBy || undefined}
        className={cx("parley-checkbox-group", className)}
        ref={composeRefs(ref, root)}
        {...rest}
      >
        <legend data-scope="checkbox-group" data-part="legend">
          {legend}
        </legend>
        {description && (
          <p data-scope="checkbox-group" data-part="group-description" id={`${id}-description`}>
            {description}
          </p>
        )}
        {errorText && (
          <p data-scope="checkbox-group" data-part="group-error" id={errorId} ref={errorNode}>
            {errorText}
          </p>
        )}
        <CheckboxGroupContext value={context}>
          {selectAll !== undefined && (
            <Checkbox
              label={selectAll}
              checked={parentState}
              onCheckedChange={toggleAll}
              disabled={disabled || enabled.length === 0}
              invalid={isInvalid}
            />
          )}
          <div data-scope="checkbox-group" data-part="items">
            {children}
          </div>
        </CheckboxGroupContext>
      </fieldset>
    </>
  )
}
