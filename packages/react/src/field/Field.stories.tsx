import type { Meta, StoryObj } from "@storybook/react-vite"
import { Input } from "../input"
import { Field } from "."

const meta = {
  title: "Forms/Field",
  id: "components-field",
  component: Field.Root,
  args: { invalid: false, required: false, disabled: false },
  render: (args) => (
    <Field.Root {...args} style={{ maxInlineSize: "22rem" }}>
      <Field.Label>Email</Field.Label>
      <Input type="email" autoComplete="email" />
      <Field.Description>We only use it to send receipts.</Field.Description>
      <Field.Error>Enter an email address like name@example.com.</Field.Error>
    </Field.Root>
  ),
} satisfies Meta<typeof Field.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Required: Story = { args: { required: true } }
export const Invalid: Story = { args: { invalid: true, required: true } }
export const Disabled: Story = { args: { disabled: true } }
export const Dark: Story = { args: { invalid: true }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
