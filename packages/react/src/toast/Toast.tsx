import type { MessageOverrides } from "@parley-ui/core/messages"
import { cx } from "@parley-ui/core/utils"
import * as toast from "@zag-js/toast"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, type ComponentProps, type ReactNode } from "react"
import { Button } from "../button"
import { useLocale, useMessages, useTheme, Styles } from "../provider"
import buttonCss from "../styles/generated/button"
import toastCss from "../styles/generated/toast"

/** Kind of toast; sets `data-type`. `loading` stays until updated. */
export type ToastType = "info" | "success" | "warning" | "error" | "loading"

/** A button inside a toast. Clicking it runs `onClick` and dismisses the toast. */
export interface ToastAction {
  label: string
  onClick: () => void
}

/** Options for one toast. */
export interface ToastOptions {
  /** Pass your own id to update or dismiss the toast later. */
  id?: string | undefined
  title?: ReactNode | undefined
  description?: ReactNode | undefined
  /** Default `"info"`. */
  type?: ToastType | undefined
  /** Time on screen in ms. `Infinity` keeps it until dismissed. */
  duration?: number | undefined
  action?: ToastAction | undefined
}

declare const toasterBrand: unique symbol

/** The store `createToaster` returns. Each call returns the toast's id. Only `createToaster` makes one. */
export interface ToasterStore {
  readonly [toasterBrand]: true
  create(options: ToastOptions): string
  success(options: Omit<ToastOptions, "type">): string
  error(options: Omit<ToastOptions, "type">): string
  warning(options: Omit<ToastOptions, "type">): string
  info(options: Omit<ToastOptions, "type">): string
  loading(options: Omit<ToastOptions, "type">): string
  update(id: string, options: Omit<ToastOptions, "id">): void
  /** Dismisses one toast, or all of them without an id. */
  dismiss(id?: string): void
}

export type ToastPlacement = "top-start" | "top" | "top-end" | "bottom-start" | "bottom" | "bottom-end"

export interface CreateToasterOptions {
  /** Corner or edge of the viewport. Default `"bottom-end"`. */
  placement?: ToastPlacement | undefined
  /** Default time on screen in ms. */
  duration?: number | undefined
}

/** Creates a toast store. Make one per app, outside render, and pass it to `<Toaster>`. */
export function createToaster({
  placement = "bottom-end",
  duration,
}: CreateToasterOptions = {}): ToasterStore {
  return toast.createStore<ReactNode>({
    placement,
    overlap: true,
    ...(duration === undefined ? {} : { duration }),
  }) as unknown as ToasterStore
}

export interface ToasterProps extends Omit<ComponentProps<"div">, "children" | "id"> {
  /** The store from `createToaster`. */
  toaster: ToasterStore
  /** Overrides the `toast` messages. */
  messages?: MessageOverrides<"toast"> | undefined
}

/** Renders the toasts of a store in a live region. Put one near the root of the app. `className`, rest props and `ref` go on the region. */
export function Toaster({ toaster, messages, className, ref, ...rest }: ToasterProps) {
  const { dir } = useLocale()
  const m = useMessages("toast", messages)
  const theme = useTheme()
  const store = toaster as unknown as toast.Store<ReactNode>
  const service = useMachine(toast.group.machine, { id: useId(), store, dir })
  const api = toast.group.connect(service, normalizeProps)
  const group = api.getGroupProps()
  const hotkey = store.attrs.hotkey
    .map((key) => key.replace(/Key|Digit/g, ""))
    .map((key) => key[0]!.toUpperCase() + key.slice(1))
    .join("+")
  return (
    <>
      <Styles name="button" css={buttonCss} />
      <Styles name="toast" css={toastCss} />
      <Portal>
        <div
          {...mergeProps(
            group,
            {
              "aria-label": `${m.region} (${hotkey})`,
              className: cx("parley-toaster", className),
            },
            rest,
          )}
          id={group.id}
          data-parley-theme={theme}
          ref={ref}
        >
          {api.getToasts().map((actor, index) => (
            <ToastItem
              key={actor.id}
              actor={actor}
              index={index}
              parent={service}
              close={m.close}
              dir={dir}
            />
          ))}
        </div>
      </Portal>
    </>
  )
}

interface ToastItemProps {
  actor: toast.Options<ReactNode>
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
