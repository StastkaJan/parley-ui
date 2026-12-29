import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { Field } from "../field"
import { Input } from "../input"
import { Drawer } from "."

const meta = {
  title: "Overlays/Drawer",
  id: "components-drawer",
  component: Drawer.Root,
  render: (args) => (
    <Drawer.Root {...args}>
      <Drawer.Trigger>Filters</Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Title>Filters</Drawer.Title>
        <Drawer.Description>Narrow down the list.</Drawer.Description>
        <Drawer.CloseButton />
        <Drawer.Body>
          <Field.Root>
            <Field.Label>Search</Field.Label>
            <Input />
          </Field.Root>
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.CloseTrigger variant="outline" tone="neutral">
            Cancel
          </Drawer.CloseTrigger>
          <Button>Apply</Button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  ),
} satisfies Meta<typeof Drawer.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const Bottom: Story = { args: { defaultOpen: true, side: "bottom" } }
export const Start: Story = { args: { defaultOpen: true, side: "start" } }
export const OpenDark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
export const OpenRightToLeft: Story = { args: { defaultOpen: true }, globals: { dir: "rtl" } }
