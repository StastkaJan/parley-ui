import type { Meta, StoryObj } from "@storybook/react-vite"
import { ContextMenu } from "."

const area = {
  display: "grid",
  placeItems: "center",
  inlineSize: "24rem",
  blockSize: "12rem",
  margin: "2rem",
  border: "1px dashed currentColor",
}

const openAtCenter: Story["play"] = async ({ canvasElement }) => {
  const el = canvasElement.querySelector<HTMLElement>("[data-part='context-trigger']")!
  const box = el.getBoundingClientRect()
  const init = { bubbles: true, cancelable: true, clientX: box.left + 32, clientY: box.top + 32 }
  el.dispatchEvent(new MouseEvent("contextmenu", init))
}

const meta = {
  title: "Overlays/ContextMenu",
  id: "components-contextmenu",
  component: ContextMenu.Root,
  render: (args) => (
    <ContextMenu.Root {...args}>
      <ContextMenu.Trigger style={area} tabIndex={0} role="group" aria-labelledby="context-hint">
        <p id="context-hint">Right-click here, long-press, or focus and press Shift+F10</p>
      </ContextMenu.Trigger>
      <ContextMenu.Content>
        <ContextMenu.Item value="cut">Cut</ContextMenu.Item>
        <ContextMenu.Item value="copy">Copy</ContextMenu.Item>
        <ContextMenu.Item value="paste" disabled>
          Paste
        </ContextMenu.Item>
        <ContextMenu.Separator />
        <ContextMenu.Root>
          <ContextMenu.TriggerItem>Arrange</ContextMenu.TriggerItem>
          <ContextMenu.Content>
            <ContextMenu.Item value="front">Bring to front</ContextMenu.Item>
            <ContextMenu.Item value="back">Send to back</ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Root>
        <ContextMenu.Separator />
        <ContextMenu.Item value="delete" tone="danger">
          Delete
        </ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  ),
} satisfies Meta<typeof ContextMenu.Root>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Open: Story = { play: openAtCenter }
export const OpenDark: Story = { play: openAtCenter, globals: { scheme: "dark" } }
export const OpenRightToLeft: Story = { play: openAtCenter, globals: { dir: "rtl" } }
export const WithSubmenu: Story = {
  play: async (context) => {
    await openAtCenter(context)
    await new Promise(requestAnimationFrame)
    const item = document.querySelector<HTMLElement>("[data-part='trigger-item']")!
    item.click()
  },
}
export const CheckboxAndRadio: Story = {
  args: { closeOnSelect: false },
  play: openAtCenter,
  render: (args) => (
    <ContextMenu.Root {...args}>
      <ContextMenu.Trigger style={area} tabIndex={0} role="group" aria-labelledby="context-hint">
        <p id="context-hint">Right-click here</p>
      </ContextMenu.Trigger>
      <ContextMenu.Content>
        <ContextMenu.CheckboxItem value="rulers" defaultChecked>
          Rulers
        </ContextMenu.CheckboxItem>
        <ContextMenu.CheckboxItem value="guides">Guides</ContextMenu.CheckboxItem>
        <ContextMenu.Separator />
        <ContextMenu.RadioGroup defaultValue="100">
          <ContextMenu.GroupLabel>Zoom</ContextMenu.GroupLabel>
          <ContextMenu.RadioItem value="50">50%</ContextMenu.RadioItem>
          <ContextMenu.RadioItem value="100">100%</ContextMenu.RadioItem>
          <ContextMenu.RadioItem value="200">200%</ContextMenu.RadioItem>
        </ContextMenu.RadioGroup>
      </ContextMenu.Content>
    </ContextMenu.Root>
  ),
}
