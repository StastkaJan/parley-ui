import { resolveMessages, type Messages, type PartialMessages } from "@parley-ui/core/messages"
import { defineComponent, inject, provide, type InjectionKey, type PropType } from "vue"

const key: InjectionKey<PartialMessages> = Symbol("parley-messages")

/** Vue twin of `ParleyProvider`: provides message overrides to the components below it. */
export const ParleyProvider = defineComponent({
  props: { messages: { type: Object as PropType<PartialMessages>, default: () => ({}) } },
  setup(props, { slots }) {
    provide(key, props.messages)
    return () => slots.default?.()
  },
})

/** Same resolution order as React: prop, then provider, then English. */
export function useMessages<K extends keyof Messages>(
  component: K,
  override?: Partial<Messages[K]>,
): Messages[K] {
  const provided = inject(key, {})
  return resolveMessages(component, provided[component], override)
}
