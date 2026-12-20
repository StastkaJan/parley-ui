import { defineComponent, h, useId } from "vue"

/** The same native markup and classes as the React Checkbox; no machine. */
export const Checkbox = defineComponent({
  props: { label: { type: String, required: true }, modelValue: { type: Boolean, default: false } },
  emits: { "update:modelValue": (checked: boolean) => typeof checked === "boolean" },
  setup(props, { emit }) {
    const id = useId()
    return () => {
      const state = props.modelValue ? "checked" : "unchecked"
      return h(
        "label",
        { "data-scope": "checkbox", "data-part": "root", "data-state": state, class: "parley-checkbox" },
        [
          h("input", {
            "data-scope": "checkbox",
            "data-part": "control",
            "data-state": state,
            type: "checkbox",
            checked: props.modelValue,
            "aria-labelledby": `${id}-label`,
            onChange: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).checked),
          }),
          h("span", { "data-scope": "checkbox", "data-part": "label", id: `${id}-label` }, props.label),
        ],
      )
    }
  },
})
