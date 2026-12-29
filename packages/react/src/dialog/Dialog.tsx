import { composeRefs, cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import * as dialog from "@zag-js/dialog"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import { createContext, use, useId, type ComponentProps, type ReactNode } from "react"
import { Button, type ButtonProps } from "../button"
import { useLocale, useMessages, useTheme, Styles } from "../provider"
import { usePresence } from "../utils/usePresence"
import buttonCss from "../styles/generated/button"
import dialogCss from "../styles/generated/dialog"

type DialogApi = ReturnType<typeof dialog.connect>
const DialogContext = createContext<DialogApi | null>(null)

function useDialogContext(part: string): DialogApi {
  const ctx = use(DialogContext)
  if (!ctx) throw new Error(`Dialog.${part} must be used inside Dialog.Root`)
  return ctx
}

export interface DialogRootProps {
  /** Controlled open state. */
  open?: boolean | undefined
  /** Starting open state when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called when the dialog asks to open or close. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Modal: traps focus, makes the outside inert and locks scroll. Default `true`. */
  modal?: boolean | undefined
  /** `alertdialog` for confirmations that need an answer: no closing by clicking outside. */
  role?: "dialog" | "alertdialog" | undefined
  /** Close on Escape. Default `true`. */
  closeOnEscape?: boolean | undefined
  /** Close on a click or focus outside. Default `true`, `false` for `alertdialog`. */
  closeOnInteractOutside?: boolean | undefined
  /** Element to focus on open. Default: the first focusable element inside. */
  initialFocus?: (() => HTMLElement | null) | undefined
  /** Element to focus on close. Default: the trigger. */
  finalFocus?: (() => HTMLElement | null) | undefined
  children?: ReactNode | undefined
}

/** State holder for a dialog. Renders no element. */
function Root({
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  role = "dialog",
  closeOnEscape = true,
  closeOnInteractOutside = role !== "alertdialog",
  initialFocus,
  finalFocus,
  children,
}: DialogRootProps) {
  const { dir } = useLocale()
  const service = useMachine(dialog.machine, {
    id: useId(),
    open,
    defaultOpen,
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
    modal,
    role,
    closeOnEscape,
    closeOnInteractOutside,
    ...(initialFocus ? { initialFocusEl: initialFocus } : {}),
    ...(finalFocus ? { finalFocusEl: finalFocus } : {}),
    dir,
  })
  return (
    <>
      <Styles name="button" css={buttonCss} />
      <Styles name="dialog" css={dialogCss} />
      <DialogContext value={dialog.connect(service, normalizeProps)}>{children}</DialogContext>
    </>
  )
}

/** Opens the dialog. Takes Button props. */
function Trigger(props: ButtonProps) {
  const api = useDialogContext("Trigger")
  return <Button {...(mergeProps(api.getTriggerProps(), props) as ButtonProps)} />
}

export interface DialogContentProps extends ComponentProps<"div"> {
  /** Width. */
  size?: "sm" | "md" | "lg" | "full" | undefined
}

/** The dialog panel with its backdrop, rendered in a portal and animated in and out. */
function Content({ size = "md", className, ref, ...rest }: DialogContentProps) {
  const api = useDialogContext("Content")
  const theme = useTheme()
  const backdrop = usePresence({ present: api.open })
  const content = usePresence({ present: api.open })
  if (!content.mounted && !backdrop.mounted) return null
  return (
    <Portal>
      {backdrop.mounted && (
        <div
          {...api.getBackdropProps()}
          {...backdrop.props}
          className="parley-dialog-backdrop"
          data-parley-theme={theme}
        />
      )}
      {content.mounted && (
        <div {...api.getPositionerProps()} className="parley-dialog-positioner" data-parley-theme={theme}>
          <div
            data-size={size}
            {...mergeProps(
              api.getContentProps(),
              content.props,
              { className: cx("parley-dialog", className) },
              rest,
            )}
            ref={composeRefs(content.props.ref, ref)}
          />
        </div>
      )}
    </Portal>
  )
}

/** The dialog's heading and accessible name. */
function Title({ className, children, ...rest }: ComponentProps<"h2">) {
  const api = useDialogContext("Title")
  return (
    <h2 {...mergeProps(api.getTitleProps(), { className: cx("parley-dialog-title", className) }, rest)}>
      {children}
    </h2>
  )
}

/** Text that describes the dialog; becomes its accessible description. */
function Description({ className, ...rest }: ComponentProps<"p">) {
  const api = useDialogContext("Description")
  return (
    <p
      {...mergeProps(
        api.getDescriptionProps(),
        { className: cx("parley-dialog-description", className) },
        rest,
      )}
    />
  )
}

/** Main content area, scrolls when long. */
function Body({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div data-scope="dialog" data-part="body" className={cx("parley-dialog-body", className)} {...rest} />
  )
}

/** Row of actions at the end of the dialog. */
function Footer({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div data-scope="dialog" data-part="footer" className={cx("parley-dialog-footer", className)} {...rest} />
  )
}

/** A button that closes the dialog. Takes Button props; use it for "Cancel" or "Done". */
function CloseTrigger(props: ButtonProps) {
  const api = useDialogContext("CloseTrigger")
  return <Button {...(mergeProps(api.getCloseTriggerProps(), props) as ButtonProps)} />
}

export interface DialogCloseButtonProps extends Omit<ComponentProps<"button">, "children"> {
  /** Overrides the `dialog` messages. */
  messages?: MessageOverrides<"dialog"> | undefined
}

/** The corner "×" button, named from `dialog.close`. */
function CloseButton({ messages, className, ...rest }: DialogCloseButtonProps) {
  const api = useDialogContext("CloseButton")
  const m = useMessages("dialog", messages)
  const id = useId()
  return (
    <Button
      {...(mergeProps(
        api.getCloseTriggerProps(),
        { id, "data-part": "close-button", className: cx("parley-dialog-close", className) },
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

/** A modal or non-modal dialog: `Root`, `Trigger`, `Content`, `Title`, `Description`, `Body`, `Footer`, `CloseTrigger`, `CloseButton`. */
export const Dialog = { Root, Trigger, Content, Title, Description, Body, Footer, CloseTrigger, CloseButton }
