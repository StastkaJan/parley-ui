import * as avatar from "@zag-js/avatar"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Avatar() {
  const service = useMachine(avatar.machine, { id: useId() })
  const api = avatar.connect(service, normalizeProps)
  return <span {...api.getRootProps()} />
}
