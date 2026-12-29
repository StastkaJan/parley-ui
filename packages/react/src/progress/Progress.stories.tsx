import type { Meta, StoryObj } from "@storybook/react-vite"
import { Field } from "../field"
import { Progress } from "."

const meta = {
  title: "Feedback/Progress",
  id: "components-progress",
  component: Progress,
  args: { label: "Uploading report.pdf", value: 40, showValue: true },
  render: (args) => (
    <div style={{ inlineSize: "20rem" }}>
      <Progress {...args} />
    </div>
  ),
} satisfies Meta<typeof Progress>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Indeterminate: Story = { args: { value: null, label: "Preparing export" } }
export const Complete: Story = { args: { value: 100 } }
export const CustomText: Story = {
  args: { label: "Files", value: 3, max: 10, formatValue: (value, max) => `${value} of ${max}` },
}
export const InField: Story = {
  render: (args) => (
    <Field.Root style={{ inlineSize: "20rem" }}>
      <Field.Label>Backup</Field.Label>
      <Progress value={args.value ?? null} />
      <Field.Description>About a minute left.</Field.Description>
    </Field.Root>
  ),
}
export const Dark: Story = { globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { value: 60 }, globals: { dir: "rtl" } }
export const RightToLeftIndeterminate: Story = { args: { value: null }, globals: { dir: "rtl" } }
export const Czech: Story = { args: { label: "Nahrávání report.pdf" }, globals: { locale: "cs" } }
