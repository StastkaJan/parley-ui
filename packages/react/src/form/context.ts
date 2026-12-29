import type { Messages } from "@parley-ui/core/messages"
import { createContext, type RefObject } from "react"

export interface FormError {
  id: string
  message: string
  node: Element
  /** Set when `Form` wrote the message: `ErrorSummary` formats it with its own `formValidation` messages. */
  native?: { kind: "custom" | "valueMissing" | "invalid"; label: string }
}

export interface FormContextValue {
  /** Native validation messages by control id, set on a failed submit. */
  errors: Record<string, string>
  /** Native validation messages by group `name` (RadioGroup, CheckboxGroup), set on a failed submit. */
  groupErrors: Record<string, string>
  /** A group registers its `name` and fieldset, so its controls report one error for the group. Returns the cleanup. */
  registerGroup: (name: string, root: RefObject<HTMLFieldSetElement | null>) => () => void
  /** After a group's value changed and the DOM is updated: clears its error once it is valid, or updates the message. */
  recheckGroup: (name: string) => void
  /** `Field.Error` reports its text here (`undefined` when it has none), so `ErrorSummary` can list it. */
  register: (id: string, error: Omit<FormError, "id"> | undefined) => void
  shown: FormError[]
  attempt: number
  /** After the summary hid with focus on `<body>`: focuses the last submitter, or the form's first enabled submit button. */
  returnFocus: () => void
  /** `Form`'s resolved messages for its own entries; an `ErrorSummary` `messages` key wins over each. */
  messages: Pick<Messages["formValidation"], "custom" | "valueMissing" | "invalid">
}

export const FormContext = createContext<FormContextValue | null>(null)
