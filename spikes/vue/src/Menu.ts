import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { computed, defineComponent, h, Teleport, useId, type PropType } from "vue"

export const Menu = defineComponent({
  props: {
    trigger: { type: String, required: true },
    items: { type: Array as PropType<Array<{ value: string; label: string }>>, required: true },
  },
  emits: { select: (value: string) => typeof value === "string" },
  setup(props, { emit }) {
    const service = useMachine(menu.machine, {
      id: useId(),
      onSelect: (details) => emit("select", details.value),
    })
    const api = computed(() => menu.connect(service, normalizeProps))
    return () => [
      h(
        "button",
        {
          ...api.value.getTriggerProps(),
          class: "parley-button",
          "data-variant": "outline",
          "data-tone": "neutral",
          "data-size": "md",
        },
        props.trigger,
      ),
      h(Teleport, { to: "body" }, [
        h("div", { ...api.value.getPositionerProps(), class: "parley-menu-positioner" }, [
          h(
            "div",
            { ...api.value.getContentProps(), class: "parley-menu" },
            props.items.map((item) =>
              h(
                "div",
                {
                  ...api.value.getItemProps({ value: item.value }),
                  key: item.value,
                  class: "parley-menu-item",
                },
                item.label,
              ),
            ),
          ),
        ]),
      ]),
    ]
  },
})
