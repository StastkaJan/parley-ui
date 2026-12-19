import { composeRefs } from "@parley-ui/core/utils"
import { createContext, use, useRef, type RefObject } from "react"
import { Button, type ButtonProps } from "../button"
import { Dialog, type DialogContentProps, type DialogRootProps } from "../dialog"

export type AlertDialogRootProps = Omit<
  DialogRootProps,
  "role" | "modal" | "closeOnInteractOutside" | "initialFocus"
>

const CancelContext = createContext<RefObject<HTMLButtonElement | null> | null>(null)

/** A confirmation that needs an answer. Always modal; focus starts on `AlertDialog.Cancel`; an outside click does not close it. */
function Root({ children, ...props }: AlertDialogRootProps) {
  const cancel = useRef<HTMLButtonElement | null>(null)
  return (
    <Dialog.Root {...props} role="alertdialog" modal initialFocus={() => cancel.current}>
      <CancelContext value={cancel}>{children}</CancelContext>
    </Dialog.Root>
  )
}

/** The least destructive choice. Closes the dialog and gets focus when it opens. */
function Cancel({ variant = "outline", tone = "neutral", ref, ...rest }: ButtonProps) {
  const cancel = use(CancelContext)
  return (
    <Dialog.CloseTrigger
      data-scope="alert-dialog"
      data-part="cancel"
      variant={variant}
      tone={tone}
      {...rest}
      ref={composeRefs(cancel, ref)}
    />
  )
}

/** The confirming action. Does not close the dialog by itself: close it from `onClick` (controlled) when the work is done. */
function Action({ tone = "danger", ...rest }: ButtonProps) {
  return <Button data-scope="alert-dialog" data-part="action" tone={tone} {...rest} />
}

/** The panel. Defaults to the small size. */
function Content({ size = "sm", ...rest }: DialogContentProps) {
  return <Dialog.Content size={size} {...rest} />
}

/** A confirmation dialog: `Root`, `Trigger`, `Content`, `Title`, `Description`, `Footer`, `Cancel`, `Action`. */
export const AlertDialog = {
  Root,
  Trigger: Dialog.Trigger,
  Content,
  Title: Dialog.Title,
  Description: Dialog.Description,
  Footer: Dialog.Footer,
  Cancel,
  Action,
}
