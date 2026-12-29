import { safeUrl } from "@parley-ui/core/utils"
import * as hoverCard from "@zag-js/hover-card"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { createContext, use, useId, type ComponentProps, type ReactNode } from "react"
import type { Placement } from "../popover"
import { useLocale, Styles } from "../provider"
import { FloatingArrow, FloatingContent } from "../utils/Floating"
import hoverCardCss from "../styles/generated/hover-card"

type HoverCardApi = ReturnType<typeof hoverCard.connect>
const HoverCardContext = createContext<HoverCardApi | null>(null)

function useHoverCardContext(part: string): HoverCardApi {
  const ctx = use(HoverCardContext)
  if (!ctx) throw new Error(`HoverCard.${part} must be used inside HoverCard.Root`)
  return ctx
}

export interface HoverCardRootProps {
  /** Controlled open state. */
  open?: boolean | undefined
  /** Starting open state when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called when the card asks to open or close. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Wait before showing on hover or focus, in ms. Default `700`. */
  openDelay?: number | undefined
  /** Wait before hiding after the pointer leaves, in ms. Default `300`. */
  closeDelay?: number | undefined
  /** Placement next to the trigger. Default `"bottom"`. */
  placement?: Placement | undefined
  children?: ReactNode | undefined
}

/** State holder for a hover card. Renders no element. */
function Root({
  open,
  defaultOpen,
  onOpenChange,
  openDelay = 700,
  closeDelay = 300,
  placement = "bottom",
  children,
}: HoverCardRootProps) {
  const { dir } = useLocale()
  const service = useMachine(hoverCard.machine, {
    id: useId(),
    open,
    defaultOpen,
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
    openDelay,
    closeDelay,
    positioning: { placement },
    dir,
  })
  return (
    <>
      <Styles name="hover-card" css={hoverCardCss} />
      <HoverCardContext value={hoverCard.connect(service, normalizeProps)}>{children}</HoverCardContext>
    </>
  )
}

/** The link the card previews. Takes anchor props; `href` must be http, https, mailto or relative. */
function Trigger({ href, children, ...rest }: ComponentProps<"a">) {
  const api = useHoverCardContext("Trigger")
  return (
    <a {...mergeProps(api.getTriggerProps(), rest)} href={safeUrl(href)}>
      {children}
    </a>
  )
}

/** The preview panel, rendered in a portal, positioned and animated. */
function Content(props: ComponentProps<"div">) {
  return <FloatingContent {...props} api={useHoverCardContext("Content")} name="hover-card" />
}

/** A small arrow pointing at the trigger. Place it first inside `HoverCard.Content`. */
function Arrow(props: ComponentProps<"div">) {
  return <FloatingArrow {...props} api={useHoverCardContext("Arrow")} name="hover-card" />
}

/** A preview card for a link, shown on hover and focus: `Root`, `Trigger`, `Content`, `Arrow`. */
export const HoverCard = { Root, Trigger, Content, Arrow }
