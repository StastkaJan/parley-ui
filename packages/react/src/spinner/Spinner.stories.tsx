import type { Meta, StoryObj } from "@storybook/react-vite"
import { Spinner } from "."

const meta = {
  title: "Feedback/Spinner",
  id: "components-spinner",
  component: Spinner,
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Spinner {...args} size="sm" />
      <Spinner {...args} size="md" />
      <Spinner {...args} size="lg" />
    </div>
  ),
}
export const WithLabel: Story = { args: { label: "Loading results" } }
export const InText: Story = {
  render: (args) => (
    <p
      style={{
        display: "flex",
        gap: "0.5rem",
        alignItems: "center",
        color: "var(--parley-color-text-muted)",
      }}
    >
      <Spinner {...args} size="sm" label="Fetching messages" />
      <span aria-hidden="true">Fetching messages…</span>
    </p>
  ),
}
export const Dark: Story = { ...Sizes, globals: { scheme: "dark" } }
export const Czech: Story = { globals: { locale: "cs" } }
