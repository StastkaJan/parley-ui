import { composeRefs, cx } from "@parley-ui/core/utils"
import { resolveMessages, type MessageOverrides, type Messages } from "@parley-ui/core/messages"
import { use, useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from "react"
import { useMessages } from "../provider"
import { FormContext, type FormContextValue, type FormError } from "./context"

type FormHandler<K extends "onSubmit" | "onChange" | "onReset"> = NonNullable<ComponentProps<"form">[K]>
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

function visibleText(el: Element | null | undefined): string {
  const copy = el?.cloneNode(true) as HTMLElement | undefined
  copy?.querySelectorAll("[aria-hidden='true']").forEach((n) => n.remove())
  return copy?.textContent.trim() ?? ""
}

function labelText(control: Control): string {
  const ids = control.getAttribute("aria-labelledby")?.split(/\s+/) ?? []
  const labelledBy = ids
    .map((id) => visibleText(document.getElementById(id)))
    .join(" ")
    .trim()
  return (
    labelledBy ||
    control.getAttribute("aria-label")?.trim() ||
    visibleText(control.labels?.[0]) ||
    control.name
  )
}

const byPosition = (a: FormError, b: FormError) =>
  a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1

function validationMessage(control: Control, m: Messages["formValidation"]): string {
  if (control.validity.customError) return control.validationMessage
  const label = labelText(control)
  return control.validity.valueMissing ? m.valueMissing(label) : m.invalid(label)
}

export interface FormProps extends ComponentProps<"form"> {
  /** Overrides the `formValidation` messages used for native validation errors. */
  messages?: MessageOverrides<"formValidation"> | undefined
}

/** A native `<form>` that runs the browser's constraint validation on submit and shows the errors through `Field.Error` and `ErrorSummary` instead of browser bubbles. `onSubmit` runs only when every control is valid. */
export function Form({ messages, onSubmit, onChange, onReset, className, ...rest }: FormProps) {
  const m = useMessages("formValidation", messages)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [registered, setRegistered] = useState<FormError[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const submitter = useRef<{ form: HTMLFormElement; button: HTMLElement | null } | null>(null)

  const returnFocus = useCallback(() => {
    const target = submitter.current
    submitter.current = null
    if (!target || document.activeElement !== document.body) return
    const usable = (el: Element | null | undefined): el is HTMLButtonElement =>
      !!el?.isConnected && (el as HTMLButtonElement).type === "submit" && !el.matches(":disabled")
    const button = usable(target.button) ? target.button : [...target.form.elements].find(usable)
    button?.focus()
  }, [])

  const register = useCallback<FormContextValue["register"]>(
    (id, error) =>
      setRegistered((prev) => {
        const old = prev.find((e) => e.id === id)
        if (old?.message === error?.message && old?.node === error?.node) return prev
        const next = prev.filter((e) => e.id !== id)
        if (error) next.push({ id, ...error })
        return next.sort(byPosition)
      }),
    [],
  )

  const handleSubmit: FormHandler<"onSubmit"> = (event) => {
    submitter.current = { form: event.currentTarget, button: (event.nativeEvent as SubmitEvent).submitter }
    const found: Record<string, string> = {}
    let first: Control | undefined
    for (const el of event.currentTarget.elements) {
      const control = el as Control
      if (!control.willValidate || control.checkValidity()) continue
      first ??= control
      if (control.id) found[control.id] = validationMessage(control, m)
    }
    setErrors(found)
    setSubmitted(true)
    setAttempt((n) => n + 1)
    if (!first) return onSubmit?.(event)
    event.preventDefault()
    first.focus()
  }

  const handleChange: FormHandler<"onChange"> = (event) => {
    onChange?.(event)
    const control = event.nativeEvent.target as Control
    if (!(control.id in errors)) return
    setErrors(({ [control.id]: _, ...others }) =>
      control.validity.valid ? others : { ...others, [control.id]: validationMessage(control, m) },
    )
  }

  const handleReset: FormHandler<"onReset"> = (event) => {
    onReset?.(event)
    setErrors({})
    setSubmitted(false)
  }

  const { custom, valueMissing, invalid } = m
  const value = useMemo<FormContextValue>(() => {
    const unlisted = Object.entries(errors).flatMap(([id, message]) => {
      const node = registered.some((e) => e.id === id) ? null : document.getElementById(id)
      return node ? [{ id, message, node }] : []
    })
    const named = (error: FormError): FormError => {
      const control = document.getElementById(error.id) as Control | null
      if (!control?.validity || error.message !== errors[error.id]) return error
      const { customError, valueMissing: missing } = control.validity
      const kind = customError ? "custom" : missing ? "valueMissing" : "invalid"
      return { ...error, native: { kind, label: labelText(control) } }
    }
    const shown = submitted ? [...registered, ...unlisted].sort(byPosition).map(named) : []
    const messages = { custom, valueMissing, invalid }
    return { errors, register, shown, attempt, returnFocus, messages }
  }, [errors, register, submitted, registered, attempt, custom, valueMissing, invalid, returnFocus])

  return (
    <FormContext value={value}>
      <form
        data-scope="form"
        data-part="root"
        noValidate
        className={cx("parley-form", className)}
        onSubmit={handleSubmit}
        onChange={handleChange}
        onReset={handleReset}
        {...rest}
      />
    </FormContext>
  )
}

function focusControl(id: string) {
  const control = document.getElementById(id) as Control | null
  if (!control) return
  const label = control.labels?.[0]
  label?.scrollIntoView({ block: "center" })
  control.focus({ preventScroll: !!label })
}

export interface ErrorSummaryProps extends ComponentProps<"div"> {
  /** Overrides the `formValidation` messages. */
  messages?: MessageOverrides<"formValidation"> | undefined
  /** Level of the summary's heading, to fit the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined
}

/** After a failed submit: a titled box that lists every error (the `Field.Error` text, or the validation message of a control without one) as a link to its control, and takes focus. Renders nothing while there are no errors. Place it at the top of `Form`. */
export function ErrorSummary({ messages, headingLevel = 2, className, ref, ...rest }: ErrorSummaryProps) {
  const form = use(FormContext)
  if (!form) throw new Error("ErrorSummary must be used inside Form")
  const m = useMessages("formValidation", messages)
  const Heading = `h${headingLevel}` as const
  const node = useRef<HTMLDivElement>(null)
  const { shown, attempt, returnFocus } = form
  const own = resolveMessages("formValidation", form.messages, messages)
  const text = ({ message, native }: FormError) =>
    !native
      ? message
      : native.kind === "custom"
        ? native.label
          ? own.custom(native.label, message)
          : message
        : own[native.kind](native.label)
  const visible = shown.length > 0

  const wasVisible = useRef(false)
  useEffect(() => {
    if (visible) node.current?.focus()
    else if (wasVisible.current) returnFocus()
    wasVisible.current = visible
  }, [visible, attempt, returnFocus])
  useEffect(
    () => () => {
      if (wasVisible.current && document.activeElement === document.body) returnFocus()
    },
    [returnFocus],
  )

  if (!visible) return null
  return (
    <div
      data-scope="error-summary"
      data-part="root"
      tabIndex={-1}
      className={cx("parley-error-summary", className)}
      ref={composeRefs(node, ref)}
      {...rest}
    >
      <div role="alert">
        <Heading data-scope="error-summary" data-part="title" className="parley-error-summary-title">
          {m.summaryTitle}
        </Heading>
        <ul data-scope="error-summary" data-part="list">
          {shown.map((error) => (
            <li key={error.id}>
              <a
                data-scope="error-summary"
                data-part="link"
                href={`#${error.id}`}
                onClick={(event) => {
                  event.preventDefault()
                  focusControl(error.id)
                }}
              >
                {text(error)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
