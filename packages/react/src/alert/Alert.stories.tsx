import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Button } from "../button"
import { Alert } from "."

const meta = {
  title: "Feedback/Alert",
  id: "components-alert",
  component: Alert.Root,
  args: { tone: "info" },
  render: (args) => (
    <Alert.Root {...args} style={{ maxInlineSize: "32rem" }}>
      <Alert.Title>Your trial ends in 3 days</Alert.Title>
      <Alert.Description>
        Add billing details to keep your team&apos;s inboxes. <a href="#billing">Go to billing</a>
      </Alert.Description>
    </Alert.Root>
  ),
} satisfies Meta<typeof Alert.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}
export const Success: Story = { args: { tone: "success" } }
export const Warning: Story = { args: { tone: "warning" } }
export const Danger: Story = { args: { tone: "danger" } }
export const TitleOnly: Story = {
  render: (args) => (
    <Alert.Root {...args} tone="success" style={{ maxInlineSize: "32rem" }}>
      <Alert.Title>Changes saved</Alert.Title>
    </Alert.Root>
  ),
}
export const Dynamic: Story = {
  render: function Render() {
    const [shown, setShown] = useState(false)
    return (
      <div style={{ display: "grid", gap: "0.75rem", maxInlineSize: "32rem", justifyItems: "start" }}>
        <Button onClick={() => setShown(true)}>Save</Button>
        <div role="status">
          {shown && (
            <Alert.Root tone="success">
              <Alert.Title>Changes saved</Alert.Title>
            </Alert.Root>
          )}
        </div>
      </div>
    )
  },
}
export const Dark: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", maxInlineSize: "32rem" }}>
      {(["info", "success", "warning", "danger"] as const).map((tone) => (
        <Alert.Root key={tone} {...args} tone={tone}>
          <Alert.Title>{`Tone ${tone}`}</Alert.Title>
          <Alert.Description>Message text.</Alert.Description>
        </Alert.Root>
      ))}
    </div>
  ),
  globals: { scheme: "dark" },
}
export const RightToLeft: Story = { args: { tone: "warning" }, globals: { dir: "rtl" } }
export const Czech: Story = { args: { tone: "danger" }, globals: { locale: "cs" } }
