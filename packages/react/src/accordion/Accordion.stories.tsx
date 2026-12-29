import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { Accordion } from "."

const meta = {
  title: "Layout/Accordion",
  id: "components-accordion",
  component: Accordion.Root,
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxInlineSize: "32rem" }}>
      <Button variant="outline" tone="neutral" style={{ justifySelf: "start" }}>
        Before
      </Button>
      <Accordion.Root {...args}>
        <Accordion.Item value="ship">
          <Accordion.Trigger>Shipping</Accordion.Trigger>
          <Accordion.Content>
            <p>Orders ship within two working days.</p>
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="return">
          <Accordion.Trigger>Returns</Accordion.Trigger>
          <Accordion.Content>
            <p>Send items back within 30 days.</p>
            <Button variant="outline" tone="neutral">
              Start a return
            </Button>
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="pay">
          <Accordion.Trigger>Payment</Accordion.Trigger>
          <Accordion.Content>
            <p>Card, bank transfer or invoice.</p>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
      <Button variant="outline" tone="neutral" style={{ justifySelf: "start" }}>
        After
      </Button>
    </div>
  ),
} satisfies Meta<typeof Accordion.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultValue: ["return"] } }
export const Collapsible: Story = { args: { collapsible: true, defaultValue: ["ship"] } }
export const Multiple: Story = { args: { multiple: true, defaultValue: ["ship", "pay"] } }
export const Disabled: Story = { args: { disabled: true } }
export const HeadingLevel2: Story = { args: { headingLevel: 2 } }

export const DisabledItem: Story = {
  render: (args) => (
    <Accordion.Root {...args}>
      <Accordion.Item value="a">
        <Accordion.Trigger>Account</Accordion.Trigger>
        <Accordion.Content>
          <p>Name and email.</p>
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="b" disabled>
        <Accordion.Trigger>Billing</Accordion.Trigger>
        <Accordion.Content>
          <p>Invoices.</p>
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="c">
        <Accordion.Trigger>Security</Accordion.Trigger>
        <Accordion.Content>
          <p>Password and passkeys.</p>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  ),
}

export const Dark: Story = { args: { defaultValue: ["return"] }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { defaultValue: ["ship"] }, globals: { dir: "rtl" } }
export const Czech: Story = {
  globals: { locale: "cs" },
  render: (args) => (
    <Accordion.Root {...args}>
      <Accordion.Item value="ship">
        <Accordion.Trigger>Doprava</Accordion.Trigger>
        <Accordion.Content>
          <p>Odesíláme do dvou pracovních dnů.</p>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  ),
}
