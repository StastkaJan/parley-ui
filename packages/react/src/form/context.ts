import type { Messages } from "@parley-ui/core/messages"
import { createContext } from "react"

export interface FormError {
  id: string
  message: string
  node: Element
  /** Set for a custom validity message, which `ErrorSummary` shows after this label through `formValidation.custom`. */
  label?: string
}

export interface FormContextValue {
  /** Native validation messages by control id, set on a failed submit. */
  errors: Record<string, string>
  /** `Field.Error` reports its text here (`undefined` when it has none), so `ErrorSummary` can list it. */
  register: (id: string, error: Omit<FormError, "id"> | undefined) => void
  shown: FormError[]
  attempt: number
  /** After the summary hid with focus on `<body>`: focuses the last submitter, or the form's first enabled submit button. */
  returnFocus: () => void
  /** `Form`'s `formValidation.custom`; an `ErrorSummary` `messages.custom` wins over it. */
  custom: Messages["formValidation"]["custom"]
}

export const FormContext = createContext<FormContextValue | null>(null)
