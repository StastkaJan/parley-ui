import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../button"
import { Field } from "../field"
import { Combobox, type ComboboxRootProps } from "."

const languages = [
  { value: "cs", label: "Čeština", family: "Slavic" },
  { value: "sk", label: "Slovenčina", family: "Slavic" },
  { value: "pl", label: "Polski", family: "Slavic" },
  { value: "en", label: "English", family: "Germanic" },
  { value: "de", label: "Deutsch", family: "Germanic" },
  { value: "nl", label: "Nederlands", family: "Germanic", disabled: true },
  { value: "fr", label: "Français", family: "Romance" },
  { value: "es", label: "Español", family: "Romance" },
]
type Language = (typeof languages)[number]

function Example({ invalid, ...args }: ComboboxRootProps<Language> & { invalid?: boolean | undefined }) {
  return (
    <form style={{ display: "grid", gap: "1rem", maxInlineSize: "22rem", paddingBlockEnd: "22rem" }}>
      <Field.Root invalid={!!invalid}>
        <Field.Label>Language</Field.Label>
        <Combobox.Root {...args}>
          <Combobox.Control>
            <Combobox.Input placeholder="Type to search" />
            <Combobox.ClearTrigger />
            <Combobox.Trigger />
          </Combobox.Control>
          <Combobox.Content />
        </Combobox.Root>
        <Field.Description>Type, or open the list with the arrow keys.</Field.Description>
        <Field.Error>Pick a language.</Field.Error>
      </Field.Root>
      <Button type="submit">Save</Button>
    </form>
  )
}

const meta = {
  title: "Forms/Combobox",
  id: "components-combobox",
  component: Combobox.Root,
  args: { items: languages },
  render: (args) => <Example {...(args as ComboboxRootProps<Language>)} />,
} satisfies Meta<typeof Combobox.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const Selected: Story = { args: { defaultValue: ["cs"] } }
export const Grouped: Story = {
  args: { defaultOpen: true, groupBy: (item) => (item as Language).family },
}
function MultipleExample(args: ComboboxRootProps<Language>) {
  const [value, setValue] = useState<string[]>(["cs", "en"])
  return (
    <div>
      <Example {...args} multiple value={value} onValueChange={setValue} />
      <output>{value.join(", ")}</output>
    </div>
  )
}
export const Multiple: Story = {
  render: (args) => <MultipleExample {...(args as ComboboxRootProps<Language>)} />,
}
export const Empty: Story = { args: { defaultOpen: true, defaultInputValue: "xyz" } }
export const Invalid: Story = {
  render: (args) => <Example {...(args as ComboboxRootProps<Language>)} invalid />,
}
export const Disabled: Story = { args: { disabled: true, defaultValue: ["en"] } }
export const OpenDark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
export const OpenRightToLeft: Story = { args: { defaultOpen: true }, globals: { dir: "rtl" } }
export const Czech: Story = {
  args: { defaultOpen: true, defaultInputValue: "xyz" },
  globals: { locale: "cs" },
}
