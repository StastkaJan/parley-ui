import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { Input } from "../input"
import { Tabs } from "."

const meta = {
  title: "Navigation/Tabs",
  id: "components-tabs",
  component: Tabs.Root,
  args: { defaultValue: "general" },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <Button variant="outline" tone="neutral">
        Before
      </Button>
      <Tabs.Root {...args}>
        <Tabs.List aria-label="Settings">
          <Tabs.Trigger value="general">General</Tabs.Trigger>
          <Tabs.Trigger value="voice">Voice</Tabs.Trigger>
          <Tabs.Trigger value="privacy">Privacy</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="general">
          <p>Language, theme and start page.</p>
        </Tabs.Content>
        <Tabs.Content value="voice">
          <Input aria-label="Speaking rate" defaultValue="1.0" />
        </Tabs.Content>
        <Tabs.Content value="privacy">
          <p>Who can see your history.</p>
        </Tabs.Content>
      </Tabs.Root>
      <Button variant="outline" tone="neutral">
        After
      </Button>
    </div>
  ),
} satisfies Meta<typeof Tabs.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Manual: Story = { args: { activationMode: "manual" } }
export const Vertical: Story = { args: { orientation: "vertical" } }
export const LazyMount: Story = { args: { lazyMount: true } }

export const WithIndicator: Story = {
  render: (args) => (
    <Tabs.Root {...args}>
      <Tabs.List aria-label="Settings">
        <Tabs.Trigger value="general">General</Tabs.Trigger>
        <Tabs.Trigger value="voice">Voice and audio</Tabs.Trigger>
        <Tabs.Trigger value="privacy">Privacy</Tabs.Trigger>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Content value="general">General settings.</Tabs.Content>
      <Tabs.Content value="voice">Voice settings.</Tabs.Content>
      <Tabs.Content value="privacy">Privacy settings.</Tabs.Content>
    </Tabs.Root>
  ),
}

export const DisabledTab: Story = {
  render: (args) => (
    <Tabs.Root {...args}>
      <Tabs.List aria-label="Settings">
        <Tabs.Trigger value="general">General</Tabs.Trigger>
        <Tabs.Trigger value="voice" disabled>
          Voice
        </Tabs.Trigger>
        <Tabs.Trigger value="privacy">Privacy</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="general">General settings.</Tabs.Content>
      <Tabs.Content value="voice">Voice settings.</Tabs.Content>
      <Tabs.Content value="privacy">Privacy settings.</Tabs.Content>
    </Tabs.Root>
  ),
}

export const Dark: Story = { globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
export const Czech: Story = {
  globals: { locale: "cs" },
  render: (args) => (
    <Tabs.Root {...args}>
      <Tabs.List aria-label="Nastavení">
        <Tabs.Trigger value="general">Obecné</Tabs.Trigger>
        <Tabs.Trigger value="voice">Hlas</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="general">Jazyk a vzhled.</Tabs.Content>
      <Tabs.Content value="voice">Rychlost řeči.</Tabs.Content>
    </Tabs.Root>
  ),
}
