import { createContext, type RefObject } from "react"

export interface FormError {
  id: string
  message: string
  node: Element
}

export interface FormContextValue {
  /** Native validation messages by control id, set on a failed submit. */
  errors: Record<string, string>
  /** `Field.Error` reports its text here (`undefined` when it has none), so `ErrorSummary` can list it. */
  register: (id: string, error: Omit<FormError, "id"> | undefined) => void
  shown: FormError[]
  attempt: number
  summaryRef: RefObject<boolean>
}

export const FormContext = createContext<FormContextValue | null>(null)
