import type { Meta, StoryObj } from "@storybook/react-vite"
import { VisuallyHidden } from "."

const meta = {
  title: "Utilities/VisuallyHidden",
  id: "components-visuallyhidden",
  component: VisuallyHidden,
  args: { children: "Close" },
  render: (args) => (
    <button
      type="button"
      style={{ display: "inline-grid", placeItems: "center", inlineSize: "2.5rem", blockSize: "2.5rem" }}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" />
      </svg>
      <VisuallyHidden {...args} />
    </button>
  ),
} satisfies Meta<typeof VisuallyHidden>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Czech: Story = { args: { children: "Zavřít" }, globals: { locale: "cs" } }
