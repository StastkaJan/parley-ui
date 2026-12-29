import { composeRefs, cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import * as drawer from "@zag-js/drawer"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import { createContext, use, useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react"
import { Button, type ButtonProps } from "../button"
import { useLocale, useMessages, useTheme, Styles } from "../provider"
import { usePresence } from "../utils/usePresence"
import buttonCss from "../styles/generated/button"
import drawerCss from "../styles/generated/drawer"

type DrawerApi = ReturnType<typeof drawer.connect>
const DrawerContext = createContext<{ api: DrawerApi; side: DrawerSide } | null>(null)

function useDrawerContext(part: string) {
  const ctx = use(DrawerContext)
  if (!ctx) throw new Error(`Drawer.${part} must be used inside Drawer.Root`)
  return ctx
}

/** The edge the drawer slides in from. `start` and `end` follow the text direction. */
export type DrawerSide = "bottom" | "top" | "start" | "end"

const SWIPE: Record<DrawerSide, "down" | "up" | "start" | "end"> = {
  bottom: "down",
  top: "up",
  start: "start",
  end: "end",
}

export interface DrawerRootProps {
  /** Controlled open state. */
  open?: boolean | undefined
  /** Starting open state when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called when the drawer asks to open or close. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Edge it slides in from; it can be swiped back towards it. Default `"end"`. */
  side?: DrawerSide | undefined
  /** Modal: traps focus, makes the outside inert, locks scroll. Default `true`. */
  modal?: boolean | undefined
  /** Close on Escape. Default `true`. */
  closeOnEscape?: boolean | undefined
  /** Close on a click outside. Default `true`. */
  closeOnInteractOutside?: boolean | undefined
  children?: ReactNode | undefined
}

/** State holder for a drawer. Renders no element. */
function Root({
  open,
  defaultOpen,
  onOpenChange,
  side = "end",
  modal = true,
  closeOnEscape = true,
  closeOnInteractOutside = true,
  children,
}: DrawerRootProps) {
  const { dir } = useLocale()
  const reported = useRef<boolean | undefined>(undefined)
  const shown = useRef(false)
  const service = useMachine(drawer.machine, {
    id: useId(),
    open,
    defaultOpen,
    onOpenChange: onOpenChange
      ? ({ open: next }) => {
          if (next === reported.current && next === shown.current) return
          reported.current = next
          onOpenChange(next)
        }
      : undefined,
    swipeDirection: SWIPE[side],
    modal,
    closeOnEscape,
    closeOnInteractOutside,
    dir,
  })
  const api = drawer.connect(service, normalizeProps)
  useEffect(() => {
    shown.current = api.open
  })
  return (
    <>
      <Styles name="button" css={buttonCss} />
      <Styles name="drawer" css={drawerCss} />
      <DrawerContext value={{ api, side }}>{children}</DrawerContext>
    </>
  )
}

/** Opens the drawer. Takes Button props. */
function Trigger(props: ButtonProps) {
  const { api } = useDrawerContext("Trigger")
  return <Button {...(mergeProps(api.getTriggerProps(), props) as ButtonProps)} />
}

/** The sliding panel with its backdrop, in a portal. Swipe it towards its edge to close. */
function Content({ className, ref, children, ...rest }: ComponentProps<"div">) {
  const { api, side } = useDrawerContext("Content")
  const theme = useTheme()
  const backdrop = usePresence({ present: api.open })
  const content = usePresence({ present: api.open })
  if (!content.mounted && !backdrop.mounted) return null
  const vertical = side === "bottom" || side === "top"
  return (
    <Portal>
      {backdrop.mounted && (
        <div
          {...api.getBackdropProps()}
          {...backdrop.props}
          className="parley-drawer-backdrop"
          data-parley-theme={theme}
        />
      )}
      <div
        {...api.getPositionerProps()}
        className="parley-drawer-positioner"
        data-side={side}
        data-parley-theme={theme}
      >
        {content.mounted && (
          <div
            data-side={side}
            {...mergeProps(
              api.getContentProps(),
              { hidden: content.props.hidden, className: cx("parley-drawer", className) },
              rest,
            )}
            ref={composeRefs(content.props.ref, ref)}
          >
            {vertical && (
              <div {...api.getGrabberProps()} className="parley-drawer-grabber">
                <div {...api.getGrabberIndicatorProps()} />
              </div>
            )}
            {children}
          </div>
        )}
      </div>
    </Portal>
  )
}

/** The drawer's heading and accessible name. */
function Title({ className, children, ...rest }: ComponentProps<"h2">) {
  const { api } = useDrawerContext("Title")
  return (
    <h2 {...mergeProps(api.getTitleProps(), { className: cx("parley-drawer-title", className) }, rest)}>
      {children}
    </h2>
  )
}

/** Describes the drawer; becomes its accessible description. */
function Description({ className, ...rest }: ComponentProps<"p">) {
  const { api } = useDrawerContext("Description")
  return (
    <p
      {...mergeProps(
        api.getDescriptionProps(),
        { className: cx("parley-drawer-description", className) },
        rest,
      )}
    />
  )
}

/** Scrolling content area. */
function Body({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div data-scope="drawer" data-part="body" className={cx("parley-drawer-body", className)} {...rest} />
  )
}

/** Row of actions at the end. */
function Footer({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div data-scope="drawer" data-part="footer" className={cx("parley-drawer-footer", className)} {...rest} />
  )
}

/** A button that closes the drawer. Takes Button props. */
function CloseTrigger(props: ButtonProps) {
  const { api } = useDrawerContext("CloseTrigger")
  return <Button {...(mergeProps(api.getCloseTriggerProps(), props) as ButtonProps)} />
}

export interface DrawerCloseButtonProps extends Omit<ComponentProps<"button">, "children"> {
  /** Overrides the `drawer` messages. */
  messages?: MessageOverrides<"drawer"> | undefined
}

/** The corner "×" button, named from `drawer.close`. */
function CloseButton({ messages, className, ...rest }: DrawerCloseButtonProps) {
  const { api } = useDrawerContext("CloseButton")
  const m = useMessages("drawer", messages)
  const id = useId()
  return (
    <Button
      {...(mergeProps(
        api.getCloseTriggerProps(),
        { id, "data-part": "close-button", className: cx("parley-drawer-close", className) },
        rest,
      ) as object)}
      iconOnly
      aria-label={m.close}
      variant="ghost"
      tone="neutral"
      size="sm"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
        <path d="M4 4l8 8M12 4l-8 8" />
      </svg>
    </Button>
  )
}

/** A panel that slides in from an edge: `Root`, `Trigger`, `Content`, `Title`, `Description`, `Body`, `Footer`, `CloseTrigger`, `CloseButton`. */
export const Drawer = { Root, Trigger, Content, Title, Description, Body, Footer, CloseTrigger, CloseButton }
