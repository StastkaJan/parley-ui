import { cx } from "@parley-ui/core/utils"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"
import { createContext, use, useId, useState, type ComponentProps } from "react"
import { useLocale, Styles } from "../provider"
import tabsCss from "../styles/generated/tabs"

interface TabsContextValue {
  api: ReturnType<typeof tabs.connect>
  lazyMount: boolean
}
const TabsContext = createContext<TabsContextValue | null>(null)

function useTabsContext(part: string): TabsContextValue {
  const ctx = use(TabsContext)
  if (!ctx) throw new Error(`Tabs.${part} must be used inside Tabs.Root`)
  return ctx
}

export interface TabsRootProps extends Omit<ComponentProps<"div">, "defaultValue" | "dir"> {
  /** Controlled value of the selected tab. `undefined` means uncontrolled. */
  value?: string | undefined
  /** Starting selected tab when uncontrolled. */
  defaultValue?: string | undefined
  /** Called with the value of the newly selected tab. */
  onValueChange?: ((value: string) => void) | undefined
  /** `automatic` selects a tab when it gets focus; `manual` waits for Enter or Space. */
  activationMode?: "automatic" | "manual" | undefined
  /** Which arrow keys move between tabs, and the layout. */
  orientation?: "horizontal" | "vertical" | undefined
  /** Arrow keys wrap from the last tab to the first and back. */
  loopFocus?: boolean | undefined
  /** Mounts a panel the first time its tab is selected, then keeps it mounted. */
  lazyMount?: boolean | undefined
}

/** Switches between panels of one view. */
function Root({
  value,
  defaultValue,
  onValueChange,
  activationMode = "automatic",
  orientation = "horizontal",
  loopFocus = true,
  lazyMount = false,
  className,
  ...rest
}: TabsRootProps) {
  const { dir } = useLocale()
  const service = useMachine(tabs.machine, {
    id: useId(),
    dir,
    value,
    defaultValue,
    onValueChange: onValueChange ? (details) => onValueChange(details.value) : undefined,
    activationMode,
    orientation,
    loopFocus,
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <>
      <Styles name="tabs" css={tabsCss} />
      <TabsContext value={{ api, lazyMount }}>
        <div {...mergeProps(api.getRootProps(), { className: cx("parley-tabs", className) }, rest)} />
      </TabsContext>
    </>
  )
}

/** The row (or column) of tabs. Give it `aria-label` when the page has no heading that names it. */
function List({ className, ...rest }: ComponentProps<"div">) {
  const { api } = useTabsContext("List")
  return <div {...mergeProps(api.getListProps(), { className }, rest)} />
}

export interface TabsTriggerProps extends Omit<ComponentProps<"button">, "value" | "type"> {
  /** Identifies the tab and its panel. */
  value: string
  /** Disables this tab; arrow keys skip it. */
  disabled?: boolean | undefined
}

/** One tab. Children are its label. */
function Trigger({ value, disabled, className, ...rest }: TabsTriggerProps) {
  const { api } = useTabsContext("Trigger")
  return <button {...mergeProps(api.getTriggerProps({ value, disabled }), { className }, rest)} />
}

/** A bar that slides to the selected tab. Place it inside `Tabs.List`. */
function Indicator({ className, ...rest }: ComponentProps<"div">) {
  const { api } = useTabsContext("Indicator")
  return <div {...mergeProps(api.getIndicatorProps(), { className }, rest)} />
}

export interface TabsContentProps extends ComponentProps<"div"> {
  /** The value of the tab that shows this panel. */
  value: string
}

/** The panel of one tab. It is in the Tab order itself only when it holds nothing focusable. */
function Content({ value, className, ...rest }: TabsContentProps) {
  const { api, lazyMount } = useTabsContext("Content")
  const selected = api.value === value
  const [seen, setSeen] = useState(selected)
  if (selected && !seen) setSeen(true)
  if (lazyMount && !seen) return null
  return <div {...mergeProps(api.getContentProps({ value }), { className }, rest)} />
}

/** Tabs: `Tabs.Root`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Indicator`, `Tabs.Content`. */
export const Tabs = { Root, List, Trigger, Indicator, Content }
