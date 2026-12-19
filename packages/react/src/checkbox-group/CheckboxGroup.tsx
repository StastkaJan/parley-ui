import { composeRefs, cx } from "@parley-ui/core/utils"
import { useCallback, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { Checkbox, CheckboxGroupContext, type CheckboxGroupContextValue } from "../checkbox/Checkbox"
import { useField } from "../field"
import { useControllableState, useFormReset } from "../utils"

export interface CheckboxGroupProps extends Omit<ComponentProps<"fieldset">, "defaultValue" | "onChange"> {
  /** Visible group name, rendered as the `<legend>`. */
  legend: ReactNode
  /** Controlled list of checked values. */
  value?: string[]
  /** Starting list when uncontrolled. */
  defaultValue?: string[]
  /** Called with the new list after any item or "select all" changes. */
  onValueChange?: (value: string[]) => void
  /** Form field name given to every item. */
  name?: string
  /** Disables the whole group, "select all" included. */
  disabled?: boolean
  /** Label of a parent checkbox rendered first: checked when all items are, mixed when some are; it selects or clears every enabled item. */
  selectAll?: ReactNode
}

/** Several related on/off choices in a `<fieldset>`, optionally with a "select all" parent. */
export function CheckboxGroup({
  legend,
  value,
  defaultValue = [],
  onValueChange,
  name,
  disabled = false,
  selectAll,
  className,
  children,
  ref,
  "aria-describedby": ownDescribedBy,
  ...rest
}: CheckboxGroupProps) {
  const describedBy = useField({ "aria-describedby": ownDescribedBy })["aria-describedby"]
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
      disabled,
      register,
      toggle: (item, on) => setChecked((prev) => (on ? [...prev, item] : prev.filter((v) => v !== item))),
    }),
    [checked, name, disabled, register, setChecked],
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
      data-disabled={disabled || undefined}
      data-select-all={selectAll !== undefined || undefined}
      disabled={disabled || undefined}
      aria-describedby={describedBy}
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
            disabled={disabled || enabled.length === 0}
          />
        )}
        <div data-scope="checkbox-group" data-part="items">
          {children}
        </div>
      </CheckboxGroupContext>
    </fieldset>
  )
}
