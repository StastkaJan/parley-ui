import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react"
import { useField } from "../field"
import { useLocale } from "../provider"

interface NameProps {
  "aria-label"?: string | undefined
  "aria-labelledby"?: string | undefined
  title?: string | undefined
}

export function useRangeField<E extends HTMLProgressElement | HTMLMeterElement>(
  name: string,
  label: ReactNode,
  id: string | undefined,
  describedBy: string | undefined,
  rest: NameProps,
) {
  const field = useField({ id, "aria-describedby": describedBy })
  const { locale } = useLocale()
  const ownId = useId()
  const controlId = field.id ?? ownId
  const track = useRef<E>(null)
  const ariaLabel = rest["aria-label"]
  const ariaLabelledBy = rest["aria-labelledby"]
  const title = rest.title?.trim()
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" &&
      !ariaLabel &&
      !ariaLabelledBy &&
      !title &&
      !track.current?.labels?.length
    ) {
      console.warn(`parley-ui: ${name} has no accessible name. Add a label, a Field.Label or an aria-label.`)
    }
  }, [name, label, ariaLabel, ariaLabelledBy, title, controlId])
  const percent = (ratio: number) =>
    new Intl.NumberFormat(locale, { style: "percent" }).format(Math.min(Math.max(ratio, 0), 1))
  return { controlId, describedBy: field["aria-describedby"], track, percent }
}

interface RangeLayoutProps {
  scope: string
  state?: string | undefined
  tone?: string | undefined
  className: string | undefined
  style: CSSProperties | undefined
  label: ReactNode
  controlId: string
  valueText: string | undefined
  children: ReactNode
}

export function RangeLayout({
  scope,
  state,
  tone,
  className,
  style,
  label,
  controlId,
  valueText,
  children,
}: RangeLayoutProps) {
  return (
    <div
      data-scope={scope}
      data-part="root"
      data-state={state}
      data-tone={tone}
      className={className}
      style={style}
    >
      {label != null && (
        <label data-scope={scope} data-part="label" htmlFor={controlId}>
          {label}
        </label>
      )}
      {valueText !== undefined && (
        <span data-scope={scope} data-part="value-text">
          {valueText}
        </span>
      )}
      {children}
    </div>
  )
}
