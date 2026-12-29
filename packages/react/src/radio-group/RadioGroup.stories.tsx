import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { Field } from "../field"
import { Input } from "../input"
import { RadioGroup } from "."

const meta = {
  title: "Forms/RadioGroup",
  id: "components-radiogroup",
  component: RadioGroup.Root,
  args: { legend: "Response style", name: "style" },
  render: (args) => (
    <RadioGroup.Root {...args}>
      <RadioGroup.Item value="short" label="Short" description="A sentence or two." />
      <RadioGroup.Item value="balanced" label="Balanced" description="A few paragraphs." />
      <RadioGroup.Item value="detailed" label="Detailed" description="Everything, with sources." />
    </RadioGroup.Root>
  ),
} satisfies Meta<typeof RadioGroup.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Checked: Story = { args: { defaultValue: "balanced" } }
export const Horizontal: Story = { args: { orientation: "horizontal", defaultValue: "short" } }
export const WithDescription: Story = { args: { description: "How long the answers should be." } }
export const Invalid: Story = {
  args: {
    invalid: true,
    required: true,
    description: "How long the answers should be.",
    error: "Choose a response style.",
  },
}
export const Disabled: Story = { args: { disabled: true, defaultValue: "short" } }
export const DisabledOption: Story = {
  render: (args) => (
    <RadioGroup.Root {...args} defaultValue="short">
      <RadioGroup.Item value="short" label="Short" />
      <RadioGroup.Item value="balanced" label="Balanced" disabled />
      <RadioGroup.Item value="detailed" label="Detailed" />
    </RadioGroup.Root>
  ),
}
export const InForm: Story = {
  args: { defaultValue: "balanced" },
  render: (args) => (
    <form
      style={{ display: "grid", gap: "1rem", maxInlineSize: "22rem" }}
      onSubmit={(e) => e.preventDefault()}
    >
      <Field.Root>
        <Field.Label>Topic</Field.Label>
        <Input />
      </Field.Root>
      <RadioGroup.Root {...args}>
        <RadioGroup.Item value="short" label="Short" />
        <RadioGroup.Item value="balanced" label="Balanced" />
        <RadioGroup.Item value="detailed" label="Detailed" />
      </RadioGroup.Root>
      <Button type="submit">Ask</Button>
    </form>
  ),
}
export const Dark: Story = { args: { defaultValue: "balanced" }, globals: { scheme: "dark" } }
export const RightToLeft: Story = {
  args: { defaultValue: "balanced", orientation: "horizontal" },
  globals: { dir: "rtl" },
}
