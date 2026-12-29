import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../button"
import { Field } from "../field"
import { Slider } from "."

const meta = {
  title: "Forms/Slider",
  id: "components-slider",
  component: Slider,
  args: { label: "Volume", defaultValue: [50] },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", inlineSize: "20rem", justifyItems: "start" }}>
      <Button variant="outline" tone="neutral">
        Before
      </Button>
      <Slider {...args} style={{ justifySelf: "stretch" }} />
      <Button variant="outline" tone="neutral">
        After
      </Button>
    </div>
  ),
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Range: Story = {
  args: { label: "Price", defaultValue: [20, 80], formatValue: (value) => `${value} €` },
}
export const Marks: Story = {
  args: {
    label: "Speech speed",
    min: 0.5,
    max: 2,
    step: 0.25,
    defaultValue: [1],
    formatValue: (value) => `${value}×`,
    marks: [
      { value: 0.5, label: "0.5×" },
      { value: 1, label: "1×" },
      { value: 1.5, label: "1.5×" },
      { value: 2, label: "2×" },
    ],
  },
}
export const Vertical: Story = { args: { orientation: "vertical", defaultValue: [30] } }
export const Disabled: Story = { args: { disabled: true } }

export const InField: Story = {
  render: (args) => (
    <Field.Root invalid style={{ inlineSize: "20rem" }}>
      <Field.Label>Speed</Field.Label>
      <Slider defaultValue={args.defaultValue ?? [50]} />
      <Field.Description>Words per second.</Field.Description>
      <Field.Error>Too fast for most listeners.</Field.Error>
    </Field.Root>
  ),
}

function FormDemo() {
  const [sent, setSent] = useState("")
  return (
    <form
      aria-label="Filter"
      style={{ display: "grid", gap: "1rem", inlineSize: "20rem", justifyItems: "start" }}
      onSubmit={(event) => {
        event.preventDefault()
        setSent(
          [...new FormData(event.currentTarget)].map(([key, value]) => `${key}=${String(value)}`).join(" "),
        )
      }}
    >
      <Slider label="Price" name="price" defaultValue={[20, 80]} style={{ justifySelf: "stretch" }} />
      <Button type="submit">Apply</Button>
      <output>{sent}</output>
    </form>
  )
}
export const InForm: Story = { render: () => <FormDemo /> }

export const Dark: Story = { args: { defaultValue: [20, 80] }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
export const Czech: Story = { args: { label: "Cena", defaultValue: [20, 80] }, globals: { locale: "cs" } }
