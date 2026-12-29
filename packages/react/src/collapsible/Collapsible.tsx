import { cx } from "@parley-ui/core/utils"
import { createContext, use, type ComponentProps, type ToggleEvent } from "react"
import { useControllableState } from "../utils"
import { Styles } from "../provider"
import collapsibleCss from "../styles/generated/collapsible"

const CollapsibleContext = createContext<"open" | "closed" | null>(null)

function useCollapsibleState(part: string) {
  const state = use(CollapsibleContext)
  if (!state) throw new Error(`Collapsible.${part} must be used inside Collapsible.Root`)
  return state
}

export interface CollapsibleRootProps extends Omit<ComponentProps<"details">, "open"> {
  /** Controlled open state. `undefined` means uncontrolled. */
  open?: boolean | undefined
  /** Starting state when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called with the new state after the summary is pressed or find-in-page opens it. */
  onOpenChange?: ((open: boolean) => void) | undefined
}

/** One section that shows or hides its content: a native `<details>`. */
function Root({
  open,
  defaultOpen = false,
  onOpenChange,
  onToggle,
  className,
  ...rest
}: CollapsibleRootProps) {
  const [current, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const handleToggle = (event: ToggleEvent<HTMLDetailsElement>) => {
    onToggle?.(event)
    const details = event.currentTarget
    if (details.open === current) return
    setOpen(details.open)
    if (open !== undefined) details.open = current
  }
  const state = current ? "open" : "closed"
  return (
    <>
      <Styles name="collapsible" css={collapsibleCss} />
      <CollapsibleContext value={state}>
        <details
          data-scope="collapsible"
          data-part="root"
          data-state={state}
          className={cx("parley-collapsible", className)}
          open={current}
          onToggle={handleToggle}
          {...rest}
        />
      </CollapsibleContext>
    </>
  )
}

/** The always-visible label that opens and closes the content: a native `<summary>`. */
function Trigger({ className, ...rest }: ComponentProps<"summary">) {
  const state = useCollapsibleState("Trigger")
  return (
    <summary
      data-scope="collapsible"
      data-part="trigger"
      data-state={state}
      className={className}
      {...rest}
    />
  )
}

/** The content shown while open. */
function Content({ className, ...rest }: ComponentProps<"div">) {
  const state = useCollapsibleState("Content")
  return (
    <div data-scope="collapsible" data-part="content" data-state={state} className={className} {...rest} />
  )
}

/** Collapsible on native `<details>`: `Collapsible.Root`, `Collapsible.Trigger`, `Collapsible.Content`. */
export const Collapsible = { Root, Trigger, Content }
