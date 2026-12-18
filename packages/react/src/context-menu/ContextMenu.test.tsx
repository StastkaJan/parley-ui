import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { userEvent as realUserEvent } from "vitest/browser"
import { expectNoAxeViolations } from "../test/axe"
import type { MenuRootProps } from "../menu"
import { ContextMenu } from "."

function Example(props: MenuRootProps) {
  return (
    <ContextMenu.Root {...props}>
      <ContextMenu.Trigger
        className="mine"
        data-testid="area"
        tabIndex={0}
        role="group"
        aria-labelledby="hint"
        style={{ inlineSize: "20rem", blockSize: "10rem" }}
      >
        <p id="hint">Canvas</p>
      </ContextMenu.Trigger>
      <ContextMenu.Content data-testid="content">
        <ContextMenu.Item value="copy">Copy</ContextMenu.Item>
        <ContextMenu.Item value="paste">Paste</ContextMenu.Item>
        <ContextMenu.Separator />
        <ContextMenu.Root>
          <ContextMenu.TriggerItem>Arrange</ContextMenu.TriggerItem>
          <ContextMenu.Content data-testid="submenu">
            <ContextMenu.Item value="front">Bring to front</ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Root>
      </ContextMenu.Content>
    </ContextMenu.Root>
  )
}

const area = () => screen.getByTestId("area")
const waitClosed = () => vi.waitFor(() => expect(screen.queryByRole("menu")).toBeNull(), { timeout: 2000 })

async function rightClick(x = 40, y = 30) {
  const box = area().getBoundingClientRect()
  const coords = { clientX: box.left + x, clientY: box.top + y }
  await userEvent.pointer({ keys: "[MouseRight]", target: area(), coords })
  return coords
}

describe("ContextMenu", () => {
  test("closed at start; right-click opens a menu named by the area, just below the pointer, with focus inside", async () => {
    render(<Example />)
    expect(screen.queryByRole("menu")).toBeNull()
    expect(area().dataset.state).toBe("closed")
    const { clientX, clientY } = await rightClick()
    const menu = await screen.findByRole("menu", { name: "Canvas" })
    await vi.waitFor(() => expect(document.activeElement).toBe(menu))
    expect(area().dataset.state).toBe("open")
    await vi.waitFor(() => {
      const box = menu.parentElement!.getBoundingClientRect()
      expect(Math.abs(box.left - clientX)).toBeLessThanOrEqual(8)
      expect(box.top - clientY).toBeGreaterThanOrEqual(0)
      expect(box.top - clientY).toBeLessThanOrEqual(8)
    })
  })

  test("keyboard: arrows, Enter selects and closes, focus returns to the area", async () => {
    const onSelect = vi.fn()
    render(<Example onSelect={onSelect} />)
    area().focus()
    await rightClick()
    const menu = await screen.findByRole("menu")
    await vi.waitFor(() => expect(document.activeElement).toBe(menu))
    expect(menu.getAttribute("aria-activedescendant")).toBeNull()
    await userEvent.keyboard("{ArrowDown}")
    expect(menu.getAttribute("aria-activedescendant")).toBe(screen.getByRole("menuitem", { name: "Copy" }).id)
    await userEvent.keyboard("{ArrowDown}")
    expect(menu.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("menuitem", { name: "Paste" }).id,
    )
    await userEvent.keyboard("{Enter}")
    await waitClosed()
    expect(onSelect).toHaveBeenCalledWith("paste")
    await vi.waitFor(() => expect(document.activeElement).toBe(area()))
  })

  test("keyboard: Shift+F10 on the focused area opens it; Escape and Tab close and return focus", async () => {
    render(<Example />)
    area().focus()
    await realUserEvent.keyboard("{Shift>}{F10}{/Shift}")
    const menu = await screen.findByRole("menu")
    await vi.waitFor(() => expect(document.activeElement).toBe(menu))
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    await vi.waitFor(() => expect(document.activeElement).toBe(area()))
    await realUserEvent.keyboard("{Shift>}{F10}{/Shift}")
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menu")))
    await userEvent.tab()
    await waitClosed()
    await vi.waitFor(() => expect(document.activeElement).toBe(area()))
  })

  test("submenu: ArrowRight opens it, ArrowLeft returns", async () => {
    render(<Example />)
    await rightClick()
    const menu = await screen.findByRole("menu")
    await vi.waitFor(() => expect(document.activeElement).toBe(menu))
    await userEvent.keyboard("{End}{ArrowRight}")
    const sub = await screen.findByTestId("submenu")
    await vi.waitFor(() => expect(document.activeElement).toBe(sub))
    await userEvent.keyboard("{ArrowLeft}")
    await vi.waitFor(() => expect(document.activeElement).toBe(menu))
  })

  test("touch: a long press opens it", async () => {
    render(<Example />)
    await userEvent.pointer({ keys: "[TouchA>]", target: area() })
    expect(screen.queryByRole("menu")).toBeNull()
    expect(await screen.findByRole("menu", {}, { timeout: 2000 })).toBeTruthy()
    await userEvent.pointer({ keys: "[/TouchA]", target: area() })
  })

  test("outside click closes it", async () => {
    render(
      <>
        <Example />
        <button type="button">After</button>
      </>,
    )
    await rightClick()
    await screen.findByRole("menu")
    await userEvent.click(screen.getByRole("button", { name: "After" }))
    await waitClosed()
  })

  test("controlled", async () => {
    const onOpenChange = vi.fn()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <Example
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next)
            setOpen(next)
          }}
        />
      )
    }
    render(<Controlled />)
    await rightClick()
    expect(await screen.findByRole("menu")).toBeTruthy()
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  test("pass-through: className, rest props and ref on the trigger area; handlers merged", async () => {
    const ref = { current: null as HTMLDivElement | null }
    const onContextMenu = vi.fn()
    render(
      <ContextMenu.Root>
        <ContextMenu.Trigger ref={ref} className="mine" data-x="1" onContextMenu={onContextMenu}>
          Area
        </ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item value="copy">Copy</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>,
    )
    const el = screen.getByText("Area")
    expect(ref.current).toBe(el)
    expect(el.className).toBe("parley-context-menu-trigger mine")
    expect(el.dataset.x).toBe("1")
    expect(el.dataset.scope).toBe("menu")
    expect(el.dataset.part).toBe("context-trigger")
    await userEvent.pointer({ keys: "[MouseRight]", target: el })
    expect(onContextMenu).toHaveBeenCalled()
    expect(await screen.findByRole("menu")).toBeTruthy()
  })

  test("parts outside ContextMenu.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<ContextMenu.Trigger>x</ContextMenu.Trigger>)).toThrow(
      "ContextMenu.Trigger must be used inside ContextMenu.Root",
    )
    expect(() => render(<ContextMenu.Content />)).toThrow(
      "Menu.Content must be used inside Menu.Root or ContextMenu.Root",
    )
    error.mockRestore()
  })

  test("axe: closed and open", async () => {
    render(<Example />)
    await expectNoAxeViolations()
    await rightClick()
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menu")))
    await expectNoAxeViolations()
  })
})
