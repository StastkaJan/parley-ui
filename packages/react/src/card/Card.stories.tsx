import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { Card } from "."

const meta = {
  title: "Layout/Card",
  id: "components-card",
  component: Card.Root,
  args: { variant: "outline" },
  render: (args) => (
    <Card.Root {...args} style={{ maxInlineSize: "22rem" }}>
      <Card.Header>
        <Card.Title>Team plan</Card.Title>
        <Card.Description>For up to 10 people.</Card.Description>
      </Card.Header>
      <Card.Body>Shared inboxes, saved replies and weekly reports.</Card.Body>
      <Card.Footer>
        <Button>Choose plan</Button>
        <Button variant="ghost" tone="neutral">
          Compare plans
        </Button>
      </Card.Footer>
    </Card.Root>
  ),
} satisfies Meta<typeof Card.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Outline: Story = {}
export const Elevated: Story = { args: { variant: "elevated" } }
export const Filled: Story = { args: { variant: "filled" } }
export const BodyOnly: Story = {
  render: (args) => (
    <Card.Root {...args} style={{ maxInlineSize: "22rem" }}>
      <Card.Body>A card with only a body.</Card.Body>
    </Card.Root>
  ),
}
export const Dark: Story = { args: { variant: "elevated" }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
