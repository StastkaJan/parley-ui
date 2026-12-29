import { composeRefs, cx } from "@parley-ui/core/utils"
import { mergeProps, Portal } from "@zag-js/react"
import type { ComponentProps } from "react"
import { useTheme } from "../provider"
import { usePresence } from "./usePresence"

interface FloatingApi {
  open: boolean
  getPositionerProps(): ComponentProps<"div">
  getContentProps(): ComponentProps<"div">
  getArrowProps(): ComponentProps<"div">
  getArrowTipProps(): ComponentProps<"div">
}

interface FloatingProps extends ComponentProps<"div"> {
  api: FloatingApi
  name: string
}

export function FloatingContent({ api, name, className, ref, ...rest }: FloatingProps) {
  const theme = useTheme()
  const presence = usePresence({ present: api.open })
  if (!presence.mounted) return null
  return (
    <Portal>
      <div {...api.getPositionerProps()} className={`parley-${name}-positioner`} data-parley-theme={theme}>
        <div
          {...mergeProps<ComponentProps<"div">>(
            api.getContentProps(),
            presence.props,
            { className: cx(`parley-${name}`, className) },
            rest,
          )}
          ref={composeRefs(presence.props.ref, ref)}
        />
      </div>
    </Portal>
  )
}

export function FloatingArrow({ api, name, className, ...rest }: FloatingProps) {
  return (
    <div
      {...mergeProps<ComponentProps<"div">>(
        api.getArrowProps(),
        { className: cx(`parley-${name}-arrow`, className) },
        rest,
      )}
    >
      <div {...api.getArrowTipProps()} />
    </div>
  )
}
