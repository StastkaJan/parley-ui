import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../button"
import { Checkbox } from "../checkbox"
import { CheckboxGroup } from "../checkbox-group"
import { Field } from "../field"
import { Input } from "../input"
import { RadioGroup } from "../radio-group"
import { ErrorSummary, Form } from "."

function Signup(props: { onDone: (name: string) => void }) {
  return (
    <Form
      style={{ maxInlineSize: "24rem" }}
      onSubmit={(event) => {
        event.preventDefault()
        props.onDone(String(new FormData(event.currentTarget).get("name")))
      }}
    >
      <ErrorSummary />
      <Field.Root required>
        <Field.Label>Name</Field.Label>
        <Input name="name" autoComplete="name" />
        <Field.Error />
      </Field.Root>
      <Field.Root required>
        <Field.Label>Email</Field.Label>
        <Input name="email" type="email" autoComplete="email" />
        <Field.Description>We only use it to send receipts.</Field.Description>
        <Field.Error>Enter an email address like name@example.com</Field.Error>
      </Field.Root>
      <Field.Root>
        <Field.Label>Phone</Field.Label>
        <Input name="phone" type="tel" pattern="[0-9 +]{9,}" autoComplete="tel" />
        <Field.Error />
      </Field.Root>
      <Button type="submit">Create account</Button>
    </Form>
  )
}

function Demo() {
  const [done, setDone] = useState<string>()
  return (
    <>
      <Signup onDone={setDone} />
      <output>{done}</output>
    </>
  )
}

const meta = {
  title: "Forms/Form",
  id: "components-form",
  component: Form,
  render: () => <Demo />,
} satisfies Meta<typeof Form>

export default meta
type Story = StoryObj<typeof meta>

const submit: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Create account" }))
}

export const Default: Story = {}
export const Submitted: Story = { play: submit }
export const SubmittedDark: Story = { play: submit, globals: { scheme: "dark" } }
export const SubmittedRightToLeft: Story = { play: submit, globals: { dir: "rtl" } }
export const SubmittedCzech: Story = { play: submit, globals: { locale: "cs" } }

export const WithGroups: Story = {
  render: () => (
    <Form style={{ maxInlineSize: "24rem" }} onSubmit={(event) => event.preventDefault()}>
      <ErrorSummary />
      <RadioGroup.Root legend="Size" name="size" required description="All sizes cost the same.">
        <RadioGroup.Item value="s" label="Small" />
        <RadioGroup.Item value="m" label="Medium" />
        <RadioGroup.Item value="l" label="Large" />
      </RadioGroup.Root>
      <CheckboxGroup legend="Toppings" name="toppings" required>
        <Checkbox label="Cheese" value="cheese" />
        <Checkbox label="Ham" value="ham" />
        <Checkbox label="Olives" value="olives" />
      </CheckboxGroup>
      <Button type="submit">Order</Button>
    </Form>
  ),
}
export const WithGroupsSubmitted: Story = {
  ...WithGroups,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Order" }))
  },
}
