import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "."

const meta = {
  title: "Actions/Button",
  id: "components-button",
  component: Button,
  args: { children: "Save changes" },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {(["primary", "neutral", "danger", "success"] as const).map((tone) => (
        <div key={tone} style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          {(["solid", "soft", "outline", "ghost"] as const).map((variant) => (
            <Button key={variant} {...args} variant={variant} tone={tone}>
              {`${variant} ${tone}`}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Button {...args} size="sm" />
      <Button {...args} size="md" />
      <Button {...args} size="lg" />
    </div>
  ),
}

export const Disabled: Story = { args: { disabled: true } }
export const Loading: Story = { args: { loading: true } }

export const IconOnly: Story = {
  render: () => (
    <Button iconOnly aria-label="Add item" variant="outline">
      <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M8 3v10M3 8h10" />
      </svg>
    </Button>
  ),
}

export const Dark: Story = { ...Variants, globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { loading: false, children: "שמור" }, globals: { dir: "rtl" } }
export const Czech: Story = { args: { loading: true, children: "Uložit" }, globals: { locale: "cs" } }
