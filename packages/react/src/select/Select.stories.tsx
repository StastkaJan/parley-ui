import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../button"
import { Field } from "../field"
import { Select, type SelectRootProps } from "."

const countries = [
  { value: "cz", label: "Czechia", region: "Central Europe" },
  { value: "sk", label: "Slovakia", region: "Central Europe" },
  { value: "pl", label: "Poland", region: "Central Europe" },
  { value: "at", label: "Austria", region: "Central Europe", disabled: true },
  { value: "pt", label: "Portugal", region: "Southern Europe" },
  { value: "es", label: "Spain", region: "Southern Europe" },
  { value: "it", label: "Italy", region: "Southern Europe" },
]
type Country = (typeof countries)[number]

function Example({ invalid, ...args }: SelectRootProps<Country> & { invalid?: boolean | undefined }) {
  return (
    <form style={{ display: "grid", gap: "1rem", maxInlineSize: "22rem", paddingBlockEnd: "20rem" }}>
      <Field.Root invalid={!!invalid}>
        <Field.Label>Country</Field.Label>
        <Select.Root name="country" {...args}>
          <Select.Trigger />
          <Select.Content />
        </Select.Root>
        <Field.Description>Where you live.</Field.Description>
        <Field.Error>Pick a country.</Field.Error>
      </Field.Root>
      <Button type="submit">Save</Button>
    </form>
  )
}

function MultipleExample(args: SelectRootProps<Country>) {
  const [value, setValue] = useState<string[]>(["cz"])
  return (
    <div>
      <Example {...args} multiple value={value} onValueChange={setValue} />
      <output>{value.join(", ")}</output>
    </div>
  )
}

const meta = {
  title: "Forms/Select",
  id: "components-select",
  component: Select.Root,
  args: { items: countries },
  render: (args) => <Example {...(args as SelectRootProps<Country>)} />,
} satisfies Meta<typeof Select.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const Selected: Story = { args: { defaultValue: ["sk"] } }
export const Grouped: Story = {
  args: { defaultOpen: true, groupBy: (item) => (item as Country).region },
}
export const Multiple: Story = {
  render: (args) => <MultipleExample {...(args as SelectRootProps<Country>)} />,
}
export const Invalid: Story = {
  render: (args) => <Example {...(args as SelectRootProps<Country>)} invalid />,
}
export const Disabled: Story = { args: { disabled: true, defaultValue: ["cz"] } }
export const OpenDark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
export const OpenRightToLeft: Story = { args: { defaultOpen: true }, globals: { dir: "rtl" } }
export const Czech: Story = { globals: { locale: "cs" } }
