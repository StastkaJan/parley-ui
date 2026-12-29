import { cx } from "@parley-ui/core/utils"
import {
  createContext,
  use,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type ComponentProps,
} from "react"
import { Styles } from "../provider"
import fieldsetCss from "../styles/generated/fieldset"

interface FieldsetContextValue {
  descriptionId: string
  errorId: string
  invalid: boolean
  register: (part: "description" | "error", present: boolean) => void
}

const FieldsetContext = createContext<FieldsetContextValue | null>(null)

function useFieldsetContext(part: string): FieldsetContextValue {
  const ctx = use(FieldsetContext)
  if (!ctx) throw new Error(`Fieldset.${part} must be used inside Fieldset.Root`)
  return ctx
}

export interface FieldsetRootProps extends ComponentProps<"fieldset"> {
  /** Shows `Fieldset.Error` and adds it to the group's description. */
  invalid?: boolean | undefined
  /** Disables every control inside (native `<fieldset disabled>`). */
  disabled?: boolean | undefined
}

/** Groups related controls under a legend, with a description and an error for the whole group. */
function Root({ invalid = false, disabled = false, className, ...rest }: FieldsetRootProps) {
  const base = useId()
  const [parts, setParts] = useState({ description: false, error: false })
  const register = useCallback(
    (part: "description" | "error", present: boolean) =>
      setParts((prev) => (prev[part] === present ? prev : { ...prev, [part]: present })),
    [],
  )
  const value = useMemo<FieldsetContextValue>(
    () => ({ descriptionId: `${base}-description`, errorId: `${base}-error`, invalid, register }),
    [base, invalid, register],
  )
  const describedBy = [parts.description && value.descriptionId, parts.error && value.errorId]
    .filter(Boolean)
    .join(" ")
  return (
    <>
      <Styles name="fieldset" css={fieldsetCss} />
      <FieldsetContext value={value}>
        <fieldset
          data-scope="fieldset"
          data-part="root"
          data-invalid={invalid || undefined}
          data-disabled={disabled || undefined}
          disabled={disabled}
          aria-describedby={describedBy || undefined}
          className={cx("parley-fieldset", className)}
          {...rest}
        />
      </FieldsetContext>
    </>
  )
}

/** The group's name: a native `<legend>`. Put it first. */
function Legend({ className, ...rest }: ComponentProps<"legend">) {
  useFieldsetContext("Legend")
  return (
    <legend
      data-scope="fieldset"
      data-part="legend"
      className={cx("parley-fieldset-legend", className)}
      {...rest}
    />
  )
}

function usePart(part: "description" | "error", present: boolean) {
  const ctx = useFieldsetContext(part === "description" ? "Description" : "Error")
  const { register } = ctx
  useLayoutEffect(() => {
    register(part, present)
    return () => register(part, false)
  }, [register, part, present])
  return ctx
}

/** Hint text for the whole group, linked to the fieldset with `aria-describedby`. */
function Description({ className, ...rest }: ComponentProps<"p">) {
  const ctx = usePart("description", true)
  return (
    <p
      data-scope="fieldset"
      data-part="description"
      id={ctx.descriptionId}
      className={cx("parley-fieldset-description", className)}
      {...rest}
    />
  )
}

/** Error text for the group. Rendered only while `Fieldset.Root` is `invalid`; linked with `aria-describedby`. Not a live region. */
function ErrorText({ className, ...rest }: ComponentProps<"p">) {
  const ctx = usePart("error", use(FieldsetContext)?.invalid ?? false)
  if (!ctx.invalid) return null
  return (
    <p
      data-scope="fieldset"
      data-part="error"
      id={ctx.errorId}
      className={cx("parley-fieldset-error", className)}
      {...rest}
    />
  )
}

/** A group of related controls: `Fieldset.Root`, `Fieldset.Legend`, `Fieldset.Description`, `Fieldset.Error`. */
export const Fieldset = { Root, Legend, Description, Error: ErrorText }
