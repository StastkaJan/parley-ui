import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { Field } from "../field"
import { Input } from "../input"
import { Popover } from "../popover"
import { Dialog } from "."

const meta = {
  title: "Overlays/Dialog",
  id: "components-dialog",
  component: Dialog.Root,
  render: (args) => (
    <Dialog.Root {...args}>
      <Dialog.Trigger>Edit profile</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Edit profile</Dialog.Title>
        <Dialog.Description>Changes are saved when you press Save.</Dialog.Description>
        <Dialog.CloseButton />
        <Dialog.Body>
          <Field.Root>
            <Field.Label>Name</Field.Label>
            <Input defaultValue="Jana Nováková" />
          </Field.Root>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.CloseTrigger variant="outline" tone="neutral">
            Cancel
          </Dialog.CloseTrigger>
          <Button>Save</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  ),
} satisfies Meta<typeof Dialog.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const OpenDark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
export const OpenRightToLeft: Story = { args: { defaultOpen: true }, globals: { dir: "rtl" } }
export const AlertDialog: Story = {
  render: () => (
    <Dialog.Root role="alertdialog">
      <Dialog.Trigger tone="danger">Delete project</Dialog.Trigger>
      <Dialog.Content size="sm">
        <Dialog.Title>Delete this project?</Dialog.Title>
        <Dialog.Description>All files are removed. This cannot be undone.</Dialog.Description>
        <Dialog.Footer>
          <Dialog.CloseTrigger variant="outline" tone="neutral">
            Cancel
          </Dialog.CloseTrigger>
          <Button tone="danger">Delete</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  ),
}
export const WithPopover: Story = {
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger>Open settings</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Settings</Dialog.Title>
        <Dialog.CloseButton />
        <Popover.Root>
          <Popover.Trigger variant="outline">Filters</Popover.Trigger>
          <Popover.Content>
            <Popover.Title>Filters</Popover.Title>
            <Popover.Description>Escape closes this first.</Popover.Description>
          </Popover.Content>
        </Popover.Root>
      </Dialog.Content>
    </Dialog.Root>
  ),
}
