import { composeRefs, cx } from "@parley-ui/core/utils"
import * as menu from "@zag-js/menu"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import { createContext, use, useEffect, useId, type ComponentProps, type ReactNode } from "react"
import { Button, type ButtonProps } from "../button"
import type { Placement } from "../popover"
import { useLocale, useTheme, Styles } from "../provider"
import { useControllableState, type ToneOf } from "../utils"
import { usePresence } from "../utils/usePresence"
import buttonCss from "../styles/generated/button"
import menuCss from "../styles/generated/menu"

interface MenuContextValue {
  api: menu.Api
  service: menu.Service
  parent: MenuContextValue | null
}
const MenuContext = createContext<MenuContextValue | null>(null)
const GroupContext = createContext<string | null>(null)
const RadioContext = createContext<{ value: string | null; setValue: (value: string) => void } | null>(null)

function useMenuContext(part: string): MenuContextValue {
  const ctx = use(MenuContext)
  if (!ctx) throw new Error(`Menu.${part} must be used inside Menu.Root`)
  return ctx
}

export interface MenuRootProps {
  /** Controlled open state. */
  open?: boolean | undefined
  /** Starting open state when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called when the menu asks to open or close. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Placement next to the trigger. Default `"bottom-start"`. Submenus always open to the inline end. */
  placement?: Placement | undefined
  /** Arrow keys wrap from the last item to the first and back. Default `false`. */
  loopFocus?: boolean | undefined
  /** Close the whole menu after a `Menu.Item` is chosen. Checkbox and radio items never close it. Default `true`. */
  closeOnSelect?: boolean | undefined
  /** Called with the `value` of the chosen item. */
  onSelect?: ((value: string) => void) | undefined
  children?: ReactNode | undefined
}

/** State holder for a menu or a submenu (nested inside `Menu.Content`). Renders no element. */
function Root({
  open,
  defaultOpen,
  onOpenChange,
  placement = "bottom-start",
  loopFocus = false,
  closeOnSelect = true,
  onSelect,
  children,
}: MenuRootProps) {
  const parent = use(MenuContext)
  const { dir } = useLocale()
  const service = useMachine(menu.machine, {
    id: useId(),
    open,
    defaultOpen,
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
    onSelect: onSelect ? (details) => onSelect(details.value) : undefined,
    loopFocus,
    closeOnSelect,
    positioning: { placement },
    dir,
  })
  const api = menu.connect(service, normalizeProps)
  useEffect(() => {
    if (!parent) return
    parent.api.setChild(service)
    api.setParent(parent.service)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- linked once on mount, as in Zag's nested-menu pattern
  }, [])
  return (
    <>
      <Styles name="button" css={buttonCss} />
      <Styles name="menu" css={menuCss} />
      <MenuContext value={{ api, service, parent }}>{children}</MenuContext>
    </>
  )
}

/** Opens the menu. Takes Button props. */
function Trigger(props: ButtonProps) {
  const { api } = useMenuContext("Trigger")
  return <Button {...(mergeProps(api.getTriggerProps(), props) as ButtonProps)} />
}

/** The item that opens a submenu. Place it first inside a nested `Menu.Root`. */
function TriggerItem({ className, children, ...rest }: ComponentProps<"div">) {
  const { api, parent } = useMenuContext("TriggerItem")
  if (!parent) throw new Error("Menu.TriggerItem must be used inside a Menu.Root nested in Menu.Content")
  return (
    <div
      {...mergeProps(
        parent.api.getTriggerItemProps(api),
        { className: cx("parley-menu-item", className) },
        rest,
      )}
    >
      {children}
      <svg
        className="parley-menu-submenu-icon"
        viewBox="0 0 16 16"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
      >
        <path d="M6 3l5 5-5 5" />
      </svg>
    </div>
  )
}

/** The list of items, rendered in a portal, positioned and animated. */
function Content({ className, ref, ...rest }: ComponentProps<"div">) {
  const ctx = useMenuContext("Content")
  const { api } = ctx
  const theme = useTheme()
  let root = ctx
  while (root.parent) root = root.parent
  const presence = usePresence({ present: api.open })
  if (!presence.mounted) return null
  return (
    <Portal>
      <div {...api.getPositionerProps()} className="parley-menu-positioner" data-parley-theme={theme}>
        <div
          {...mergeProps(
            api.getContentProps(),
            presence.props,
            {
              className: cx("parley-menu", className),
              onKeyDown: ({ key }: { key: string }) => key === "Tab" && root.api.setOpen(false),
            },
            rest,
          )}
          ref={composeRefs(presence.props.ref, ref)}
        />
      </div>
    </Portal>
  )
}

export interface MenuItemProps extends Omit<ComponentProps<"div">, "onSelect"> {
  /** Unique value inside this menu; passed to `onSelect`. */
  value: string
  /** Skipped by the arrow keys and not selectable, but still announced. */
  disabled?: boolean | undefined
  /** Colour role; `danger` for destructive actions (pair it with clear text). */
  tone?: ToneOf<"neutral" | "danger"> | undefined
  /** Called when the item is chosen by click, Enter or Space. */
  onSelect?: (() => void) | undefined
}

/** An action in the menu. */
function Item({ value, disabled, tone = "neutral", onSelect, className, ref, ...rest }: MenuItemProps) {
  const { api } = useMenuContext("Item")
  const props = api.getItemProps({ value, disabled })
  return (
    <div
      data-tone={tone}
      {...mergeProps(props, { className: cx("parley-menu-item", className) }, rest)}
      ref={composeRefs(ref, (node) =>
        node && onSelect ? api.addItemListener({ id: props.id, onSelect }) : undefined,
      )}
    />
  )
}

export interface MenuRadioItemProps extends Omit<ComponentProps<"div">, "onSelect"> {
  /** Unique value inside this menu. */
  value: string
  /** Skipped by the arrow keys and not selectable, but still announced. */
  disabled?: boolean | undefined
}

function Option({
  type,
  checked,
  onCheckedChange,
  value,
  disabled,
  className,
  children,
  ...rest
}: MenuRadioItemProps & {
  type: "checkbox" | "radio"
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const { api } = useMenuContext(type === "checkbox" ? "CheckboxItem" : "RadioItem")
  const option = { type, value, checked, disabled, onCheckedChange, closeOnSelect: false }
  return (
    <div
      {...mergeProps(api.getOptionItemProps(option), { className: cx("parley-menu-item", className) }, rest)}
    >
      <svg
        {...api.getItemIndicatorProps(option)}
        viewBox="0 0 16 16"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        {type === "checkbox" ? (
          <path d="M3 8.5l3.5 3.5L13 4.5" />
        ) : (
          <circle cx="8" cy="8" r="3" fill="currentColor" />
        )}
      </svg>
      {children}
    </div>
  )
}

export interface MenuCheckboxItemProps extends MenuRadioItemProps {
  /** Controlled checked state. */
  checked?: boolean | undefined
  /** Starting checked state when uncontrolled. */
  defaultChecked?: boolean | undefined
  /** Called with the new checked state. */
  onCheckedChange?: ((checked: boolean) => void) | undefined
}

/** An item that toggles on and off (`menuitemcheckbox`). */
function CheckboxItem({ checked, defaultChecked = false, onCheckedChange, ...rest }: MenuCheckboxItemProps) {
  const [value, setValue] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  })
  return <Option {...rest} type="checkbox" checked={value} onCheckedChange={setValue} />
}

export interface MenuRadioGroupProps extends Omit<ComponentProps<"div">, "defaultValue"> {
  /** Controlled value of the checked item. */
  value?: string | null | undefined
  /** Starting value when uncontrolled. */
  defaultValue?: string | null | undefined
  /** Called with the value of the newly checked item. */
  onValueChange?: ((value: string) => void) | undefined
}

/** Groups `Menu.RadioItem`s; exactly one can be checked. Label it with `Menu.GroupLabel`. */
function RadioGroup({ value, defaultValue = null, onValueChange, ...rest }: MenuRadioGroupProps) {
  const [current, setCurrent] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: (next) => next !== null && onValueChange?.(next),
  })
  return (
    <RadioContext value={{ value: current, setValue: setCurrent }}>
      <Group {...rest} />
    </RadioContext>
  )
}

/** An item that is checked alone within its `Menu.RadioGroup` (`menuitemradio`). */
function RadioItem({ value, ...rest }: MenuRadioItemProps) {
  const group = use(RadioContext)
  if (!group) throw new Error("Menu.RadioItem must be used inside Menu.RadioGroup")
  return (
    <Option
      {...rest}
      value={value}
      type="radio"
      checked={group.value === value}
      onCheckedChange={() => group.setValue(value)}
    />
  )
}

/** Groups related items. Label it with `Menu.GroupLabel`. */
function Group({ className, ...rest }: ComponentProps<"div">) {
  const { api } = useMenuContext("Group")
  const id = useId()
  return (
    <GroupContext value={id}>
      <div
        {...mergeProps(
          api.getItemGroupProps({ id }),
          { className: cx("parley-menu-group", className) },
          rest,
        )}
      />
    </GroupContext>
  )
}

/** The visible name of a `Menu.Group` or `Menu.RadioGroup`; not focusable. */
function GroupLabel({ className, ...rest }: ComponentProps<"div">) {
  const { api } = useMenuContext("GroupLabel")
  const id = use(GroupContext)
  if (!id) throw new Error("Menu.GroupLabel must be used inside Menu.Group or Menu.RadioGroup")
  return (
    <div
      {...mergeProps(
        api.getItemGroupLabelProps({ htmlFor: id }),
        { className: cx("parley-menu-group-label", className) },
        rest,
      )}
    />
  )
}

/** A line between groups of items. */
function Separator({ className, ...rest }: ComponentProps<"div">) {
  const { api } = useMenuContext("Separator")
  return (
    <div
      {...mergeProps(api.getSeparatorProps(), { className: cx("parley-menu-separator", className) }, rest)}
    />
  )
}

/** Opens the menu from a right-click, a long press or Shift+F10 inside this area. Use it instead of `Menu.Trigger`, one trigger kind per `Menu.Root`. */
function ContextTrigger({ className, ...rest }: ComponentProps<"div">) {
  const { api } = useMenuContext("ContextTrigger")
  return (
    <div
      {...mergeProps(
        api.getContextTriggerProps(),
        { className: cx("parley-menu-context-trigger", className) },
        rest,
      )}
    />
  )
}

/** A menu of actions (APG menu button), opened from a button (`Trigger`) or by right-click on an area (`ContextTrigger`): `Root`, `Trigger`, `ContextTrigger`, `Content`, `Item`, `TriggerItem`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Group`, `GroupLabel`, `Separator`. */
export const Menu = {
  Root,
  Trigger,
  ContextTrigger,
  Content,
  Item,
  TriggerItem,
  CheckboxItem,
  RadioGroup,
  RadioItem,
  Group,
  GroupLabel,
  Separator,
}
