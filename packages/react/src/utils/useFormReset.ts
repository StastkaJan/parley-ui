import { useEffect, useLayoutEffect, useReducer, useRef, useState, type RefObject } from "react"

/**
 * Handles a native reset of the form that owns `ref`'s element. Calls `onReset` with the value from the first render
 * (what the browser restores the DOM to), in both modes: uncontrolled state follows it, a controlled parent decides.
 * Then re-renders, so React re-applies the controlled DOM state if the value did not go back.
 */
export function useFormReset<T>(
  ref: RefObject<{ form: HTMLFormElement | null } | null>,
  initialValue: T,
  onReset?: ((value: T) => void) | undefined,
): void {
  const [initial] = useState(initialValue)
  const latest = useRef(onReset)
  useLayoutEffect(() => {
    latest.current = onReset
  })
  const [, rerender] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const form = ref.current?.form
    if (!form) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const handleReset = (event: Event) => {
      timer = setTimeout(() => {
        if (event.defaultPrevented) return
        latest.current?.(initial)
        rerender()
      })
    }
    form.addEventListener("reset", handleReset)
    return () => {
      form.removeEventListener("reset", handleReset)
      clearTimeout(timer)
    }
  }, [ref, initial])
}
