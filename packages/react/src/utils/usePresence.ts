import * as presence from "@zag-js/presence"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useCallback } from "react"

export interface UsePresenceProps {
  /** Whether the content should be shown. */
  present: boolean
  /** Keep the content mounted while hidden. */
  keepMounted?: boolean | undefined
  /** Called after the exit animation finishes. */
  onExitComplete?: (() => void) | undefined
}

/**
 * Keeps closing content mounted until its CSS exit keyframes end (Zag `presence` listens for
 * `animationend`, not `transitionend`). Spread `props` after the machine's part props: it sets the
 * ref and overrides the machine's `hidden` while the exit animation runs.
 */
export function usePresence({ present, keepMounted = false, onExitComplete }: UsePresenceProps) {
  const service = useMachine(presence.machine, { present, onExitComplete })
  const api = presence.connect(service, normalizeProps)
  const ref = useCallback(
    (node: HTMLElement | null) => {
      if (node) service.send({ type: "NODE.SET", node })
    },
    [service],
  )
  return {
    /** Render the content when true. */
    mounted: api.present || keepMounted,
    props: {
      ref,
      hidden: !api.present,
    },
  }
}
