import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "../button"
import { ScrollArea } from "."

const lines = (n: number) =>
  Array.from({ length: n }, (_, i) => <p key={i} style={{ margin: "0 0 0.5rem" }}>{`Step ${i + 1}: done`}</p>)

const meta = {
  title: "Layout/ScrollArea",
  id: "components-scrollarea",
  component: ScrollArea,
  args: { "aria-label": "Build log", style: { blockSize: "12rem", inlineSize: "20rem" } },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <Button variant="outline" tone="neutral">
        Before
      </Button>
      <ScrollArea {...args}>{lines(30)}</ScrollArea>
      <Button variant="outline" tone="neutral">
        After
      </Button>
    </div>
  ),
} satisfies Meta<typeof ScrollArea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const NoOverflow: Story = {
  render: (args) => <ScrollArea {...args}>{lines(2)}</ScrollArea>,
}
export const BothAxes: Story = {
  args: { "aria-label": "Wide table" },
  render: (args) => (
    <ScrollArea {...args}>
      <div style={{ inlineSize: "48rem" }}>{lines(30)}</div>
    </ScrollArea>
  ),
}
export const Dark: Story = { globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
export const Czech: Story = { args: { "aria-label": "Záznam sestavení" }, globals: { locale: "cs" } }
