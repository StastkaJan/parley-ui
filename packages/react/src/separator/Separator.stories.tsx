import type { Meta, StoryObj } from "@storybook/react-vite"
import { Separator } from "."

const meta = {
  title: "Layout/Separator",
  id: "components-separator",
  component: Separator,
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxInlineSize: "20rem" }}>
      <p style={{ margin: 0 }}>Account</p>
      <Separator {...args} />
      <p style={{ margin: 0 }}>Billing</p>
    </div>
  ),
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Vertical: Story = {
  args: { orientation: "vertical" },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", blockSize: "1.5rem" }}>
      <span>Docs</span>
      <Separator {...args} />
      <span>Blog</span>
      <Separator {...args} />
      <span>Changelog</span>
    </div>
  ),
}

export const Decorative: Story = { args: { decorative: true } }
export const Dark: Story = { globals: { scheme: "dark" } }
export const RightToLeft: Story = { ...Vertical, globals: { dir: "rtl" } }
