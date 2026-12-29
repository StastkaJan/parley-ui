import { use, useLayoutEffect, useRef, type RefObject } from "react"
import { FormContext } from "./context"

/** Joins a RadioGroup or CheckboxGroup to the surrounding `Form` by `name`: returns the group's native validation message after a failed submit, and reports the rendered error to `ErrorSummary`, linked to the first enabled item, and rechecks the group after its value changes. */
export function useFormGroup(
  name: string | undefined,
  root: RefObject<HTMLFieldSetElement | null>,
  error: RefObject<HTMLElement | null>,
  value: unknown,
): string | undefined {
  const form = use(FormContext)
  const registerGroup = form?.registerGroup
  useLayoutEffect(() => {
    if (registerGroup && name) return registerGroup(name, root)
  }, [registerGroup, name, root])

  const recheckGroup = form?.recheckGroup
  useLayoutEffect(() => {
    if (recheckGroup && name) recheckGroup(name)
  }, [recheckGroup, name, value])

  const register = form?.register
  const reported = useRef<string | undefined>(undefined)
  useLayoutEffect(() => {
    if (!register) return
    const el = error.current
    const id = el
      ? root.current?.querySelector<HTMLInputElement>("[data-part='items'] input:enabled")?.id || undefined
      : undefined
    if (reported.current && reported.current !== id) register(reported.current, undefined)
    reported.current = id
    if (id && el) register(id, { message: el.textContent, node: el })
  })
  useLayoutEffect(
    () => () => {
      if (reported.current) register?.(reported.current, undefined)
    },
    [register],
  )
  return name ? form?.groupErrors[name] : undefined
}
