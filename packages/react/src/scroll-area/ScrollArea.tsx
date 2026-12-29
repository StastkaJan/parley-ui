import { cx } from "@parley-ui/core/utils"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import * as scrollArea from "@zag-js/scroll-area"
import { useId, type ComponentProps } from "react"
import { useLocale, Styles } from "../provider"
import scrollAreaCss from "../styles/generated/scroll-area"

interface ScrollAreaBaseProps extends Omit<ComponentProps<"div">, "dir" | "aria-label" | "aria-labelledby"> {
  /** Names the scrollable region for screen readers when its content overflows. */
  "aria-label"?: string | undefined
  /** Id of the element that names the scrollable region. */
  "aria-labelledby"?: string | undefined
}

/** Props of `ScrollArea`. Give it a size (for example `max-block-size`) and a name: `aria-label` or `aria-labelledby`. */
export type ScrollAreaProps = ScrollAreaBaseProps & ({ "aria-label": string } | { "aria-labelledby": string })

/** A scrollable box with slim custom scrollbars over native scrolling. While it overflows, it is a named, focusable region, so the keyboard can scroll it. */
export function ScrollArea({
  "aria-label": label,
  "aria-labelledby": labelledBy,
  className,
  children,
  ...rest
}: ScrollAreaProps) {
  const { dir } = useLocale()
  const service = useMachine(scrollArea.machine, { id: useId(), dir })
  const api = scrollArea.connect(service, normalizeProps)
  const overflow = api.hasOverflowX || api.hasOverflowY
  return (
    <>
      <Styles name="scroll-area" css={scrollAreaCss} />
      <div {...mergeProps(api.getRootProps(), { className: cx("parley-scroll-area", className) }, rest)}>
        <div
          {...mergeProps(api.getViewportProps(), {
            role: overflow ? "region" : undefined,
            tabIndex: overflow ? 0 : undefined,
            "aria-label": overflow ? label : undefined,
            "aria-labelledby": overflow ? labelledBy : undefined,
          })}
        >
          <div {...api.getContentProps()}>{children}</div>
        </div>
        {(["vertical", "horizontal"] as const).map(
          (orientation) =>
            (orientation === "vertical" ? api.hasOverflowY : api.hasOverflowX) && (
              <div key={orientation} {...api.getScrollbarProps({ orientation })}>
                <div {...api.getThumbProps({ orientation })} />
              </div>
            ),
        )}
        {api.hasOverflowX && api.hasOverflowY && <div {...api.getCornerProps()} />}
      </div>
    </>
  )
}
