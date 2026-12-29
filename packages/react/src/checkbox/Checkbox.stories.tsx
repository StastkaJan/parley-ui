import type { Meta, StoryObj } from "@storybook/react-vite"
import { Checkbox } from "."

const meta = {
  title: "Forms/Checkbox",
  id: "components-checkbox",
  component: Checkbox,
  args: { label: "Send me product updates" },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Checked: Story = { args: { defaultChecked: true } }
export const Indeterminate: Story = { args: { defaultChecked: "indeterminate", label: "All topics" } }
export const WithDescription: Story = { args: { description: "About once a month. Unsubscribe any time." } }
export const Disabled: Story = { args: { disabled: true } }
export const DisabledChecked: Story = { args: { disabled: true, defaultChecked: true } }
export const Invalid: Story = { args: { invalid: true, required: true, label: "I accept the terms" } }

const all: Story["render"] = (args) => (
  <div style={{ display: "grid", gap: "0.5rem" }}>
    <Checkbox {...args} />
    <Checkbox {...args} label="Checked" defaultChecked />
    <Checkbox {...args} label="Indeterminate" defaultChecked="indeterminate" />
    <Checkbox {...args} label="Disabled" disabled />
  </div>
)

export const Dark: Story = { render: all, globals: { scheme: "dark" } }
export const RightToLeft: Story = {
  render: all,
  args: { label: "שלחו לי עדכונים", description: "פעם בחודש" },
  globals: { dir: "rtl" },
}
