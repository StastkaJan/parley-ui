import type { Meta, StoryObj } from "@storybook/react-vite"
import { Field } from "../field"
import { PasswordInput } from "."

const meta = {
  title: "Forms/PasswordInput",
  id: "components-passwordinput",
  component: PasswordInput,
  args: { autoComplete: "current-password", defaultValue: "correct horse" },
  render: (args) => (
    <Field.Root style={{ maxInlineSize: "22rem" }}>
      <Field.Label>Password</Field.Label>
      <PasswordInput {...args} />
    </Field.Root>
  ),
} satisfies Meta<typeof PasswordInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Visible: Story = { args: { defaultVisible: true } }
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxInlineSize: "22rem" }}>
      <PasswordInput {...args} size="sm" aria-label="Small" />
      <PasswordInput {...args} size="md" aria-label="Medium" />
      <PasswordInput {...args} size="lg" aria-label="Large" />
    </div>
  ),
}
export const Invalid: Story = { args: { "aria-invalid": true } }
export const Disabled: Story = { args: { disabled: true } }
export const Dark: Story = { globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
export const Czech: Story = { globals: { locale: "cs" } }
