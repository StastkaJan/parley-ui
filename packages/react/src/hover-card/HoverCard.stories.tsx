import type { Meta, StoryObj } from "@storybook/react-vite"
import { HoverCard } from "."

const meta = {
  title: "Overlays/HoverCard",
  id: "components-hovercard",
  component: HoverCard.Root,
  args: { placement: "bottom" },
  render: (args) => (
    <div style={{ padding: "8rem", display: "grid", placeItems: "center" }}>
      <p>
        Written by{" "}
        <HoverCard.Root {...args}>
          <HoverCard.Trigger href="https://en.wikipedia.org/wiki/Ada_Lovelace">
            Ada Lovelace
          </HoverCard.Trigger>
          <HoverCard.Content>
            <HoverCard.Arrow />
            <strong>Ada Lovelace</strong>
            <span>Mathematician. Wrote the first published computer program, in 1843.</span>
          </HoverCard.Content>
        </HoverCard.Root>
      </p>
    </div>
  ),
} satisfies Meta<typeof HoverCard.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { args: { defaultOpen: true } }
export const OpenTop: Story = { args: { defaultOpen: true, placement: "top" } }
export const OpenDark: Story = { args: { defaultOpen: true }, globals: { scheme: "dark" } }
export const OpenRightToLeft: Story = {
  args: { defaultOpen: true, placement: "bottom-start" },
  globals: { dir: "rtl" },
}
