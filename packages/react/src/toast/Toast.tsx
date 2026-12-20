import type { Messages } from "@parley-ui/core/messages"
import { cx } from "@parley-ui/core/utils"
import * as toast from "@zag-js/toast"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, type ReactNode } from "react"
import { Button } from "../button"
import { useLocale, useMessages, useTheme } from "../provider"

/** A toast store: call `create`, `success`, `error`, `warning`, `info`, `loading`, `promise`, `update` or `dismiss` on it. */
export type ToasterStore = toast.Store<ReactNode>

/** Options for one toast: `title`, `description`, `type`, `duration`, `action: { label, onClick }`, `id`, `onStatusChange`. */
export type ToastOptions = toast.Options<ReactNode>

export type ToastPlacement = toast.Placement

export interface CreateToasterOptions {
  /** Corner or edge of the viewport. Default `"bottom-end"`. */
  placement?: ToastPlacement
  /** Most toasts shown at once; the rest wait. Default `24`. */
  max?: number
  /** Default time on screen in ms. Loading toasts stay until updated. */
  duration?: number
  /** Stack toasts on top of each other until hovered or focused. Default `true`. */
  overlap?: boolean
  /** Keys that move focus to the toasts. Default Alt+T. */
  hotkey?: string[]
}

/** Creates a toast store. Make one per app, outside render, and pass it to `<Toaster>`. */
export function createToaster({
  placement = "bottom-end",
  overlap = true,
  ...rest
}: CreateToasterOptions = {}) {
  return toast.createStore<ReactNode>({ placement, overlap, ...rest })
}

export interface ToasterProps {
  /** The store from `createToaster`. */
  toaster: ToasterStore
  /** Overrides the `toast` messages. */
  messages?: Partial<Messages["toast"]>
  /** Class on the region. */
  className?: string
}

/** Renders the toasts of a store in a live region. Put one near the root of the app. */
export function Toaster({ toaster, messages, className }: ToasterProps) {
  const { dir } = useLocale()
  const m = useMessages("toast", messages)
  const theme = useTheme()
  const service = useMachine(toast.group.machine, { id: useId(), store: toaster, dir })
  const api = toast.group.connect(service, normalizeProps)
  const hotkey = toaster.attrs.hotkey
    .map((key) => key.replace(/Key|Digit/g, ""))
    .map((key) => key[0]!.toUpperCase() + key.slice(1))
    .join("+")
  return (
    <Portal>
      <div
        {...api.getGroupProps()}
        aria-label={`${m.region} (${hotkey})`}
        className={cx("parley-toaster", className)}
        data-parley-theme={theme}
      >
        {api.getToasts().map((actor, index) => (
          <ToastItem key={actor.id} actor={actor} index={index} parent={service} close={m.close} dir={dir} />
        ))}
      </div>
    </Portal>
  )
}

interface ToastItemProps {
  actor: ToastOptions
  index: number
  parent: toast.GroupService
  close: string
  dir: "ltr" | "rtl" | undefined
}

function ToastItem({ actor, index, parent, close, dir }: ToastItemProps) {
  const service = useMachine(toast.machine, {
    ...actor,
    index,
    parent,
    dir,
    translations: { closeTriggerLabel: close },
  } as Parameters<typeof useMachine<toast.Machine>>[1])
  const api = toast.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()} className="parley-toast">
      <span {...api.getGhostBeforeProps()} />
      <div data-scope="toast" data-part="content" className="parley-toast-content">
        {api.title != null && (
          <div {...api.getTitleProps()} className="parley-toast-title">
            {api.title}
          </div>
        )}
        {api.description != null && (
          <div {...api.getDescriptionProps()} className="parley-toast-description">
            {api.description}
          </div>
        )}
        {actor.action && (
          <Button
            {...(mergeProps(api.getActionTriggerProps(), { className: "parley-toast-action" }) as object)}
            size="sm"
            variant="outline"
            tone="neutral"
          >
            {actor.action.label}
          </Button>
        )}
      </div>
      <Button
        {...(mergeProps(api.getCloseTriggerProps(), { className: "parley-toast-close" }) as object)}
        iconOnly
        aria-label={close}
        variant="ghost"
        tone="neutral"
        size="sm"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </Button>
      <span {...api.getGhostAfterProps()} />
    </div>
  )
}
