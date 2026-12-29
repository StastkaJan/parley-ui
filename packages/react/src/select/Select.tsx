import { composeRefs, cx } from "@parley-ui/core/utils"
import type { MessageOverrides, Messages } from "@parley-ui/core/messages"
import * as select from "@zag-js/select"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import { createContext, Fragment, use, useId, useMemo, type ComponentProps, type ReactNode } from "react"
import { useField, useFieldLabelId } from "../field"
import { useLocale, useMessages, useTheme, Styles } from "../provider"
import { usePresence } from "../utils/usePresence"
import selectCss from "../styles/generated/select"

/** The item shape read when no `itemToString` / `itemToValue` / `isItemDisabled` is given. */
export interface SelectItem {
  value: string
  label: string
  disabled?: boolean | undefined
}

interface SelectContextValue {
  api: select.Api
  messages: Messages["select"]
  readOnly: boolean
  label: { "aria-label"?: string | undefined; "aria-labelledby"?: string | undefined }
  describedBy: string | undefined
}

const SelectContext = createContext<SelectContextValue | null>(null)

function useSelectContext(part: string): SelectContextValue {
  const ctx = use(SelectContext)
  if (!ctx) throw new Error(`Select.${part} must be used inside Select.Root`)
  return ctx
}

export interface SelectRootProps<T = SelectItem> extends Omit<ComponentProps<"div">, "defaultValue"> {
  /** All options, in order. */
  items: readonly T[]
  /** Text shown and matched by typeahead for an item. Default `item.label`. */
  itemToString?: ((item: T) => string) | undefined
  /** Value stored and submitted for an item. Default `item.value`. */
  itemToValue?: ((item: T) => string) | undefined
  /** Whether an item can't be picked. Default `item.disabled`. */
  isItemDisabled?: ((item: T) => boolean) | undefined
  /** Group key (shown as the group's label) for an item. Items then render in groups. */
  groupBy?: ((item: T) => string) | undefined
  /** Controlled selected values. */
  value?: string[] | undefined
  /** Starting selected values when uncontrolled. */
  defaultValue?: string[] | undefined
  /** Called with the new selected values and their items. */
  onValueChange?: ((value: string[], items: T[]) => void) | undefined
  /** Controlled open state of the list. */
  open?: boolean | undefined
  /** Starting open state when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called when the list asks to open or close. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Allows more than one value; the list stays open after a pick. */
  multiple?: boolean | undefined
  /** Disables the trigger. Defaults to the surrounding `Field`. */
  disabled?: boolean | undefined
  /** Shows the value but blocks changes. */
  readOnly?: boolean | undefined
  /** Marks the trigger `aria-invalid`. Defaults to the surrounding `Field`. */
  invalid?: boolean | undefined
  /** Makes the hidden `<select>` `required`. Defaults to the surrounding `Field`. */
  required?: boolean | undefined
  /** Name of the hidden `<select>` that submits the value with the form. */
  name?: string | undefined
  /** Overrides the `select` messages. */
  messages?: MessageOverrides<"select"> | undefined
}

/** Holds the select state and renders its wrapper `<div>` with a hidden native `<select>` for forms. */
function Root<T = SelectItem>({
  items,
  itemToString,
  itemToValue,
  isItemDisabled,
  groupBy,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  multiple = false,
  disabled,
  readOnly = false,
  invalid,
  required,
  name,
  messages,
  className,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: SelectRootProps<T>) {
  const { dir } = useLocale()
  const m = useMessages("select", messages)
  const field = useField({ "aria-describedby": ariaDescribedBy })
  const labelId = useFieldLabelId()
  const collection = useMemo(
    () =>
      select.collection<T>({
        items,
        ...(itemToString && { itemToString }),
        ...(itemToValue && { itemToValue }),
        ...(isItemDisabled && { isItemDisabled }),
        ...(groupBy && { groupBy }),
      }),
    [items, itemToString, itemToValue, isItemDisabled, groupBy],
  )

  const service = useMachine(
    select.machine as select.Machine<T>,
    {
      id: useId(),
      ids: { ...(field.id && { hiddenSelect: field.id }), ...(labelId && { label: labelId }) },
      collection,
      value,
      defaultValue,
      onValueChange: (details: select.ValueChangeDetails<T>) => onValueChange?.(details.value, details.items),
      open,
      defaultOpen,
      onOpenChange: (details: select.OpenChangeDetails) => onOpenChange?.(details.open),
      multiple,
      disabled: disabled ?? !!field.disabled,
      readOnly,
      invalid: invalid ?? !!field["aria-invalid"],
      required: required ?? !!field.required,
      name,
      positioning: { gutter: 4 },
      dir,
    } as Parameters<typeof useMachine<select.Machine<T>>>[1],
  )
  const api = select.connect(service, normalizeProps) as select.Api

  return (
    <>
      <Styles name="select" css={selectCss} />
      <SelectContext
        value={{
          api,
          messages: m,
          readOnly,
          label: { "aria-label": ariaLabel, ...(ariaLabelledBy && { "aria-labelledby": ariaLabelledBy }) },
          describedBy: field["aria-describedby"],
        }}
      >
        <div {...mergeProps(api.getRootProps(), { className: cx("parley-select", className) }, rest)}>
          {children}
          <select {...api.getHiddenSelectProps()}>
            {api.empty && <option value="" />}
            {api.collection.items.map((item) => {
              const v = api.collection.getItemValue(item) ?? ""
              return (
                <option key={v} value={v} disabled={api.collection.getItemDisabled(item)}>
                  {api.collection.stringifyItem(item)}
                </option>
              )
            })}
          </select>
        </div>
      </SelectContext>
    </>
  )
}

/** The button that shows the value (or the `select.placeholder` message) and opens the list. `role="combobox"`. */
function Trigger({ className, ...rest }: Omit<ComponentProps<"button">, "children">) {
  const { api, messages, readOnly, label, describedBy } = useSelectContext("Trigger")
  return (
    <button
      {...mergeProps(
        api.getTriggerProps(),
        label,
        { "aria-readonly": readOnly || undefined },
        describedBy ? { "aria-describedby": describedBy } : {},
        { className: cx("parley-select-trigger", className) },
        rest,
      )}
    >
      <span {...api.getValueTextProps()}>{api.valueAsString || messages.placeholder}</span>
      <span {...api.getIndicatorProps()}>
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </span>
    </button>
  )
}

export interface SelectContentProps<T = SelectItem> extends Omit<ComponentProps<"div">, "children"> {
  /** Renders one option; return a `Select.Item`. Default: `<Select.Item item={item} />`. */
  children?: ((item: T) => ReactNode) | undefined
}

/** The listbox popup, in a portal under the trigger. Takes focus while open and renders the items and their groups. */
function Content<T = SelectItem>({ className, children, ref, ...rest }: SelectContentProps<T>) {
  const { api } = useSelectContext("Content")
  const presence = usePresence({ present: api.open })
  const theme = useTheme()
  if (!presence.mounted) return null
  const renderItem = (item: T) => (
    <Fragment key={api.collection.getItemValue(item)}>
      {children ? children(item) : <Item item={item} />}
    </Fragment>
  )
  return (
    <Portal>
      <div {...api.getPositionerProps()} className="parley-select-positioner" data-parley-theme={theme}>
        <div
          {...mergeProps(
            api.getContentProps(),
            presence.props,
            { className: cx("parley-select-content", className) },
            rest,
          )}
          ref={composeRefs(presence.props.ref, ref)}
        >
          {api.collection.group().map(([group, items], index) =>
            group ? (
              <div key={group} {...api.getItemGroupProps({ id: String(index) })}>
                <div {...api.getItemGroupLabelProps({ htmlFor: String(index) })}>{group}</div>
                {items.map(renderItem)}
              </div>
            ) : (
              items.map(renderItem)
            ),
          )}
        </div>
      </div>
    </Portal>
  )
}

export interface SelectItemProps<T = SelectItem> extends ComponentProps<"div"> {
  /** The item this option stands for. */
  item: T
  /** Option content. Default: the item's text. */
  children?: ReactNode | undefined
}

/** One option (`role="option"`), with a check mark while selected. */
function Item<T = SelectItem>({ item, className, children, ...rest }: SelectItemProps<T>) {
  const { api } = useSelectContext("Item")
  return (
    <div
      {...mergeProps(api.getItemProps({ item }), { className: cx("parley-select-item", className) }, rest)}
    >
      <span {...api.getItemTextProps({ item })}>{children ?? api.collection.stringifyItem(item)}</span>
      <span {...api.getItemIndicatorProps({ item })}>
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 8.5l3.5 3.5L13 5" />
        </svg>
      </span>
    </div>
  )
}

/** A button that opens a custom listbox, backed by a hidden native `<select>` for forms: `Root`, `Trigger`, `Content`, `Item`. */
export const Select = { Root, Trigger, Content, Item }
