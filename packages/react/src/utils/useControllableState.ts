import { useCallback, useEffect, useInsertionEffect, useRef, useState } from "react"

export interface UseControllableStateProps<T> {
  /** Controlled value. `undefined` means uncontrolled. */
  value?: T | undefined
  /** Starting value when uncontrolled. */
  defaultValue: T
  /** Called with every new value, in both modes. */
  onChange?: ((value: T) => void) | undefined
}

/**
 * State that is controlled when `value` is defined and uncontrolled otherwise. Exported so consumers can build components the same way.
 * In controlled mode, functional updates resolve against the `value` prop.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateProps<T>): [T, (next: T | ((prev: T) => T)) => void] {
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner
  const wasControlled = useRef(controlled)
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && wasControlled.current !== controlled) {
      console.warn(
        `parley-ui: a component switched from ${wasControlled.current ? "controlled" : "uncontrolled"} to ${controlled ? "controlled" : "uncontrolled"}. Pick one for its lifetime.`,
      )
    }
    wasControlled.current = controlled
  }, [controlled])

  const latest = useRef({ current, controlled, onChange })
  useInsertionEffect(() => {
    latest.current = { current, controlled, onChange }
  })

  const set = useCallback((next: T | ((prev: T) => T)) => {
    const state = latest.current
    const resolved = typeof next === "function" ? (next as (prev: T) => T)(state.current) : next
    if (Object.is(resolved, state.current)) return
    if (!state.controlled) {
      state.current = resolved
      setInner(resolved)
    }
    state.onChange?.(resolved)
  }, [])

  return [current, set]
}
