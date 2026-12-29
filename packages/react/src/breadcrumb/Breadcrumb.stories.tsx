import type { Meta, StoryObj } from "@storybook/react-vite"
import { Breadcrumb } from "."

const meta = {
  title: "Navigation/Breadcrumb",
  id: "components-breadcrumb",
  component: Breadcrumb.Root,
  render: (args) => (
    <Breadcrumb.Root {...args}>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#settings">Settings</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#profile" current>
          Profile
        </Breadcrumb.Link>
      </Breadcrumb.Item>
    </Breadcrumb.Root>
  ),
} satisfies Meta<typeof Breadcrumb.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Dark: Story = { globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
export const Czech: Story = { globals: { locale: "cs" } }
