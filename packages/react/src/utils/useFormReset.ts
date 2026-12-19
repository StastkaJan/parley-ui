import { useEffect, useLayoutEffect, useRef, type RefObject } from "react"

/**
 * Calls `onReset` when the form that owns `ref`'s element is reset. Native resets restore the DOM but not React state,
 * so uncontrolled components pass a callback that restores their default value; controlled ones pass `undefined`.
 */
export function useFormReset(
  ref: RefObject<{ form: HTMLFormElement | null } | null>,
  onReset: (() => void) | undefined,
): void {
  const latest = useRef(onReset)
  useLayoutEffect(() => {
    latest.current = onReset
  })
  useEffect(() => {
    const form = ref.current?.form
    if (!form) return
    const handleReset = () => latest.current?.()
    form.addEventListener("reset", handleReset)
    return () => form.removeEventListener("reset", handleReset)
  }, [ref])
}
