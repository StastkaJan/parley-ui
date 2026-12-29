import type { Meta, StoryObj } from "@storybook/react-vite"
import * as dialog from "@zag-js/dialog"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"
import { usePresence } from "../../../packages/react/src/utils/usePresence"
import "../../../packages/styles/src/tokens.css"
import "./motion-proof.css"

function ProofDialog() {
  const service = useMachine(dialog.machine, { id: useId() })
  const api = dialog.connect(service, normalizeProps)
  const backdrop = usePresence({ present: api.open })
  const content = usePresence({ present: api.open })
  return (
    <>
      <button {...api.getTriggerProps()} className="proof-button">
        Open dialog
      </button>
      <Portal>
        {backdrop.mounted && (
          <div {...api.getBackdropProps()} {...backdrop.props} className="proof-backdrop" />
        )}
        {content.mounted && (
          <div {...api.getPositionerProps()} className="proof-positioner">
            <div {...api.getContentProps()} {...content.props} className="proof-content">
              <h2 {...api.getTitleProps()}>Motion proof</h2>
              <p {...api.getDescriptionProps()}>
                Opens and closes with CSS keyframes. Zag presence keeps it mounted until the exit animation
                ends.
              </p>
              <button {...api.getCloseTriggerProps()} className="proof-button">
                Close
              </button>
            </div>
          </div>
        )}
      </Portal>
    </>
  )
}

const meta = {
  title: "Foundation/Motion proof",
  component: ProofDialog,
  parameters: { docs: { description: { component: "Phase 0 proof: Zag dialog + presence + keyframes." } } },
} satisfies Meta<typeof ProofDialog>

export default meta
export const Default: StoryObj<typeof meta> = {}
