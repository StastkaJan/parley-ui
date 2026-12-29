import type { Meta, StoryObj } from "@storybook/react-vite"
import { Kbd } from "."

const meta = {
  title: "Data display/Kbd",
  id: "components-kbd",
  component: Kbd,
  args: { children: "Esc" },
} satisfies Meta<typeof Kbd>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Small: Story = { args: { size: "sm" } }

export const Shortcut: Story = {
  render: (args) => (
    <p>
      {"Press "}
      <Kbd {...args}>
        <Kbd {...args}>Ctrl</Kbd>+<Kbd {...args}>K</Kbd>
      </Kbd>
      {" to search."}
    </p>
  ),
}

export const Dark: Story = { ...Shortcut, globals: { scheme: "dark" } }
export const RightToLeft: Story = { ...Shortcut, globals: { dir: "rtl" } }
