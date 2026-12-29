import { composeRefs, cx } from "@parley-ui/core/utils"
import type { MessageOverrides, Messages } from "@parley-ui/core/messages"
import * as combobox from "@zag-js/combobox"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import {
  createContext,
  Fragment,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import { useField, useFieldLabelId } from "../field"
import { useLocale, useMessages, useTheme, Styles } from "../provider"
import { useFormReset } from "../utils"
import { usePresence } from "../utils/usePresence"
import comboboxCss from "../styles/generated/combobox"

/** The item shape read when no `itemToString` / `itemToValue` / `isItemDisabled` is given. */
export interface ComboboxItem {
  value: string
  label: string
  disabled?: boolean | undefined
}

interface ComboboxContextValue {
  api: combobox.Api
  messages: Messages["combobox"]
  required: boolean
  reset: () => void
  label: { "aria-label"?: string | undefined; "aria-labelledby"?: string | undefined }
  describedBy: string | undefined
}

const ComboboxContext = createContext<ComboboxContextValue | null>(null)

function useComboboxContext(part: string): ComboboxContextValue {
  const ctx = use(ComboboxContext)
  if (!ctx) throw new Error(`Combobox.${part} must be used inside Combobox.Root`)
  return ctx
}

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase()
const contains = (text: string, query: string) => fold(text).includes(fold(query))

export interface ComboboxRootProps<T = ComboboxItem> extends Omit<ComponentProps<"div">, "defaultValue"> {
  /** All options. Filtered against the typed text by `filter`. */
  items: readonly T[]
  /** Text shown and matched for an item. Default `item.label`. */
  itemToString?: ((item: T) => string) | undefined
  /** Value stored for an item. Default `item.value`. */
  itemToValue?: ((item: T) => string) | undefined
  /** Whether an item can't be picked. Default `item.disabled`. */
  isItemDisabled?: ((item: T) => boolean) | undefined
  /** Group key (shown as the group's label) for an item. Items then render in groups. */
  groupBy?: ((item: T) => string) | undefined
  /** Keeps an item when it matches the typed text. Default: contains, ignoring case and accents. `null` shows `items` as given (filter them yourself). */
  filter?: (((itemText: string, query: string) => boolean) | null) | undefined
  /** Controlled selected values. */
  value?: string[] | undefined
  /** Starting selected values when uncontrolled. */
  defaultValue?: string[] | undefined
  /** Called with the new selected values and their items. */
  onValueChange?: ((value: string[], items: T[]) => void) | undefined
  /** Controlled text in the input. */
  inputValue?: string | undefined
  /** Starting text when uncontrolled. */
  defaultInputValue?: string | undefined
  /** Called when the text in the input changes. */
  onInputValueChange?: ((inputValue: string) => void) | undefined
  /** Controlled open state of the list. */
  open?: boolean | undefined
  /** Starting open state when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called when the list asks to open or close. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Allows more than one value; the list stays open after a pick and the input clears. */
  multiple?: boolean | undefined
  /** Disables the input and triggers. Defaults to the surrounding `Field`. */
  disabled?: boolean | undefined
  /** Shows the value but blocks changes. */
  readOnly?: boolean | undefined
  /** Marks the input `aria-invalid`. Defaults to the surrounding `Field`. */
  invalid?: boolean | undefined
  /** Blocks form submit until a value is picked (typed text alone does not count). Defaults to the surrounding `Field`. */
  required?: boolean | undefined
  /** Submits each selected value as a hidden input with this name. */
  name?: string | undefined
  /** Overrides the `combobox` messages. */
  messages?: MessageOverrides<"combobox"> | undefined
}

/** Holds the combobox state and renders its wrapper `<div>`. */
function Root<T = ComboboxItem>({
  items,
  itemToString,
  itemToValue,
  isItemDisabled,
  groupBy,
  filter = contains,
  value,
  defaultValue,
  onValueChange,
  inputValue,
  defaultInputValue,
  onInputValueChange,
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
}: ComboboxRootProps<T>) {
  const { dir } = useLocale()
  const m = useMessages("combobox", messages)
  const field = useField({ "aria-describedby": ariaDescribedBy })
  const labelId = useFieldLabelId()
  const [query, setQuery] = useState("")
  const all = useMemo(
    () =>
      combobox.collection<T>({
        items,
        ...(itemToString && { itemToString }),
        ...(itemToValue && { itemToValue }),
        ...(isItemDisabled && { isItemDisabled }),
        ...(groupBy && { groupBy }),
      }),
    [items, itemToString, itemToValue, isItemDisabled, groupBy],
  )
  const collection = useMemo(
    () => (filter && query ? all.filter((text) => filter(text, query)) : all),
    [all, filter, query],
  )

  const service = useMachine(
    combobox.machine as combobox.Machine<T>,
    {
      id: useId(),
      ids: { ...(field.id && { input: field.id }), ...(labelId && { label: labelId }) },
      collection,
      value,
      defaultValue,
      onValueChange: (details: combobox.ValueChangeDetails<T>) =>
        onValueChange?.(details.value, details.items),
      inputValue,
      defaultInputValue,
      onInputValueChange: (details: combobox.InputValueChangeDetails) => {
        if (details.reason === "input-change") setQuery(details.inputValue)
        onInputValueChange?.(details.inputValue)
      },
      open,
      defaultOpen,
      onOpenChange: (details: combobox.OpenChangeDetails) => {
        if (!details.open) setQuery("")
        onOpenChange?.(details.open)
      },
      multiple,
      disabled: disabled ?? !!field.disabled,
      readOnly,
      invalid: invalid ?? !!field["aria-invalid"],
      positioning: { gutter: 4 },
      translations: {
        triggerLabel: m.toggle,
        clearTriggerLabel: m.clear,
        noResults: m.empty,
        resultsCount: m.results,
        highlightedItem: ({ label, selected }: combobox.HighlightedItemDetails) =>
          m.highlighted(label, selected),
      },
      dir,
    } as Parameters<typeof useMachine<combobox.Machine<T>>>[1],
  )
  const api = combobox.connect(service, normalizeProps) as combobox.Api
  const reset = () => {
    const firstValue = service.context.initial("value")
    const firstText = service.context.initial("inputValue")
    if (value === undefined) service.context.set("value", firstValue)
    else {
      onValueChange?.(firstValue, all.findMany(firstValue))
      if (value.join("\n") !== firstValue.join("\n")) return
    }
    if (inputValue !== undefined) onInputValueChange?.(firstText)
    else service.context.set("inputValue", firstText)
  }

  return (
    <>
      <Styles name="combobox" css={comboboxCss} />
      <ComboboxContext
        value={{
          api,
          messages: m,
          required: required ?? !!field.required,
          reset,
          label: {
            "aria-label": labelId ? undefined : ariaLabel,
            ...(ariaLabelledBy && { "aria-labelledby": ariaLabelledBy }),
          },
          describedBy: field["aria-describedby"],
        }}
      >
        <div {...mergeProps(api.getRootProps(), { className: cx("parley-combobox", className) }, rest)}>
          {children}
          {name && api.value.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
        </div>
      </ComboboxContext>
    </>
  )
}

/** Lays out the input and its trigger buttons as one box. */
function Control({ className, ...rest }: ComponentProps<"div">) {
  const { api } = useComboboxContext("Control")
  return (
    <div
      {...mergeProps(api.getControlProps(), { className: cx("parley-combobox-control", className) }, rest)}
    />
  )
}

/** The editable text input (`role="combobox"`). Focus stays here; the list uses `aria-activedescendant`. */
function Input({ className, ref, ...rest }: Omit<ComponentProps<"input">, "value" | "defaultValue">) {
  const { api, messages, required, reset, label, describedBy } = useComboboxContext("Input")
  const input = useRef<HTMLInputElement>(null)
  const missing = required && api.value.length === 0
  useLayoutEffect(() => {
    input.current?.setCustomValidity(missing ? messages.required : "")
  }, [missing, messages.required])
  useFormReset(input, null, reset)
  return (
    <input
      {...mergeProps(
        api.getInputProps(),
        label,
        { "aria-required": required || undefined },
        describedBy ? { "aria-describedby": describedBy } : {},
        { className: cx("parley-combobox-input", className) },
        rest,
      )}
      ref={composeRefs(input, ref)}
    />
  )
}

/** Opens and closes the list. Named from `combobox.toggle`; not in the Tab order. */
function Trigger({ className, ...rest }: Omit<ComponentProps<"button">, "children">) {
  const { api } = useComboboxContext("Trigger")
  return (
    <button
      {...mergeProps(api.getTriggerProps(), { className: cx("parley-combobox-trigger", className) }, rest)}
    >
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
    </button>
  )
}

/** Clears the value. Named from `combobox.clear`; hidden while nothing is selected; not in the Tab order. */
function ClearTrigger({ className, ...rest }: Omit<ComponentProps<"button">, "children">) {
  const { api } = useComboboxContext("ClearTrigger")
  return (
    <button
      {...mergeProps(api.getClearTriggerProps(), { className: cx("parley-combobox-clear", className) }, rest)}
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
      >
        <path d="M4 4l8 8M12 4l-8 8" />
      </svg>
    </button>
  )
}

export interface ComboboxContentProps<T = ComboboxItem> extends Omit<ComponentProps<"div">, "children"> {
  /** Renders one option; return a `Combobox.Item`. Default: `<Combobox.Item item={item} />`. */
  children?: ((item: T) => ReactNode) | undefined
}

/** The listbox popup, in a portal under the input. Renders the filtered items, their groups, and the empty state. */
function Content<T = ComboboxItem>({ className, children, ref, ...rest }: ComboboxContentProps<T>) {
  const { api, messages } = useComboboxContext("Content")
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
      <div {...api.getPositionerProps()} className="parley-combobox-positioner" data-parley-theme={theme}>
        <div
          {...mergeProps(
            api.getContentProps(),
            presence.props,
            { className: cx("parley-combobox-content", className) },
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
        {api.collection.size === 0 && (
          <div data-scope="combobox" data-part="empty" className="parley-combobox-empty">
            {messages.empty}
          </div>
        )}
      </div>
    </Portal>
  )
}

export interface ComboboxItemProps<T = ComboboxItem> extends ComponentProps<"div"> {
  /** The item this option stands for. */
  item: T
  /** Option content. Default: the item's text. */
  children?: ReactNode | undefined
}

/** One option (`role="option"`), with a check mark while selected. */
function Item<T = ComboboxItem>({ item, className, children, ...rest }: ComboboxItemProps<T>) {
  const { api } = useComboboxContext("Item")
  return (
    <div
      {...mergeProps(api.getItemProps({ item }), { className: cx("parley-combobox-item", className) }, rest)}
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

/** An editable input with a filtered list of options: `Root`, `Control`, `Input`, `Trigger`, `ClearTrigger`, `Content`, `Item`. */
export const Combobox = { Root, Control, Input, Trigger, ClearTrigger, Content, Item }
