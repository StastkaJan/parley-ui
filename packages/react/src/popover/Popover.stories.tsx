import type { Meta, StoryObj } from "@storybook/react-vite"
import { Field } from "../field"
import { Input } from "../input"
import { Popover } from "."

const meta = {
  title: "Overlays/Popover",
  id: "components-popover",
  component: Popover.Root,
  args: { placement: "bottom" },
  render: (args) => (
    <div style={{ padding: "6rem", display: "grid", placeItems: "center" }}>
      <Popover.Root {...args}>
        <Popover.Trigger variant="outline">Share</Popover.Trigger>
        <Popover.Content>
          <Popover.Arrow />
          <Popover.Title>Share link</Popover.Title>
          <Popover.Description>Anyone with the link can view.</Popover.Description>
          <Popover.CloseButton />
          <Field.Root>
            <Field.Label>Link</Field.Label>
            <Input readOnly defaultValue="https://parley.example/p/42" />
          </Field.Root>
        </Popover.Content>
      </Popover.Root>
    </div>
  ),
} satisfies Meta<typeof Popover.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const OpenTop: Story = { args: { defaultOpen: true, placement: "top" } }
export const OpenDark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
export const OpenRightToLeft: Story = {
  args: { defaultOpen: true, placement: "bottom-start" },
  globals: { dir: "rtl" },
}
