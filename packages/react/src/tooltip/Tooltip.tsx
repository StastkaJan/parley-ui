import { composeRefs, cx } from "@parley-ui/core/utils"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"
import { createContext, use, useEffect, useId, type ComponentProps, type ReactNode } from "react"
import { Button, type ButtonProps } from "../button"
import type { Placement } from "../popover"
import { useLocale, useTheme, Styles } from "../provider"
import { usePresence } from "../utils/usePresence"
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
function Content({ className, ref, ...rest }: ComponentProps<"div">) {
  const api = useTooltipContext("Content")
  const theme = useTheme()
  const presence = usePresence({ present: api.open })
  if (!presence.mounted) return null
  return (
    <Portal>
      <div {...api.getPositionerProps()} className="parley-tooltip-positioner" data-parley-theme={theme}>
        <div
          {...mergeProps(
            api.getContentProps(),
            presence.props,
            { className: cx("parley-tooltip", className) },
            rest,
          )}
          ref={composeRefs(presence.props.ref, ref)}
        />
      </div>
    </Portal>
  )
}

/** A small arrow pointing at the trigger. Place it first inside `Tooltip.Content`. */
function Arrow({ className, ...rest }: ComponentProps<"div">) {
  const api = useTooltipContext("Arrow")
  return (
    <div {...mergeProps(api.getArrowProps(), { className: cx("parley-tooltip-arrow", className) }, rest)}>
      <div {...api.getArrowTipProps()} />
    </div>
  )
}

/** A short text label for a control, shown on hover and keyboard focus: `Root`, `Trigger`, `Content`, `Arrow`. */
export const Tooltip = { Root, Trigger, Content, Arrow }
