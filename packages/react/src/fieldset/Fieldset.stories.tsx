import type { Meta, StoryObj } from "@storybook/react-vite"
import type { CSSProperties } from "react"
import { Field } from "../field"
import { Input } from "../input"
import { Fieldset } from "."

const meta = {
  title: "Forms/Fieldset",
  id: "components-fieldset",
  component: Fieldset.Root,
  args: { invalid: false, disabled: false },
  render: (args) => (
    <Fieldset.Root {...args} style={{ maxInlineSize: "22rem", ...args.style }}>
      <Fieldset.Legend>Delivery address</Fieldset.Legend>
      <Fieldset.Description>We deliver within Czechia only.</Fieldset.Description>
      <Field.Root>
        <Field.Label>Street</Field.Label>
        <Input autoComplete="street-address" />
      </Field.Root>
      <Field.Root>
        <Field.Label>City</Field.Label>
        <Input autoComplete="address-level2" />
      </Field.Root>
      <Fieldset.Error>Enter a full address.</Fieldset.Error>
    </Fieldset.Root>
  ),
} satisfies Meta<typeof Fieldset.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Invalid: Story = { args: { invalid: true } }
export const Disabled: Story = { args: { disabled: true } }
export const Bordered: Story = {
  args: {
    style: { "--parley-fieldset-border": "1px solid", "--parley-fieldset-padding": "1rem" } as CSSProperties,
  },
}
export const Dark: Story = { args: { invalid: true }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
