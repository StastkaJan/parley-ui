import type { Meta, StoryObj } from "@storybook/react-vite"
import { Spinner } from "../spinner"
import { Skeleton } from "."

const meta = {
  title: "Feedback/Skeleton",
  id: "components-skeleton",
  component: Skeleton,
  render: (args) => <Skeleton {...args} style={{ maxInlineSize: "20rem" }} />,
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Text: Story = {}
export const Rect: Story = { args: { shape: "rect" } }
export const Circle: Story = { args: { shape: "circle" } }
export const LoadingCard: Story = {
  render: () => (
    <section
      aria-busy="true"
      aria-label="Message"
      style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "0.75rem", maxInlineSize: "24rem" }}
    >
      <Skeleton shape="circle" />
      <div style={{ display: "grid", gap: "0.5rem" }}>
        <Skeleton style={{ inlineSize: "40%" }} />
        <Skeleton />
        <Skeleton style={{ inlineSize: "80%" }} />
        <Spinner size="sm" label="Loading message" />
      </div>
    </section>
  ),
}
export const Dark: Story = { ...LoadingCard, globals: { scheme: "dark" } }
export const RightToLeft: Story = { ...LoadingCard, globals: { dir: "rtl" } }
