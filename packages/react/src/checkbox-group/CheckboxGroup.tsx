import { composeRefs, cx } from "@parley-ui/core/utils"
import { useCallback, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { Checkbox, CheckboxGroupContext, type CheckboxGroupContextValue } from "../checkbox/Checkbox"
import { useField } from "../field"
import { useControllableState, useFormReset } from "../utils"

export interface CheckboxGroupProps extends Omit<ComponentProps<"fieldset">, "defaultValue" | "onChange"> {
  /** Visible group name, rendered as the `<legend>`. */
  legend: ReactNode
  /** Controlled list of checked values. */
  value?: string[] | undefined
  /** Starting list when uncontrolled. */
  defaultValue?: string[] | undefined
  /** Called with the new list after any item or "select all" changes. */
  onValueChange?: ((value: string[]) => void) | undefined
  /** Form field name given to every item. */
  name?: string | undefined
  /** Disables the whole group, "select all" included. Defaults to the surrounding `Field`. */
  disabled?: boolean | undefined
  /** Marks every item `aria-invalid` and shows the invalid style. Defaults to the surrounding `Field`. */
  invalid?: boolean | undefined
  /** Label of a parent checkbox rendered first: checked when all items are, mixed when some are; it selects or clears every enabled item. */
  selectAll?: ReactNode | undefined
}

/** Several related on/off choices in a `<fieldset>`, optionally with a "select all" parent. */
export function CheckboxGroup({
  legend,
  value,
  defaultValue = [],
  onValueChange,
  name,
  disabled,
  invalid,
  selectAll,
  className,
  children,
  ref,
  "aria-describedby": ownDescribedBy,
  ...rest
}: CheckboxGroupProps) {
  const field = useField({ "aria-describedby": ownDescribedBy })
  const isInvalid = invalid ?? !!field["aria-invalid"]
  const isDisabled = disabled ?? !!field.disabled
  const [checked, setChecked] = useControllableState({ value, defaultValue, onChange: onValueChange })
  const root = useRef<HTMLFieldSetElement>(null)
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
      disabled: isDisabled,
      invalid: isInvalid,
      register,
      toggle: (item, on) => setChecked((prev) => (on ? [...prev, item] : prev.filter((v) => v !== item))),
    }),
    [checked, name, isDisabled, isInvalid, register, setChecked],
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
    <fieldset
      data-scope="checkbox-group"
      data-part="root"
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
      data-select-all={selectAll !== undefined || undefined}
      disabled={isDisabled || undefined}
      aria-describedby={field["aria-describedby"]}
      className={cx("parley-checkbox-group", className)}
      ref={composeRefs(ref, root)}
      {...rest}
    >
      <legend data-scope="checkbox-group" data-part="legend">
        {legend}
      </legend>
      <CheckboxGroupContext value={context}>
        {selectAll !== undefined && (
          <Checkbox
            label={selectAll}
            checked={parentState}
            onCheckedChange={toggleAll}
            disabled={isDisabled || enabled.length === 0}
            invalid={isInvalid}
          />
        )}
        <div data-scope="checkbox-group" data-part="items">
          {children}
        </div>
      </CheckboxGroupContext>
    </fieldset>
  )
}
