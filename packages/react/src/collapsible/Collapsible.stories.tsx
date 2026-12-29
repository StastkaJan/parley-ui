import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { Collapsible } from "."

const meta = {
  title: "Layout/Collapsible",
  id: "components-collapsible",
  component: Collapsible.Root,
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start", maxInlineSize: "32rem" }}>
      <Collapsible.Root {...args}>
        <Collapsible.Trigger>Order details</Collapsible.Trigger>
        <Collapsible.Content>
          <p>Two items, shipped to Brno. Arrives on Thursday.</p>
          <Button variant="outline" tone="neutral">
            Edit order
          </Button>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  ),
} satisfies Meta<typeof Collapsible.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const Dark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { defaultOpen: true }, globals: { dir: "rtl" } }
export const Czech: Story = {
  globals: { locale: "cs" },
  render: (args) => (
    <Collapsible.Root {...args} defaultOpen>
      <Collapsible.Trigger>Podrobnosti objednávky</Collapsible.Trigger>
      <Collapsible.Content>
        <p>Dvě položky, doručení ve čtvrtek.</p>
      </Collapsible.Content>
    </Collapsible.Root>
  ),
}
