import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../button"
import { Field } from "../field"
import { Form } from "../form"
import { NumberField } from "."

const meta = {
  title: "Forms/NumberField",
  id: "components-numberfield",
  component: NumberField,
  args: { defaultValue: 30 },
  render: (args) => (
    <Field.Root style={{ inlineSize: "14rem" }}>
      <Field.Label>Keep history (days)</Field.Label>
      <NumberField {...args} />
      <Field.Description>Older chats are deleted.</Field.Description>
    </Field.Root>
  ),
} satisfies Meta<typeof NumberField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { min: 1, max: 90 } }
export const Decimal: Story = { args: { defaultValue: 1234.5, step: 0.5 } }
export const Currency: Story = {
  args: { defaultValue: 49.9, min: 0, formatOptions: { style: "currency", currency: "EUR" } },
}
export const AtMaximum: Story = { args: { defaultValue: 90, min: 1, max: 90 } }
export const Empty: Story = { args: { defaultValue: null } }
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", inlineSize: "14rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <NumberField key={size} {...args} size={size} aria-label={`Days ${size}`} />
      ))}
    </div>
  ),
}
export const Invalid: Story = {
  render: (args) => (
    <Field.Root invalid style={{ inlineSize: "14rem" }}>
      <Field.Label>Seats</Field.Label>
      <NumberField {...args} />
      <Field.Error>No seats left at this size.</Field.Error>
    </Field.Root>
  ),
}
export const Disabled: Story = { args: { disabled: true } }
export const Dark: Story = { globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
export const Czech: Story = { args: { defaultValue: 1234.5 }, globals: { locale: "cs" } }

function InFormExample() {
  const [submitted, setSubmitted] = useState(0)
  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted((n) => n + 1)
      }}
      style={{ display: "grid", gap: "0.75rem", inlineSize: "14rem" }}
    >
      <Field.Root>
        <Field.Label>Guests</Field.Label>
        <NumberField name="guests" min={2} max={10} />
        <Field.Error />
      </Field.Root>
      <Button type="submit">Book</Button>
      <output>Submitted {submitted} times</output>
    </Form>
  )
}

export const InForm: Story = { render: () => <InFormExample /> }
