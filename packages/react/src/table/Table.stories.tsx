import type { Meta, StoryObj } from "@storybook/react-vite"
import { Table } from "."

const rows = [
  ["Acme", "2026-01-05", "Paid", "1,200.00"],
  ["Globex", "2026-02-10", "Open", "80.50"],
  ["Initech", "2026-02-28", "Overdue", "3,410.00"],
  ["Umbrella", "2026-03-15", "Open", "625.25"],
  ["Hooli", "2026-04-01", "Paid", "19.99"],
  ["Stark", "2026-04-20", "Open", "12,000.00"],
]

const meta = {
  title: "Data display/Table",
  id: "components-table",
  component: Table.Root,
  args: { density: "comfortable", striped: false, stickyHeader: false },
  render: (args) => (
    <Table.Root {...args}>
      <Table.Caption>Invoices</Table.Caption>
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>Client</Table.HeaderCell>
          <Table.HeaderCell aria-sort="ascending">Due</Table.HeaderCell>
          <Table.HeaderCell>Status</Table.HeaderCell>
          <Table.HeaderCell numeric>Amount</Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {rows.map(([client, due, status, amount]) => (
          <Table.Row key={client}>
            <Table.HeaderCell>{client}</Table.HeaderCell>
            <Table.Cell>{due}</Table.Cell>
            <Table.Cell>{status}</Table.Cell>
            <Table.Cell numeric>{amount}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
      <Table.Footer>
        <Table.Row>
          <Table.HeaderCell colSpan={3}>Total</Table.HeaderCell>
          <Table.Cell numeric>17,335.74</Table.Cell>
        </Table.Row>
      </Table.Footer>
    </Table.Root>
  ),
} satisfies Meta<typeof Table.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Striped: Story = { args: { striped: true } }
export const Compact: Story = { args: { density: "compact" } }
export const StickyHeader: Story = { args: { stickyHeader: true, style: { maxBlockSize: "12rem" } } }
export const Overflowing: Story = { args: { style: { maxInlineSize: "16rem" } } }
export const Dark: Story = { args: { striped: true }, globals: { scheme: "dark" } }
export const RightToLeft: Story = { globals: { dir: "rtl" } }
