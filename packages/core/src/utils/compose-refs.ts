export type PossibleRef<T> =
  ((instance: T | null) => void | (() => void)) | { current: T | null } | null | undefined

export function composeRefs<T>(...refs: Array<PossibleRef<T>>): (instance: T | null) => () => void {
  return (instance) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === "function") return ref(instance)
      if (ref) ref.current = instance
      return undefined
    })
    return () => {
      refs.forEach((ref, i) => {
        const cleanup = cleanups[i]
        if (typeof cleanup === "function") cleanup()
        else if (typeof ref === "function") ref(null)
        else if (ref) ref.current = null
      })
    }
  }
}
