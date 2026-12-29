import type { Meta, StoryObj } from "@storybook/react-vite"
import { Field } from "../field"
import { NativeSelect } from "."

const options = (
  <>
    <option value="" disabled>
      Choose a country
    </option>
    <option value="cz">Czechia</option>
    <optgroup label="Neighbours">
      <option value="sk">Slovakia</option>
      <option value="pl">Poland</option>
      <option value="de">Germany</option>
      <option value="at">Austria</option>
    </optgroup>
  </>
)

const meta = {
  title: "Forms/NativeSelect",
  id: "components-nativeselect",
  component: NativeSelect,
  args: { defaultValue: "", autoComplete: "country", children: options },
  render: (args) => (
    <Field.Root style={{ maxInlineSize: "22rem" }}>
      <Field.Label>Country</Field.Label>
      <NativeSelect {...args} />
    </Field.Root>
  ),
} satisfies Meta<typeof NativeSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Selected: Story = { args: { defaultValue: "cz" } }
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxInlineSize: "22rem" }}>
      <NativeSelect {...args} size="sm" aria-label="Small" />
      <NativeSelect {...args} size="md" aria-label="Medium" />
      <NativeSelect {...args} size="lg" aria-label="Large" />
    </div>
  ),
}
export const Invalid: Story = { args: { "aria-invalid": true } }
export const Disabled: Story = { args: { disabled: true } }
export const Dark: Story = { args: { defaultValue: "cz" }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { defaultValue: "cz" }, globals: { dir: "rtl" } }
