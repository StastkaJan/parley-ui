import type { Meta, StoryObj } from "@storybook/react-vite"
import { Dialog } from "../dialog"
import { Menu } from "."

const meta = {
  title: "Overlays/Menu",
  id: "components-menu",
  component: Menu.Root,
  args: { placement: "bottom-start" },
  render: (args) => (
    <div style={{ padding: "2rem 6rem 16rem" }}>
      <Menu.Root {...args}>
        <Menu.Trigger variant="outline">Actions</Menu.Trigger>
        <Menu.Content>
          <Menu.Item value="edit">Edit</Menu.Item>
          <Menu.Item value="duplicate">Duplicate</Menu.Item>
          <Menu.Item value="archive" disabled>
            Archive
          </Menu.Item>
          <Menu.Separator />
          <Menu.Item value="delete" tone="danger">
            Delete
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </div>
  ),
} satisfies Meta<typeof Menu.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const OpenDark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
export const OpenRightToLeft: Story = { args: { defaultOpen: true }, globals: { dir: "rtl" } }

export const WithSubmenu: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <div style={{ padding: "2rem 6rem 16rem" }}>
      <Menu.Root {...args}>
        <Menu.Trigger variant="outline">File</Menu.Trigger>
        <Menu.Content>
          <Menu.Item value="new">New</Menu.Item>
          <Menu.Item value="open">Open</Menu.Item>
          <Menu.Root defaultOpen={args.defaultOpen ?? false}>
            <Menu.TriggerItem>Share</Menu.TriggerItem>
            <Menu.Content>
              <Menu.Item value="email">Email</Menu.Item>
              <Menu.Item value="link">Copy link</Menu.Item>
            </Menu.Content>
          </Menu.Root>
          <Menu.Separator />
          <Menu.Item value="close">Close</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </div>
  ),
}

export const CheckboxAndRadio: Story = {
  args: { closeOnSelect: false, defaultOpen: true },
  render: (args) => (
    <div style={{ padding: "2rem 6rem 16rem" }}>
      <Menu.Root {...args}>
        <Menu.Trigger variant="outline">View</Menu.Trigger>
        <Menu.Content>
          <Menu.CheckboxItem value="grid" defaultChecked>
            Show grid
          </Menu.CheckboxItem>
          <Menu.CheckboxItem value="hidden">Show hidden files</Menu.CheckboxItem>
          <Menu.Separator />
          <Menu.RadioGroup defaultValue="name">
            <Menu.GroupLabel>Sort by</Menu.GroupLabel>
            <Menu.RadioItem value="name">Name</Menu.RadioItem>
            <Menu.RadioItem value="date">Date modified</Menu.RadioItem>
            <Menu.RadioItem value="size">Size</Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Root>
    </div>
  ),
}

export const InDialog: Story = {
  render: () => (
    <Dialog.Root>
      <Dialog.Trigger>Open settings</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Settings</Dialog.Title>
        <Dialog.CloseButton />
        <Menu.Root>
          <Menu.Trigger variant="outline">Actions</Menu.Trigger>
          <Menu.Content>
            <Menu.Item value="export">Export</Menu.Item>
            <Menu.Item value="reset">Reset</Menu.Item>
          </Menu.Content>
        </Menu.Root>
      </Dialog.Content>
    </Dialog.Root>
  ),
}
