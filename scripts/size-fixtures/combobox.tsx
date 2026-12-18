import * as combobox from "@zag-js/combobox"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"

const collection = combobox.collection({ items: ["a", "b"] })

export function Combobox() {
  const service = useMachine(combobox.machine, { id: useId(), collection })
  const api = combobox.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <input {...api.getInputProps()} />
      <Portal>
        <div {...api.getPositionerProps()}>
          <ul {...api.getContentProps()}>
            {collection.items.map((item) => (
              <li key={item} {...api.getItemProps({ item })} />
            ))}
          </ul>
        </div>
      </Portal>
    </div>
  )
}
