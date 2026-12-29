import { cx } from "@parley-ui/core/utils"
import * as accordion from "@zag-js/accordion"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { createContext, use, useId, type ComponentProps } from "react"
import { useLocale, Styles } from "../provider"
import accordionCss from "../styles/generated/accordion"

interface AccordionContextValue {
  api: ReturnType<typeof accordion.connect>
  headingLevel: 1 | 2 | 3 | 4 | 5 | 6
  locked: boolean
}
const AccordionContext = createContext<AccordionContextValue | null>(null)
const ItemContext = createContext<{ value: string; disabled?: boolean | undefined } | null>(null)

function useAccordionContext(part: string): AccordionContextValue {
  const ctx = use(AccordionContext)
  if (!ctx) throw new Error(`Accordion.${part} must be used inside Accordion.Root`)
  return ctx
}

function useItemContext(part: string) {
  const ctx = useAccordionContext(part)
  const item = use(ItemContext)
  if (!item) throw new Error(`Accordion.${part} must be used inside Accordion.Item`)
  return { ...ctx, item }
}

export interface AccordionRootProps extends Omit<ComponentProps<"div">, "defaultValue" | "dir"> {
  /** Lets more than one item be open. */
  multiple?: boolean | undefined
  /** Lets the open item close when only one may be open. */
  collapsible?: boolean | undefined
  /** Controlled values of the open items. `undefined` means uncontrolled. */
  value?: string[] | undefined
  /** Starting open items when uncontrolled. */
  defaultValue?: string[] | undefined
  /** Called with the values of the open items. */
  onValueChange?: ((value: string[]) => void) | undefined
  /** Disables every item. */
  disabled?: boolean | undefined
  /** Heading level of each item's trigger, to fit the page outline. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined
}

/** Stacked sections that open and close under their headings. */
function Root({
  multiple = false,
  collapsible = false,
  value,
  defaultValue,
  onValueChange,
  disabled,
  headingLevel = 3,
  className,
  ...rest
}: AccordionRootProps) {
  const { dir } = useLocale()
  const service = useMachine(accordion.machine, {
    id: useId(),
    dir,
    multiple,
    collapsible,
    value,
    defaultValue,
    onValueChange: onValueChange ? (details) => onValueChange(details.value) : undefined,
    disabled,
  })
  const api = accordion.connect(service, normalizeProps)
  return (
    <>
      <Styles name="accordion" css={accordionCss} />
      <AccordionContext value={{ api, headingLevel, locked: !multiple && !collapsible }}>
        <div {...mergeProps(api.getRootProps(), { className: cx("parley-accordion", className) }, rest)} />
      </AccordionContext>
    </>
  )
}

export interface AccordionItemProps extends ComponentProps<"div"> {
  /** Identifies the item in the accordion's value. */
  value: string
  /** Disables this item. */
  disabled?: boolean | undefined
}

/** One section: a `Trigger` and its `Content`. */
function Item({ value, disabled, className, ...rest }: AccordionItemProps) {
  const { api } = useAccordionContext("Item")
  return (
    <ItemContext value={{ value, disabled }}>
      <div {...mergeProps(api.getItemProps({ value, disabled }), { className }, rest)} />
    </ItemContext>
  )
}

/** The heading button that opens and closes its item. Props go on the button; it sits in an `h1`–`h6` set by `headingLevel`. */
function Trigger({ className, ...rest }: ComponentProps<"button">) {
  const { api, headingLevel, locked, item } = useItemContext("Trigger")
  const Heading = `h${headingLevel}` as const
  const lockedOpen = locked && api.getItemState(item).expanded
  return (
    <Heading data-scope="accordion" data-part="item-heading">
      <button
        {...mergeProps(
          api.getItemTriggerProps(item),
          { className, "aria-disabled": lockedOpen || undefined },
          rest,
        )}
      />
    </Heading>
  )
}

/** The section body. Hidden while closed; opening animates its height. */
function Content({ className, children, ...rest }: ComponentProps<"div">) {
  const { api, item } = useItemContext("Content")
  return (
    <div {...mergeProps(api.getItemContentProps(item), { className }, rest)}>
      <div data-scope="accordion" data-part="item-body">
        {children}
      </div>
    </div>
  )
}

/** Accordion: `Accordion.Root`, `Accordion.Item`, `Accordion.Trigger`, `Accordion.Content`. */
export const Accordion = { Root, Item, Trigger, Content }
