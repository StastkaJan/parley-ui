import type { Messages } from "@parley-ui/core/messages"
import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { computed, defineComponent, h, Teleport, useId, type PropType } from "vue"
import { useMessages } from "./messages"

export const Dialog = defineComponent({
  props: {
    trigger: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    messages: { type: Object as PropType<Partial<Messages["dialog"]>>, default: undefined },
  },
  setup(props, { slots }) {
    const service = useMachine(dialog.machine, { id: useId() })
    const api = computed(() => dialog.connect(service, normalizeProps))
    const m = useMessages("dialog", props.messages)
    const button = {
      class: "parley-button",
      "data-variant": "solid",
      "data-tone": "primary",
      "data-size": "md",
    }
    return () => [
      h("button", { ...api.value.getTriggerProps(), ...button }, props.trigger),
      api.value.open &&
        h(Teleport, { to: "body" }, [
          h("div", { ...api.value.getBackdropProps(), class: "parley-dialog-backdrop" }),
          h("div", { ...api.value.getPositionerProps(), class: "parley-dialog-positioner" }, [
            h("div", { ...api.value.getContentProps(), class: "parley-dialog", "data-size": "md" }, [
              h("h2", { ...api.value.getTitleProps(), class: "parley-dialog-title" }, props.title),
              props.description &&
                h(
                  "p",
                  { ...api.value.getDescriptionProps(), class: "parley-dialog-description" },
                  props.description,
                ),
              h(
                "button",
                {
                  ...api.value.getCloseTriggerProps(),
                  ...button,
                  "data-variant": "ghost",
                  "data-tone": "neutral",
                  "data-size": "sm",
                  "data-icon-only": "",
                  class: "parley-button parley-dialog-close",
                  "aria-label": m.close,
                },
                "×",
              ),
              h("div", { class: "parley-dialog-body" }, slots.default?.()),
            ]),
          ]),
        ]),
    ]
  },
})
