import { composeRefs, cx } from "@parley-ui/core/utils"
import type * as combobox from "@zag-js/combobox"
import { mergeProps, Portal } from "@zag-js/react"
import type * as select from "@zag-js/select"
import { Fragment, type ComponentProps, type ReactNode } from "react"
import { useTheme } from "../provider"
import { usePresence } from "./usePresence"

type ListApi = select.Api | combobox.Api

interface ListContentProps<T> extends Omit<ComponentProps<"div">, "children"> {
  api: ListApi
  scope: string
  renderItem: (item: T) => ReactNode
  empty?: ReactNode
}

export function ListContent<T>({
  api,
  scope,
  renderItem,
  empty,
  className,
  ref,
  ...rest
}: ListContentProps<T>) {
  const presence = usePresence({ present: api.open })
  const theme = useTheme()
  if (!presence.mounted) return null
  const renderOne = (item: T) => (
    <Fragment key={api.collection.getItemValue(item)}>{renderItem(item)}</Fragment>
  )
  return (
    <Portal>
      <div {...api.getPositionerProps()} className={`parley-${scope}-positioner`} data-parley-theme={theme}>
        <div
          {...mergeProps(
            api.getContentProps(),
            presence.props,
            { className: cx(`parley-${scope}-content`, className) },
            rest,
          )}
          ref={composeRefs(presence.props.ref, ref)}
        >
          {api.collection.group().map(([group, items], index) =>
            group ? (
              <div key={group} {...api.getItemGroupProps({ id: String(index) })}>
                <div {...api.getItemGroupLabelProps({ htmlFor: String(index) })}>{group}</div>
                {items.map(renderOne)}
              </div>
            ) : (
              items.map(renderOne)
            ),
          )}
        </div>
        {empty}
      </div>
    </Portal>
  )
}

interface ListItemProps<T> extends ComponentProps<"div"> {
  api: ListApi
  scope: string
  item: T
}

export function ListItem<T>({ api, scope, item, className, children, ...rest }: ListItemProps<T>) {
  return (
    <div
      {...mergeProps(api.getItemProps({ item }), { className: cx(`parley-${scope}-item`, className) }, rest)}
    >
      <span {...api.getItemTextProps({ item })}>{children ?? api.collection.stringifyItem(item)}</span>
      <span {...api.getItemIndicatorProps({ item })}>
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 8.5l3.5 3.5L13 5" />
        </svg>
      </span>
    </div>
  )
}
