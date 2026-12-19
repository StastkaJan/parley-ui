import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test, vi } from "vitest"
import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { usePresence } from "./usePresence"

const css = `
@keyframes parley-test-out { to { opacity: 0 } }
.probe[data-state="closed"] { animation: parley-test-out 200ms linear forwards; }
`

function Probe({ onExitComplete }: { onExitComplete?: () => void }) {
  const [open, setOpen] = useState(true)
  const p = usePresence({ present: open, onExitComplete })
  return (
    <>
      <style>{css}</style>
      <button type="button" onClick={() => setOpen(false)}>
        close
      </button>
      {p.mounted && (
        <div {...p.props} className="probe" data-state={open ? "open" : "closed"} data-testid="content" />
      )}
    </>
  )
}

describe("usePresence (motion proof)", () => {
  test("stays mounted during the exit keyframes, unmounts after animationend", async () => {
    const onExitComplete = vi.fn()
    render(<Probe onExitComplete={onExitComplete} />)
    await userEvent.click(screen.getByRole("button"))
    const content = screen.getByTestId("content")
    expect(content.dataset.state).toBe("closed")
    expect(getComputedStyle(content).animationName).toBe("parley-test-out")
    await vi.waitFor(() => expect(screen.queryByTestId("content")).toBeNull(), { timeout: 2000 })
    expect(onExitComplete).toHaveBeenCalledOnce()
  })

  test("keepMounted keeps the closed content in the DOM, hidden", async () => {
    function Kept() {
      const [open, setOpen] = useState(true)
      const p = usePresence({ present: open, keepMounted: true })
      return (
        <>
          <button type="button" onClick={() => setOpen(false)}>
            close
          </button>
          {p.mounted && <div {...p.props} data-testid="content" />}
        </>
      )
    }
    render(<Kept />)
    expect(screen.getByTestId("content").hidden).toBe(false)
    await userEvent.click(screen.getByRole("button"))
    await vi.waitFor(() => expect(screen.getByTestId("content").hidden).toBe(true))
  })

  test("unmounts at once when there is no exit animation", async () => {
    function Plain() {
      const [open, setOpen] = useState(true)
      const p = usePresence({ present: open })
      return (
        <>
          <button type="button" onClick={() => setOpen(false)}>
            close
          </button>
          {p.mounted && <div {...p.props} data-testid="content" />}
        </>
      )
    }
    render(<Plain />)
    await userEvent.click(screen.getByRole("button"))
    await vi.waitFor(() => expect(screen.queryByTestId("content")).toBeNull(), { timeout: 200 })
  })
})

function ZagDialog() {
  const service = useMachine(dialog.machine, { id: useId() })
  const api = dialog.connect(service, normalizeProps)
  const content = usePresence({ present: api.open })
  return (
    <>
      <style>{css.replaceAll(".probe", "[data-part=content]")}</style>
      <button {...api.getTriggerProps()}>open</button>
      {content.mounted && (
        <div {...api.getContentProps()} {...content.props} data-testid="content">
          <h2 {...api.getTitleProps()}>Title</h2>
          <button {...api.getCloseTriggerProps()}>close</button>
        </div>
      )}
    </>
  )
}

test("motion proof with the Zag dialog machine: visible during exit, focus back on the trigger", async () => {
  render(<ZagDialog />)
  const trigger = screen.getByRole("button", { name: "open" })
  await userEvent.click(trigger)
  await vi.waitFor(() => expect(screen.getByRole("button", { name: "close" })).toBe(document.activeElement))
  await userEvent.keyboard("{Escape}")
  const content = screen.getByTestId("content")
  expect(content.dataset.state).toBe("closed")
  expect(content.hidden).toBe(false)
  expect(getComputedStyle(content).animationName).toBe("parley-test-out")
  await vi.waitFor(() => expect(screen.queryByTestId("content")).toBeNull(), { timeout: 2000 })
  await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
})
