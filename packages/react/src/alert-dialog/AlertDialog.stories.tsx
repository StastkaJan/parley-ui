import type { Meta, StoryObj } from "@storybook/react-vite"
import { AlertDialog } from "."

const meta = {
  title: "Overlays/AlertDialog",
  id: "components-alertdialog",
  component: AlertDialog.Root,
  render: (args) => (
    <AlertDialog.Root {...args}>
      <AlertDialog.Trigger tone="danger" variant="outline">
        Delete project
      </AlertDialog.Trigger>
      <AlertDialog.Content>
        <AlertDialog.Title>Delete this project?</AlertDialog.Title>
        <AlertDialog.Description>
          All files and history are removed. This cannot be undone.
        </AlertDialog.Description>
        <AlertDialog.Footer>
          <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
          <AlertDialog.Action>Delete</AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ),
} satisfies Meta<typeof AlertDialog.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const OpenDark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
