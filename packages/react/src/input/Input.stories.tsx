import type { Meta, StoryObj } from "@storybook/react-vite"
import { Field } from "../field"
import { Input } from "."

const meta = {
  title: "Forms/Input",
  id: "components-input",
  component: Input,
  args: { placeholder: "Jana Nováková" },
  render: (args) => (
    <Field.Root style={{ maxInlineSize: "22rem" }}>
      <Field.Label>Full name</Field.Label>
      <Input {...args} />
    </Field.Root>
  ),
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxInlineSize: "22rem" }}>
      <Input {...args} size="sm" aria-label="Small" />
      <Input {...args} size="md" aria-label="Medium" />
      <Input {...args} size="lg" aria-label="Large" />
    </div>
  ),
}
export const Invalid: Story = { args: { "aria-invalid": true } }
export const Disabled: Story = { args: { disabled: true } }
export const Dark: Story = { globals: { scheme: "dark" } }
