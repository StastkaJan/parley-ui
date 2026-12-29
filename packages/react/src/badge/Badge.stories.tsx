import type { Meta, StoryObj } from "@storybook/react-vite"
import { Badge } from "."

const meta = {
  title: "Data display/Badge",
  id: "components-badge",
  component: Badge,
  args: { children: "New" },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {(["neutral", "primary", "danger", "success", "warning"] as const).map((tone) => (
        <div key={tone} style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          {(["solid", "soft", "outline"] as const).map((variant) => (
            <Badge key={variant} {...args} variant={variant} tone={tone}>
              {`${variant} ${tone}`}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Badge {...args} size="sm" />
      <Badge {...args} size="md" />
    </div>
  ),
}

export const Dark: Story = { ...Variants, globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { children: "חדש" }, globals: { dir: "rtl" } }
export const Czech: Story = { args: { children: "Nové" }, globals: { locale: "cs" } }
