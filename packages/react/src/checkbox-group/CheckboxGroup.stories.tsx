import type { Meta, StoryObj } from "@storybook/react-vite"
import { Checkbox } from "../checkbox"
import { CheckboxGroup } from "."

const meta = {
  title: "Forms/CheckboxGroup",
  id: "components-checkboxgroup",
  component: CheckboxGroup,
  args: { legend: "Notify me about", name: "notify", defaultValue: ["mentions"] },
  render: (args) => (
    <CheckboxGroup {...args}>
      <Checkbox label="Mentions" value="mentions" />
      <Checkbox label="Direct messages" value="dms" description="Only from people you follow." />
      <Checkbox label="Weekly digest" value="digest" />
    </CheckboxGroup>
  ),
} satisfies Meta<typeof CheckboxGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const SelectAll: Story = { args: { selectAll: "Everything" } }
export const AllSelected: Story = {
  args: { selectAll: "Everything", defaultValue: ["mentions", "dms", "digest"] },
}
export const Disabled: Story = { args: { disabled: true } }
export const WithDescription: Story = { args: { description: "We send at most one email a day." } }
export const Invalid: Story = {
  args: {
    invalid: true,
    defaultValue: [],
    description: "We send at most one email a day.",
    error: "Choose at least one.",
  },
}
export const Dark: Story = { args: { selectAll: "Everything" }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { selectAll: "Everything" }, globals: { dir: "rtl" } }
