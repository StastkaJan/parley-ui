import type { Meta, StoryObj } from "@storybook/react-vite"
import { Meter } from "."

const meta = {
  title: "Data display/Meter",
  id: "components-meter",
  component: Meter,
  args: { label: "Storage used", value: 40, showValue: true },
  render: (args) => (
    <div style={{ inlineSize: "20rem" }}>
      <Meter {...args} />
    </div>
  ),
} satisfies Meta<typeof Meter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", inlineSize: "20rem" }}>
      <Meter {...args} label="Storage used: fine" value={40} low={60} high={85} optimum={0} />
      <Meter {...args} label="Storage used: filling up" value={70} low={60} high={85} optimum={0} />
      <Meter {...args} label="Storage used: almost full" value={95} low={60} high={85} optimum={0} />
    </div>
  ),
}
export const CustomText: Story = {
  args: { value: 7, max: 10, formatValue: (value, _min, max) => `${value} of ${max} GB` },
}
export const Dark: Story = {
  args: { value: 70, low: 60, high: 85, optimum: 0 },
  globals: { scheme: "dark" },
}
export const RightToLeft: Story = { args: { value: 60 }, globals: { dir: "rtl" } }
export const Czech: Story = { args: { label: "Využité místo" }, globals: { locale: "cs" } }
