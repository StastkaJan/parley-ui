import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { createToaster, Toaster } from "."

const toaster = createToaster()

function Demo() {
  return (
    <>
      <Button onClick={() => toaster.success({ title: "Saved", description: "Your changes are stored." })}>
        Save
      </Button>{" "}
      <Button
        tone="danger"
        onClick={() => toaster.error({ title: "Upload failed", description: "Try again later." })}
      >
        Upload
      </Button>{" "}
      <Button
        variant="outline"
        onClick={() =>
          toaster.create({ title: "Message deleted", action: { label: "Undo", onClick: () => {} } })
        }
      >
        Delete
      </Button>
      <Toaster toaster={toaster} />
    </>
  )
}

const meta = {
  title: "Feedback/Toast",
  id: "components-toast",
  component: Toaster,
  args: { toaster },
  render: () => <Demo />,
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Dark: Story = { globals: { scheme: "dark" } }
