import type { Meta, StoryObj } from "@storybook/react-vite"
import { Switch } from "."

const meta = {
  title: "Forms/Switch",
  id: "components-switch",
  component: Switch,
  args: { label: "Voice input" },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Checked: Story = { args: { defaultChecked: true } }
export const WithDescription: Story = {
  args: { description: "Uses your microphone while the composer is open." },
}
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <Switch {...args} size="sm" label="Small" defaultChecked />
      <Switch {...args} size="md" label="Medium" defaultChecked />
    </div>
  ),
}
export const Disabled: Story = { args: { disabled: true } }
export const DisabledChecked: Story = { args: { disabled: true, defaultChecked: true } }

const both: Story["render"] = (args) => (
  <div style={{ display: "grid", gap: "0.5rem" }}>
    <Switch {...args} />
    <Switch {...args} defaultChecked />
  </div>
)
export const Dark: Story = { render: both, globals: { scheme: "dark" } }
export const RightToLeft: Story = { render: both, args: { label: "קלט קולי" }, globals: { dir: "rtl" } }
