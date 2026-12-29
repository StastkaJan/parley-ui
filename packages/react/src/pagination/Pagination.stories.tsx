import type { Meta, StoryObj } from "@storybook/react-vite"
import { Pagination } from "."

const meta = {
  title: "Navigation/Pagination",
  id: "components-pagination",
  component: Pagination,
  args: { count: 200, pageSize: 10 },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const MiddlePage: Story = { args: { defaultPage: 10 } }
export const LastPage: Story = { args: { defaultPage: 20 } }
export const FewPages: Story = { args: { count: 30 } }
export const Links: Story = { args: { page: 3, getHref: (page) => `?page=${page}` } }
export const Dark: Story = { args: { defaultPage: 10 }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { args: { defaultPage: 10 }, globals: { dir: "rtl" } }
export const Czech: Story = { args: { defaultPage: 10 }, globals: { locale: "cs" } }
