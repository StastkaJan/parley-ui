import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { ToggleGroup } from "."

const meta = {
  title: "Actions/ToggleGroup",
  id: "components-togglegroup",
  component: ToggleGroup.Root,
  args: { "aria-label": "Text alignment" },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Button variant="outline" tone="neutral">
        Before
      </Button>
      <ToggleGroup.Root {...args}>
        <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
        <ToggleGroup.Item value="center">Center</ToggleGroup.Item>
        <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
      </ToggleGroup.Root>
      <Button variant="outline" tone="neutral">
        After
      </Button>
    </div>
  ),
} satisfies Meta<typeof ToggleGroup.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Selected: Story = { args: { defaultValue: ["center"] } }
export const Ghost: Story = { args: { variant: "ghost", defaultValue: ["center"] } }
export const Vertical: Story = { args: { orientation: "vertical", defaultValue: ["left"] } }
export const Disabled: Story = { args: { disabled: true, defaultValue: ["left"] } }

export const Multiple: Story = {
  args: { "aria-label": "Text style", multiple: true, defaultValue: ["bold", "underline"] },
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
      <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
      <ToggleGroup.Item value="underline">Underline</ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
}

export const DisabledItem: Story = {
  render: (args) => (
    <ToggleGroup.Root {...args}>
      <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
      <ToggleGroup.Item value="center" disabled>
        Center
      </ToggleGroup.Item>
      <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
    </ToggleGroup.Root>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <ToggleGroup.Root key={size} {...args} aria-label={`Alignment ${size}`} size={size}>
          <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
          <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
        </ToggleGroup.Root>
      ))}
    </div>
  ),
}

export const Dark: Story = { args: { defaultValue: ["center"] }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { defaultValue: ["left"] }, globals: { dir: "rtl" } }
export const Czech: Story = { args: { "aria-label": "Zarovnání textu" }, globals: { locale: "cs" } }
