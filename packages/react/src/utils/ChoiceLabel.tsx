import { useId, type CSSProperties, type ReactNode } from "react"

export function useChoiceIds(description: ReactNode, ariaLabel: string | undefined) {
  const id = useId()
  const labelId = `${id}-label`
  return {
    id,
    labelId,
    descriptionId: description ? `${id}-description` : undefined,
    labelledBy: ariaLabel === undefined ? labelId : undefined,
  }
}

interface ChoiceLabelProps {
  scope: string
  part?: string
  state: string
  size?: string | undefined
  disabled: boolean | undefined
  invalid: boolean | undefined
  className: string | undefined
  style: CSSProperties | undefined
  ids: ReturnType<typeof useChoiceIds>
  label: ReactNode
  description: ReactNode
  children: ReactNode
}

export function ChoiceLabel({
  scope,
  part = "root",
  state,
  size,
  disabled,
  invalid,
  className,
  style,
  ids,
  label,
  description,
  children,
}: ChoiceLabelProps) {
  return (
    <label
      data-scope={scope}
      data-part={part}
      data-state={state}
      data-size={size}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
      className={className}
      style={style}
    >
      {children}
      <span data-scope={scope} data-part="label" id={ids.labelId}>
        {label}
      </span>
      {description && (
        <span data-scope={scope} data-part="description" id={ids.descriptionId}>
          {description}
        </span>
      )}
    </label>
  )
}
