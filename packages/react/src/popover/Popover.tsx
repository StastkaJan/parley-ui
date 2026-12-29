import { composeRefs, cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import * as popover from "@zag-js/popover"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import { Button, type ButtonProps } from "../button"
import { useLocale, useMessages, useTheme, Styles } from "../provider"
import { usePresence } from "../utils/usePresence"
import buttonCss from "../styles/generated/button"
import popoverCss from "../styles/generated/popover"

type PopoverApi = ReturnType<typeof popover.connect>
const PopoverContext = createContext<PopoverApi | null>(null)
const TitleContext = createContext<{ titled: boolean; setTitled: (titled: boolean) => void }>({
  titled: false,
  setTitled: () => {},
})

function usePopoverContext(part: string): PopoverApi {
  const ctx = use(PopoverContext)
  if (!ctx) throw new Error(`Popover.${part} must be used inside Popover.Root`)
  return ctx
}

/** Where the content sits relative to the trigger; flips when there is no room. */
export type Placement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end"

export interface PopoverRootProps {
  /** Controlled open state. */
  open?: boolean | undefined
  /** Starting open state when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called when the popover asks to open or close. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Modal: traps focus and makes the outside inert. Default `false`. */
  modal?: boolean | undefined
  /** Placement next to the trigger. Default `"bottom"`. */
  placement?: Placement | undefined
  /** Gap between trigger and content, in px. Default `8`. */
  gutter?: number | undefined
  /** Move focus into the content on open. Default `true`. */
  autoFocus?: boolean | undefined
  /** Close on Escape. Default `true`. */
  closeOnEscape?: boolean | undefined
  /** Close on a click or focus outside. Default `true`. */
  closeOnInteractOutside?: boolean | undefined
  children?: ReactNode | undefined
}

/** State holder for a popover. Renders no element. */
function Root({
  open,
  defaultOpen,
  onOpenChange,
  modal = false,
  placement = "bottom",
  gutter = 8,
  autoFocus = true,
  closeOnEscape = true,
  closeOnInteractOutside = true,
  children,
}: PopoverRootProps) {
  const { dir } = useLocale()
  const service = useMachine(popover.machine, {
    id: useId(),
    open,
    defaultOpen,
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
    modal,
    autoFocus,
    closeOnEscape,
    closeOnInteractOutside,
    positioning: { placement, gutter },
    dir,
  })
  const [titled, setTitled] = useState(false)
  return (
    <>
      <Styles name="button" css={buttonCss} />
      <Styles name="popover" css={popoverCss} />
      <PopoverContext value={popover.connect(service, normalizeProps)}>
        <TitleContext value={{ titled, setTitled }}>{children}</TitleContext>
      </PopoverContext>
    </>
  )
}

/** Toggles the popover. Takes Button props. */
function Trigger(props: ButtonProps) {
  const api = usePopoverContext("Trigger")
  return <Button {...(mergeProps(api.getTriggerProps(), props) as ButtonProps)} />
}

/** Positions the content against this element instead of the trigger. */
function Anchor({ className, ...rest }: ComponentProps<"div">) {
  const api = usePopoverContext("Anchor")
  return <div {...mergeProps(api.getAnchorProps(), { className }, rest)} />
}

/** The floating panel, rendered in a portal, positioned and animated. */
function Content({ className, ref, ...rest }: ComponentProps<"div">) {
  const api = usePopoverContext("Content")
  const { titled } = use(TitleContext)
  const theme = useTheme()
  const presence = usePresence({ present: api.open })
  if (!presence.mounted) return null
  const content = api.getContentProps()
  const labelledBy = titled
    ? api.getTitleProps().id
    : rest["aria-label"]
      ? undefined
      : api.getTriggerProps().id
  return (
    <Portal>
      <div {...api.getPositionerProps()} className="parley-popover-positioner" data-parley-theme={theme}>
        <div
          {...mergeProps(
            content,
            presence.props,
            { className: cx("parley-popover", className), "aria-labelledby": labelledBy },
            rest,
          )}
          ref={composeRefs(presence.props.ref, ref)}
        />
      </div>
    </Portal>
  )
}

/** A small arrow pointing at the trigger. Place it first inside `Popover.Content`. */
function Arrow({ className, ...rest }: ComponentProps<"div">) {
  const api = usePopoverContext("Arrow")
  return (
    <div {...mergeProps(api.getArrowProps(), { className: cx("parley-popover-arrow", className) }, rest)}>
      <div {...api.getArrowTipProps()} />
    </div>
  )
}

/** The popover's heading; becomes its accessible name. */
function Title({ className, children, ...rest }: ComponentProps<"h2">) {
  const api = usePopoverContext("Title")
  const { setTitled } = use(TitleContext)
  useLayoutEffect(() => {
    setTitled(true)
    return () => setTitled(false)
  }, [setTitled])
  return (
    <h2 {...mergeProps(api.getTitleProps(), { className: cx("parley-popover-title", className) }, rest)}>
      {children}
    </h2>
  )
}

/** Describes the popover; becomes its accessible description. */
function Description({ className, ...rest }: ComponentProps<"p">) {
  const api = usePopoverContext("Description")
  return (
    <p
      {...mergeProps(
        api.getDescriptionProps(),
        { className: cx("parley-popover-description", className) },
        rest,
      )}
    />
  )
}

export interface PopoverCloseButtonProps extends Omit<ComponentProps<"button">, "children"> {
  /** Overrides the `popover` messages. */
  messages?: MessageOverrides<"popover"> | undefined
}

/** The corner "×" button, named from `popover.close`. */
function CloseButton({ messages, className, ...rest }: PopoverCloseButtonProps) {
  const api = usePopoverContext("CloseButton")
  const m = useMessages("popover", messages)
  const props = mergeProps(
    api.getCloseTriggerProps(),
    { className: cx("parley-popover-close", className) },
    rest,
  )
  return (
    <Button {...(props as object)} iconOnly aria-label={m.close} variant="ghost" tone="neutral" size="sm">
      <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
        <path d="M4 4l8 8M12 4l-8 8" />
      </svg>
    </Button>
  )
}

/** Non-modal floating content anchored to a trigger: `Root`, `Trigger`, `Anchor`, `Content`, `Arrow`, `Title`, `Description`, `CloseButton`. */
export const Popover = { Root, Trigger, Anchor, Content, Arrow, Title, Description, CloseButton }
