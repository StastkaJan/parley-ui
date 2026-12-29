import { cx } from "@parley-ui/core/utils"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import * as toggleGroup from "@zag-js/toggle-group"
import { createContext, use, useId, useLayoutEffect, useState, type ComponentProps } from "react"
import { useLocale, Styles } from "../provider"
import toggleCss from "../styles/generated/toggle"
import toggleGroupCss from "../styles/generated/toggle-group"

interface ToggleGroupContextValue {
  api: ReturnType<typeof toggleGroup.connect>
  itemIds: Map<string, string>
  variant: "outline" | "ghost"
  size: "sm" | "md" | "lg"
}
const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null)

function useToggleGroupContext(part: string): ToggleGroupContextValue {
  const ctx = use(ToggleGroupContext)
  if (!ctx) throw new Error(`ToggleGroup.${part} must be used inside ToggleGroup.Root`)
  return ctx
}

interface ToggleGroupRootBaseProps extends Omit<ComponentProps<"div">, "defaultValue" | "dir"> {
  /** Lets more than one item be on; otherwise turning one on turns the others off, and none at all may be on. */
  multiple?: boolean | undefined
  /** Controlled values of the items that are on. `undefined` means uncontrolled. */
  value?: string[] | undefined
  /** Starting values when uncontrolled. */
  defaultValue?: string[] | undefined
  /** Called with the new values. */
  onValueChange?: ((value: string[]) => void) | undefined
  /** Which arrow keys move focus, and the layout direction. */
  orientation?: "horizontal" | "vertical" | undefined
  /** Arrow keys wrap from the last item to the first and back. */
  loopFocus?: boolean | undefined
  /** Disables every item. */
  disabled?: boolean | undefined
  /** Visual weight of the items. */
  variant?: "outline" | "ghost" | undefined
  /** Height of the items. */
  size?: "sm" | "md" | "lg" | undefined
}

/** Props of `ToggleGroup.Root`. The group needs `aria-label` or `aria-labelledby`. */
export type ToggleGroupRootProps = ToggleGroupRootBaseProps &
  (
    | { "aria-label": string; "aria-labelledby"?: string | undefined }
    | { "aria-labelledby": string; "aria-label"?: string | undefined }
  )

/** A set of toggles with one Tab stop and arrow-key focus: a `toolbar` of `aria-pressed` buttons. */
function Root({
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  loopFocus = true,
  disabled = false,
  variant = "outline",
  size = "md",
  className,
  ...rest
}: ToggleGroupRootProps) {
  const { dir } = useLocale()
  const id = useId()
  const [itemIds] = useState(() => new Map<string, string>())
  const service = useMachine(toggleGroup.machine, {
    id,
    ids: { root: rest.id, item: (item) => itemIds.get(item) ?? `toggle-group:${id}:${item}` },
    dir,
    multiple,
    value,
    defaultValue,
    onValueChange: onValueChange ? (details) => onValueChange(details.value) : undefined,
    orientation,
    loopFocus,
    disabled,
  })
  const api = toggleGroup.connect(service, normalizeProps)
  return (
    <>
      <Styles name="toggle" css={toggleCss} />
      <Styles name="toggle-group" css={toggleGroupCss} />
      <ToggleGroupContext value={{ api, itemIds, variant, size }}>
        <div
          {...mergeProps(
            api.getRootProps(),
            { role: "toolbar", "aria-orientation": orientation },
            disabled ? { tabIndex: -1 } : undefined,
            { className: cx("parley-toggle-group", className) },
            rest,
          )}
        />
      </ToggleGroupContext>
    </>
  )
}

export interface ToggleGroupItemProps extends Omit<ComponentProps<"button">, "value" | "type"> {
  /** Identifies the item in the group's value. */
  value: string
  /** Disables this item. */
  disabled?: boolean | undefined
}

/** One toggle in the group. An icon-only item needs `aria-label`. */
function Item({ value, disabled, className, ...rest }: ToggleGroupItemProps) {
  const { api, itemIds, variant, size } = useToggleGroupContext("Item")
  if (rest.id) itemIds.set(value, rest.id)
  else itemIds.delete(value)
  useLayoutEffect(() => {
    if (rest.id) itemIds.set(value, rest.id)
    return () => void itemIds.delete(value)
  }, [itemIds, value, rest.id])
  const { role: _role, "aria-checked": _checked, ...itemProps } = api.getItemProps({ value, disabled })
  const { pressed } = api.getItemState({ value, disabled })
  return (
    <button
      data-variant={variant}
      data-size={size}
      {...mergeProps(itemProps, { "aria-pressed": pressed, className }, rest)}
    />
  )
}

/** A set of toggles with one Tab stop: `ToggleGroup.Root`, `ToggleGroup.Item`. */
export const ToggleGroup = { Root, Item }
