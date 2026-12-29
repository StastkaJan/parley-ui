import type { Meta, StoryObj } from "@storybook/react-vite"
import { Avatar } from "."

const photo =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#7c8db5"/><circle cx="32" cy="26" r="12" fill="#e8ecf4"/><rect x="12" y="42" width="40" height="22" rx="11" fill="#e8ecf4"/></svg>',
  )

const meta = {
  title: "Data display/Avatar",
  id: "components-avatar",
  component: Avatar.Root,
  args: { size: "md", shape: "circle" },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      <Avatar.Root {...args}>
        <Avatar.Image src={photo} alt="Jana Nováková" />
        <Avatar.Fallback>JN</Avatar.Fallback>
      </Avatar.Root>
      <Avatar.Root {...args}>
        <Avatar.Image src="/missing.png" alt="Petr Svoboda" />
        <Avatar.Fallback>PS</Avatar.Fallback>
      </Avatar.Root>
    </div>
  ),
} satisfies Meta<typeof Avatar.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Avatar.Root key={size} size={size}>
          <Avatar.Fallback>{size}</Avatar.Fallback>
        </Avatar.Root>
      ))}
    </div>
  ),
}
export const Square: Story = { args: { shape: "square" } }
export const Dark: Story = { globals: { scheme: "dark" } }
