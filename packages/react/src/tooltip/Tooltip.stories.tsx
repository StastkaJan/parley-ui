import type { Meta, StoryObj } from "@storybook/react-vite"
import { Tooltip } from "."

const meta = {
  title: "Overlays/Tooltip",
  id: "components-tooltip",
  component: Tooltip.Root,
  args: { placement: "top" },
  render: (args) => (
    <div style={{ padding: "6rem", display: "grid", placeItems: "center" }}>
      <Tooltip.Root {...args}>
        <Tooltip.Trigger iconOnly aria-label="Bold" variant="outline" tone="neutral">
          <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
            <path d="M4.5 2.5h4a3 3 0 0 1 0 6h-4zM4.5 8.5h5a3 3 0 0 1 0 6h-5z" />
          </svg>
        </Tooltip.Trigger>
        <Tooltip.Content>
          <Tooltip.Arrow />
          Bold (Ctrl+B)
        </Tooltip.Content>
      </Tooltip.Root>
    </div>
  ),
} satisfies Meta<typeof Tooltip.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const OpenBottom: Story = { args: { defaultOpen: true, placement: "bottom" } }
export const OpenLeft: Story = { args: { defaultOpen: true, placement: "left" } }
export const OpenRight: Story = { args: { defaultOpen: true, placement: "right" } }
export const OpenDark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
export const OpenRightToLeft: Story = { args: { defaultOpen: true }, globals: { dir: "rtl" } }
