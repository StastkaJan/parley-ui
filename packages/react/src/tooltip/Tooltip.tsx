import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"
import { createContext, use, useEffect, useId, type ComponentProps, type ReactNode } from "react"
import { Button, type ButtonProps } from "../button"
import type { Placement } from "../popover"
import { useLocale, Styles } from "../provider"
import { FloatingArrow, FloatingContent } from "../utils/Floating"
import buttonCss from "../styles/generated/button"
import tooltipCss from "../styles/generated/tooltip"

type TooltipApi = ReturnType<typeof tooltip.connect>
const TooltipContext = createContext<TooltipApi | null>(null)

function useTooltipContext(part: string): TooltipApi {
  const ctx = use(TooltipContext)
  if (!ctx) throw new Error(`Tooltip.${part} must be used inside Tooltip.Root`)
  return ctx
}

export interface TooltipRootProps {
  /** Controlled open state. */
  open?: boolean | undefined
  /** Starting open state when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called when the tooltip asks to open or close. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Wait before showing on hover, in ms. Keyboard focus shows it at once. Default `500`. */
  openDelay?: number | undefined
  /** Wait before hiding after the pointer leaves, in ms. Default `100`. */
  closeDelay?: number | undefined
  /** Placement next to the trigger. Default `"top"`. */
  placement?: Placement | undefined
  /** Never show the tooltip. Default `false`. */
  disabled?: boolean | undefined
  children?: ReactNode | undefined
}

/** State holder for a tooltip. Renders no element. */
function Root({
  open,
  defaultOpen,
  onOpenChange,
  openDelay = 500,
  closeDelay = 100,
  placement = "top",
  disabled = false,
  children,
}: TooltipRootProps) {
  const { dir } = useLocale()
  const service = useMachine(tooltip.machine, {
    id: useId(),
    open,
    defaultOpen,
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
    openDelay,
    closeDelay,
    disabled,
    interactive: true,
    positioning: { placement },
    dir,
  })
  const api = tooltip.connect(service, normalizeProps)
  const { open: isOpen, setOpen } = api
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.stopPropagation()
      setOpen(false)
    }
    window.addEventListener("keydown", onKeyDown, true)
    return () => window.removeEventListener("keydown", onKeyDown, true)
  }, [isOpen, setOpen])
  return (
    <>
      <Styles name="button" css={buttonCss} />
      <Styles name="tooltip" css={tooltipCss} />
      <TooltipContext value={api}>{children}</TooltipContext>
    </>
  )
}

/** The control the tooltip describes. Takes Button props; an icon-only trigger still needs `aria-label`. */
function Trigger(props: ButtonProps) {
  const api = useTooltipContext("Trigger")
  return <Button {...(mergeProps(api.getTriggerProps(), props) as ButtonProps)} />
}

/** The text bubble, rendered in a portal, positioned and animated. Text only, no interactive content. */
function Content(props: ComponentProps<"div">) {
  return <FloatingContent {...props} api={useTooltipContext("Content")} name="tooltip" />
}

/** A small arrow pointing at the trigger. Place it first inside `Tooltip.Content`. */
function Arrow(props: ComponentProps<"div">) {
  return <FloatingArrow {...props} api={useTooltipContext("Arrow")} name="tooltip" />
}

/** A short text label for a control, shown on hover and keyboard focus: `Root`, `Trigger`, `Content`, `Arrow`. */
export const Tooltip = { Root, Trigger, Content, Arrow }
