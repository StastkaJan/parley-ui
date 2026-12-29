import { composeRefs, cx } from "@parley-ui/core/utils"
import type { MessageOverrides } from "@parley-ui/core/messages"
import {
  createContext,
  use,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
} from "react"
import { FormContext } from "../form/context"
import { useMessages, Styles } from "../provider"
import fieldCss from "../styles/generated/field"

interface FieldContextValue {
  controlId: string
  labelId: string
  labelledBy: string | undefined
  descriptionId: string | undefined
  errorId: string | undefined
  invalid: boolean
  formError: string | undefined
  required: boolean
  disabled: boolean
  register: (part: Part, present: boolean) => void
  setOwnControlId: (id: string | undefined) => void
}

type Part = "label" | "description" | "error"

const FieldContext = createContext<FieldContextValue | null>(null)

function useFieldContext(part: string): FieldContextValue {
  const ctx = use(FieldContext)
  if (!ctx) throw new Error(`Field.${part} must be used inside Field.Root`)
  return ctx
}

export interface UseFieldProps {
  /** The control's own `id`; it becomes the Field's control id, so the label keeps pointing at it. */
  id?: string | undefined
  /** The control's own `aria-describedby`; listed before the Field's description and error, without duplicates. */
  "aria-describedby"?: string | undefined
  /** The control's own `aria-label`; when set, the Field does not add `aria-labelledby`. */
  "aria-label"?: string | undefined
}

/** Props a form control spreads to join the surrounding `Field`: id, description, invalid, required, disabled. Pass the control's own `id` and `aria-describedby` in rather than spreading them after. Outside a Field it returns only those. */
export function useField({
  id,
  "aria-describedby": ownDescribedBy,
  "aria-label": ownLabel,
}: UseFieldProps = {}): {
  id?: string | undefined
  "aria-labelledby"?: string | undefined
  "aria-describedby"?: string | undefined
  "aria-invalid"?: true | undefined
  required?: true | undefined
  disabled?: true | undefined
} {
  const ctx = use(FieldContext)
  const setOwnControlId = ctx?.setOwnControlId
  useLayoutEffect(() => {
    if (!setOwnControlId) return
    setOwnControlId(id)
    return () => setOwnControlId(undefined)
  }, [setOwnControlId, id])
  const controlId = id ?? ctx?.controlId
  const describedBy = [
    ...new Set([...(ownDescribedBy?.split(/\s+/) ?? []), ctx?.descriptionId, ctx?.errorId].filter(Boolean)),
  ].join(" ")
  return {
    ...(controlId ? { id: controlId } : {}),
    ...(ctx?.labelledBy && ownLabel === undefined ? { "aria-labelledby": ctx.labelledBy } : {}),
    ...(describedBy ? { "aria-describedby": describedBy } : {}),
    ...(ctx?.invalid ? { "aria-invalid": true as const } : {}),
    ...(ctx?.required ? { required: true as const } : {}),
    ...(ctx?.disabled ? { disabled: true as const } : {}),
  }
}

/** The id of the surrounding `Field.Label`, for controls that name a popup or a non-labelable element with it. */
export function useFieldLabelId(): string | undefined {
  return use(FieldContext)?.labelId
}

export interface FieldRootProps extends ComponentProps<"div"> {
  /** Shows `Field.Error` and marks the control `aria-invalid`. Inside `Form`, a failed native check after submit does the same. */
  invalid?: boolean | undefined
  /** Marks the control `required` and shows the required mark after the label. */
  required?: boolean | undefined
  /** Disables the control. */
  disabled?: boolean | undefined
  /** Id for the control. Defaults to a generated one. */
  controlId?: string | undefined
}

/** Wraps one form control with its label, description and error, and wires their ids. */
function Root({
  invalid = false,
  required = false,
  disabled = false,
  controlId,
  className,
  ...rest
}: FieldRootProps) {
  const base = useId()
  const [parts, setParts] = useState({ label: true, description: false, error: false })
  const [ownControlId, setOwnControlId] = useState<string | undefined>(undefined)
  const id = ownControlId ?? controlId ?? `${base}-control`
  const formError = use(FormContext)?.errors[id]
  const isInvalid = invalid || formError !== undefined
  const labelSeen = useRef(false)
  const register = useCallback((part: Part, present: boolean) => {
    if (part === "label" && present) labelSeen.current = true
    setParts((prev) => (prev[part] === present ? prev : { ...prev, [part]: present }))
  }, [])
  useLayoutEffect(() => {
    if (!labelSeen.current) register("label", false)
  }, [register])
  const value = useMemo<FieldContextValue>(
    () => ({
      controlId: id,
      labelId: `${base}-label`,
      labelledBy: parts.label ? `${base}-label` : undefined,
      descriptionId: parts.description ? `${base}-description` : undefined,
      errorId: parts.error ? `${base}-error` : undefined,
      invalid: isInvalid,
      formError,
      required,
      disabled,
      register,
      setOwnControlId,
    }),
    [base, id, parts, isInvalid, formError, required, disabled, register],
  )
  return (
    <>
      <Styles name="field" css={fieldCss} />
      <FieldContext value={value}>
        <div
          data-scope="field"
          data-part="root"
          data-invalid={isInvalid || undefined}
          data-required={required || undefined}
          data-disabled={disabled || undefined}
          className={cx("parley-field", className)}
          {...rest}
        />
      </FieldContext>
    </>
  )
}

export interface FieldLabelProps extends ComponentProps<"label"> {
  /** Overrides the `field` messages. */
  messages?: MessageOverrides<"field"> | undefined
}

/** The control's label: a real `<label for>`. Shows the required mark (hidden from screen readers; the control says "required"). */
function Label({ className, children, messages, ...rest }: FieldLabelProps) {
  const ctx = usePart("label", true)
  const m = useMessages("field", messages)
  return (
    <label
      data-scope="field"
      data-part="label"
      data-disabled={ctx.disabled || undefined}
      id={ctx.labelId}
      htmlFor={ctx.controlId}
      className={cx("parley-field-label", className)}
      {...rest}
    >
      {children}
      {ctx.required && (
        <span data-scope="field" data-part="required-mark" aria-hidden="true">
          {m.requiredMark}
        </span>
      )}
    </label>
  )
}

function usePart(part: Part, present: boolean) {
  const ctx = useFieldContext(part === "label" ? "Label" : part === "description" ? "Description" : "Error")
  const { register } = ctx
  useLayoutEffect(() => {
    register(part, present)
    return () => register(part, false)
  }, [register, part, present])
  return ctx
}

/** Hint text, linked to the control with `aria-describedby`. */
function Description({ className, ...rest }: ComponentProps<"p">) {
  const ctx = usePart("description", true)
  return (
    <p
      data-scope="field"
      data-part="description"
      id={ctx.descriptionId}
      className={cx("parley-field-description", className)}
      {...rest}
    />
  )
}

/** Error text. Rendered only while `Field.Root` is `invalid`; linked with `aria-describedby`. Not a live region. Inside `Form`, empty children show the native validation message, and the text is listed in `ErrorSummary`. */
function ErrorText({ className, children, ref, ...rest }: ComponentProps<"p">) {
  const ctx = usePart("error", use(FieldContext)?.invalid ?? false)
  const form = use(FormContext)
  const node = useRef<HTMLParagraphElement>(null)
  const { controlId } = ctx
  useLayoutEffect(() => {
    const el = node.current
    form?.register(controlId, el ? { message: el.textContent, node: el } : undefined)
  })
  const unregister = form?.register
  useLayoutEffect(() => () => unregister?.(controlId, undefined), [unregister, controlId])
  if (!ctx.invalid) return null
  return (
    <p
      data-scope="field"
      data-part="error"
      id={ctx.errorId}
      className={cx("parley-field-error", className)}
      ref={composeRefs(node, ref)}
      {...rest}
    >
      {children ?? ctx.formError}
    </p>
  )
}

/** A labelled form control: `Field.Root`, `Field.Label`, `Field.Description`, `Field.Error`. */
export const Field = { Root, Label, Description, Error: ErrorText }
