import type { Meta, StoryObj } from "@storybook/react-vite"
import { Toggle } from "."

const meta = {
  title: "Actions/Toggle",
  id: "components-toggle",
  component: Toggle,
  args: { children: "Bold" },
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Pressed: Story = { args: { defaultPressed: true } }
export const Ghost: Story = { args: { variant: "ghost" } }
export const GhostPressed: Story = { args: { variant: "ghost", defaultPressed: true } }
export const Disabled: Story = { args: { disabled: true } }

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Toggle {...args} size="sm" />
      <Toggle {...args} size="md" />
      <Toggle {...args} size="lg" />
    </div>
  ),
}

export const Icon: Story = {
  render: () => (
    <Toggle aria-label="Mute">
      <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 6h3l4-3v10l-4-3H2zM11 6l4 4M15 6l-4 4" />
      </svg>
    </Toggle>
  ),
}

export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {(["outline", "ghost"] as const).map((variant) => (
        <div key={variant} style={{ display: "flex", gap: "0.75rem" }}>
          <Toggle {...args} variant={variant}>{`${variant} off`}</Toggle>
          <Toggle {...args} variant={variant} defaultPressed>{`${variant} on`}</Toggle>
        </div>
      ))}
    </div>
  ),
}

export const Dark: Story = { ...Variants, globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { children: "מודגש" }, globals: { dir: "rtl" } }
export const Czech: Story = { args: { children: "Tučně" }, globals: { locale: "cs" } }
