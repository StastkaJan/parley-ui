import type { Meta, StoryObj } from "@storybook/react-vite"
import { Field } from "../field"
import { Textarea } from "."

const meta = {
  title: "Forms/Textarea",
  id: "components-textarea",
  component: Textarea,
  args: { rows: 3 },
  render: (args) => (
    <Field.Root style={{ maxInlineSize: "22rem" }}>
      <Field.Label>Message</Field.Label>
      <Textarea {...args} />
    </Field.Root>
  ),
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxInlineSize: "22rem" }}>
      <Textarea {...args} size="sm" aria-label="Small" />
      <Textarea {...args} size="md" aria-label="Medium" />
      <Textarea {...args} size="lg" aria-label="Large" />
    </div>
  ),
}
export const NoResize: Story = { args: { resize: "none" } }
export const Invalid: Story = { args: { "aria-invalid": true } }
export const Disabled: Story = { args: { disabled: true } }
export const Dark: Story = { globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { defaultValue: "שלום" }, globals: { dir: "rtl" } }
