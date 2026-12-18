import type { Meta, StoryObj } from "@storybook/react-vite"
import { useEffect } from "react"
import { Button } from "../button"
import { createToaster, Toaster } from "."

const toaster = createToaster()

function Demo({ shown = false }: { shown?: boolean }) {
  useEffect(() => {
    if (!shown) return
    toaster.create({
      title: "Saved",
      description: "Your changes are stored.",
      type: "success",
      duration: Infinity,
    })
    toaster.create({
      title: "Message deleted",
      action: { label: "Undo", onClick: () => {} },
      duration: Infinity,
    })
    return () => toaster.remove()
  }, [shown])
  return (
    <>
      <Button onClick={() => toaster.success({ title: "Saved", description: "Your changes are stored." })}>
        Save
      </Button>{" "}
      <Button
        tone="danger"
        onClick={() => toaster.error({ title: "Upload failed", description: "Try again later." })}
      >
        Upload
      </Button>{" "}
      <Button
        variant="outline"
        onClick={() =>
          toaster.create({ title: "Message deleted", action: { label: "Undo", onClick: () => {} } })
        }
      >
        Delete
      </Button>
      <Toaster toaster={toaster} />
    </>
  )
}

const meta = {
  title: "Components/Toast",
  component: Toaster,
  args: { toaster },
  render: () => <Demo />,
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Shown: Story = { render: () => <Demo shown /> }
export const ShownDark: Story = { render: () => <Demo shown />, globals: { scheme: "dark" } }
