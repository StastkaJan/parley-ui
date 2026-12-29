import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { userEvent as realUserEvent } from "vitest/browser"
import { Dialog } from "../dialog"
import { ParleyProvider } from "../provider"
import { expectNoAxeViolations } from "../test/axe"
import { Menu, type MenuRootProps } from "."

function Example({ onItemSelect = () => {}, ...props }: MenuRootProps & { onItemSelect?: () => void }) {
  return (
    <>
      <button type="button">Before</button>
      <Menu.Root {...props}>
        <Menu.Trigger variant="outline">Actions</Menu.Trigger>
        <Menu.Content className="mine" data-testid="content">
          <Menu.Item value="copy" onSelect={onItemSelect}>
            Copy
          </Menu.Item>
          <Menu.Item value="cut" disabled>
            Cut
          </Menu.Item>
          <Menu.Item value="duplicate">Duplicate</Menu.Item>
          <Menu.Separator />
          <Menu.Item value="delete" tone="danger">
            Delete
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <button type="button">After</button>
    </>
  )
}

function Nested(props: MenuRootProps) {
  return (
    <Menu.Root {...props}>
      <Menu.Trigger>File</Menu.Trigger>
      <Menu.Content>
        <Menu.Item value="new">New</Menu.Item>
        <Menu.Root>
          <Menu.TriggerItem>Share</Menu.TriggerItem>
          <Menu.Content data-testid="submenu">
            <Menu.Item value="email">Email</Menu.Item>
            <Menu.Item value="link">Copy link</Menu.Item>
          </Menu.Content>
        </Menu.Root>
      </Menu.Content>
    </Menu.Root>
  )
}

const trigger = (name = "Actions") => screen.getByRole("button", { name })
const menuEl = (name = "Actions") => screen.getByRole("menu", { name })
const item = (name: string) =>
  screen.queryByRole("menuitemcheckbox", { name }) ??
  screen.queryByRole("menuitemradio", { name }) ??
  screen.getByRole("menuitem", { name })
const highlighted = (menu = menuEl()) => menu.getAttribute("aria-activedescendant")
const waitClosed = (name = "Actions") =>
  vi.waitFor(() => expect(screen.queryByRole("menu", { name })).toBeNull(), { timeout: 2000 })

async function openWith(key: string, name = "Actions") {
  trigger(name).focus()
  await userEvent.keyboard(key)
  const menu = await screen.findByRole("menu", { name })
  await vi.waitFor(() => expect(document.activeElement).toBe(menu))
  return menu
}

describe("Menu", () => {
  test("closed at start; the trigger is a menu button and opens a named menu of menuitems", async () => {
    render(<Example />)
    expect(screen.queryByRole("menu")).toBeNull()
    expect(trigger().getAttribute("aria-haspopup")).toBe("menu")
    expect(trigger().getAttribute("aria-expanded")).toBe("false")
    await userEvent.click(trigger())
    expect(await screen.findByRole("menu", { name: "Actions" })).toBeTruthy()
    expect(trigger().getAttribute("aria-expanded")).toBe("true")
    expect(trigger().getAttribute("aria-controls")).toBe(menuEl().id)
    expect(screen.getAllByRole("menuitem").map((el) => el.textContent)).toEqual([
      "Copy",
      "Cut",
      "Duplicate",
      "Delete",
    ])
    expect(item("Cut").getAttribute("aria-disabled")).toBe("true")
    expect(screen.getByRole("separator")).toBeTruthy()
  })

  test("keyboard: Enter opens on the first item; arrows skip disabled and stop at the ends; Home/End", async () => {
    render(<Example />)
    const menu = await openWith("{Enter}")
    await vi.waitFor(() => expect(highlighted(menu)).toBe(item("Copy").id))
    expect(item("Copy").hasAttribute("data-highlighted")).toBe(true)
    await userEvent.keyboard("{ArrowDown}")
    expect(highlighted(menu)).toBe(item("Duplicate").id)
    await userEvent.keyboard("{ArrowDown}")
    expect(highlighted(menu)).toBe(item("Delete").id)
    await userEvent.keyboard("{ArrowDown}")
    expect(highlighted(menu)).toBe(item("Delete").id)
    await userEvent.keyboard("{ArrowUp}")
    expect(highlighted(menu)).toBe(item("Duplicate").id)
    await userEvent.keyboard("{Home}")
    expect(highlighted(menu)).toBe(item("Copy").id)
    await userEvent.keyboard("{End}")
    expect(highlighted(menu)).toBe(item("Delete").id)
    expect(document.activeElement).toBe(menu)
  })

  test("keyboard: Space and ArrowDown open on the first item, ArrowUp on the last", async () => {
    render(<Example />)
    for (const [key, first] of [
      ["{ }", "Copy"],
      ["{ArrowDown}", "Copy"],
      ["{ArrowUp}", "Delete"],
    ] as const) {
      const menu = await openWith(key)
      await vi.waitFor(() => expect(highlighted(menu)).toBe(item(first).id))
      await userEvent.keyboard("{Escape}")
      await waitClosed()
      expect(document.activeElement).toBe(trigger())
    }
  })

  test("keyboard: loopFocus wraps the arrows", async () => {
    render(<Example loopFocus />)
    const menu = await openWith("{ArrowUp}")
    await vi.waitFor(() => expect(highlighted(menu)).toBe(item("Delete").id))
    await userEvent.keyboard("{ArrowDown}")
    expect(highlighted(menu)).toBe(item("Copy").id)
    await userEvent.keyboard("{ArrowUp}")
    expect(highlighted(menu)).toBe(item("Delete").id)
  })

  test("keyboard: typeahead by first letters", async () => {
    render(<Example />)
    const menu = await openWith("{Enter}")
    await vi.waitFor(() => expect(highlighted(menu)).toBe(item("Copy").id))
    await userEvent.keyboard("d")
    expect(highlighted(menu)).toBe(item("Duplicate").id)
    await userEvent.keyboard("d")
    expect(highlighted(menu)).toBe(item("Delete").id)
  })

  test("keyboard: Enter selects, closes and returns focus; Escape and Tab close", async () => {
    const onSelect = vi.fn()
    const onItemSelect = vi.fn()
    render(<Example onSelect={onSelect} onItemSelect={onItemSelect} />)
    const menu = await openWith("{Enter}")
    await vi.waitFor(() => expect(highlighted(menu)).toBe(item("Copy").id))
    await userEvent.keyboard("{Enter}")
    await waitClosed()
    expect(onSelect).toHaveBeenCalledWith("copy")
    expect(onItemSelect).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(trigger())
    expect(trigger().getAttribute("aria-expanded")).toBe("false")

    await openWith("{Enter}")
    await userEvent.keyboard("{ArrowDown}{ }")
    await waitClosed()
    expect(onSelect).toHaveBeenLastCalledWith("duplicate")

    await openWith("{Enter}")
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(document.activeElement).toBe(trigger())

    await openWith("{Enter}")
    await userEvent.tab()
    await waitClosed()
    expect(document.activeElement).toBe(trigger())
  })

  test("pointer: clicking an item selects it; a disabled item does nothing; outside click closes", async () => {
    const onSelect = vi.fn()
    render(<Example onSelect={onSelect} />)
    await userEvent.click(trigger())
    await userEvent.click(await screen.findByRole("menuitem", { name: "Cut" }))
    expect(onSelect).not.toHaveBeenCalled()
    expect(menuEl()).toBeTruthy()
    await userEvent.click(item("Delete"))
    await waitClosed()
    expect(onSelect).toHaveBeenCalledWith("delete")
    await userEvent.click(trigger())
    await screen.findByRole("menu")
    await userEvent.click(screen.getByRole("button", { name: "After" }))
    await waitClosed()
  })

  test("closeOnSelect={false} keeps the menu open", async () => {
    render(<Example closeOnSelect={false} />)
    await openWith("{Enter}")
    await userEvent.keyboard("{Enter}")
    expect(menuEl()).toBeTruthy()
  })

  test("submenu: ArrowRight and Enter open it on its first item, ArrowLeft closes it back to the parent", async () => {
    render(<Nested />)
    const parent = await openWith("{Enter}", "File")
    const share = item("Share")
    expect(share.getAttribute("aria-haspopup")).toBe("menu")
    expect(share.getAttribute("aria-expanded")).toBe("false")
    await userEvent.keyboard("{ArrowDown}")
    expect(highlighted(parent)).toBe(share.id)
    await userEvent.keyboard("{ArrowRight}")
    const sub = await screen.findByTestId("submenu")
    await vi.waitFor(() => expect(document.activeElement).toBe(sub))
    await vi.waitFor(() => expect(highlighted(sub)).toBe(item("Email").id))
    expect(share.getAttribute("aria-expanded")).toBe("true")
    expect(sub.getAttribute("aria-labelledby")).toBe(share.id)
    await userEvent.keyboard("{ArrowDown}")
    expect(highlighted(sub)).toBe(item("Copy link").id)
    await userEvent.keyboard("{ArrowLeft}")
    await vi.waitFor(() => expect(screen.queryByTestId("submenu")).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(parent))
    expect(highlighted(parent)).toBe(share.id)
    await userEvent.keyboard("{Enter}")
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByTestId("submenu")))
    await userEvent.keyboard("{Escape}")
    await waitClosed("File")
    expect(document.activeElement).toBe(trigger("File"))
  })

  test("submenu: selecting an item in it closes the whole menu", async () => {
    const onSelect = vi.fn()
    render(<Nested onSelect={onSelect} />)
    await openWith("{Enter}", "File")
    await userEvent.keyboard("{ArrowDown}{ArrowRight}")
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByTestId("submenu")))
    await userEvent.keyboard("{Enter}")
    await waitClosed("File")
    expect(document.activeElement).toBe(trigger("File"))
  })

  test("submenu: Tab closes the whole menu and returns focus to the trigger", async () => {
    render(<Nested />)
    await openWith("{Enter}", "File")
    await userEvent.keyboard("{ArrowDown}{ArrowRight}")
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByTestId("submenu")))
    await userEvent.tab()
    await waitClosed("File")
    expect(document.activeElement).toBe(trigger("File"))
  })

  test("submenu: in RTL ArrowLeft opens and ArrowRight closes", async () => {
    render(
      <ParleyProvider dir="rtl">
        <Nested />
      </ParleyProvider>,
    )
    const parent = await openWith("{Enter}", "File")
    await userEvent.keyboard("{ArrowDown}{ArrowRight}")
    expect(screen.queryByTestId("submenu")).toBeNull()
    await userEvent.keyboard("{ArrowLeft}")
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByTestId("submenu")))
    await userEvent.keyboard("{ArrowRight}")
    await vi.waitFor(() => expect(screen.queryByTestId("submenu")).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(parent))
  })

  test("checkbox and radio items toggle aria-checked, controlled and uncontrolled", async () => {
    const onValueChange = vi.fn()
    function Options() {
      const [grid, setGrid] = useState(false)
      return (
        <Menu.Root closeOnSelect={false}>
          <Menu.Trigger>View</Menu.Trigger>
          <Menu.Content>
            <Menu.CheckboxItem value="grid" checked={grid} onCheckedChange={setGrid}>
              Grid
            </Menu.CheckboxItem>
            <Menu.CheckboxItem value="hidden" defaultChecked>
              Hidden files
            </Menu.CheckboxItem>
            <Menu.Separator />
            <Menu.RadioGroup defaultValue="name" onValueChange={onValueChange}>
              <Menu.GroupLabel>Sort by</Menu.GroupLabel>
              <Menu.RadioItem value="name">Name</Menu.RadioItem>
              <Menu.RadioItem value="date">Date</Menu.RadioItem>
            </Menu.RadioGroup>
          </Menu.Content>
        </Menu.Root>
      )
    }
    render(<Options />)
    await openWith("{Enter}", "View")
    const grid = screen.getByRole("menuitemcheckbox", { name: "Grid" })
    const hidden = screen.getByRole("menuitemcheckbox", { name: "Hidden files" })
    const name = screen.getByRole("menuitemradio", { name: "Name" })
    const date = screen.getByRole("menuitemradio", { name: "Date" })
    expect([grid, hidden, name, date].map((el) => el.getAttribute("aria-checked"))).toEqual([
      "false",
      "true",
      "true",
      "false",
    ])
    expect(screen.getByRole("group", { name: "Sort by" })).toBeTruthy()
    await userEvent.keyboard("{Enter}")
    expect(grid.getAttribute("aria-checked")).toBe("true")
    await userEvent.keyboard("{ArrowDown}{ }")
    expect(hidden.getAttribute("aria-checked")).toBe("false")
    await userEvent.keyboard("{End}{Enter}")
    expect(date.getAttribute("aria-checked")).toBe("true")
    expect(name.getAttribute("aria-checked")).toBe("false")
    expect(onValueChange).toHaveBeenCalledWith("date")
  })

  test("Space and Enter on checkbox and radio items toggle them and keep the menu open", async () => {
    render(
      <Menu.Root>
        <Menu.Trigger>View</Menu.Trigger>
        <Menu.Content>
          <Menu.CheckboxItem value="grid">Grid</Menu.CheckboxItem>
          <Menu.RadioGroup defaultValue="name">
            <Menu.GroupLabel>Sort by</Menu.GroupLabel>
            <Menu.RadioItem value="name">Name</Menu.RadioItem>
            <Menu.RadioItem value="date">Date</Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Root>,
    )
    await openWith("{Enter}", "View")
    const grid = screen.getByRole("menuitemcheckbox", { name: "Grid" })
    await userEvent.keyboard("{ }")
    await userEvent.keyboard("{Enter}")
    await userEvent.keyboard("{End}{Enter}")
    await userEvent.keyboard("{ArrowUp}{ }")
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(menuEl("View").dataset.state).toBe("open")
    expect(grid.getAttribute("aria-checked")).toBe("false")
    expect(screen.getByRole("menuitemradio", { name: "Name" }).getAttribute("aria-checked")).toBe("true")
  })

  test("default closeOnSelect: clicking checkbox and radio items toggles them and keeps the menu open", async () => {
    render(
      <Menu.Root>
        <Menu.Trigger>View</Menu.Trigger>
        <Menu.Content>
          <Menu.CheckboxItem value="grid">Grid</Menu.CheckboxItem>
          <Menu.RadioGroup defaultValue="name">
            <Menu.GroupLabel>Sort by</Menu.GroupLabel>
            <Menu.RadioItem value="name">Name</Menu.RadioItem>
            <Menu.RadioItem value="date">Date</Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Root>,
    )
    await userEvent.click(trigger("View"))
    const grid = await screen.findByRole("menuitemcheckbox", { name: "Grid" })
    await userEvent.click(grid)
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Date" }))
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(menuEl("View").dataset.state).toBe("open")
    expect(grid.getAttribute("aria-checked")).toBe("true")
    expect(screen.getByRole("menuitemradio", { name: "Date" }).getAttribute("aria-checked")).toBe("true")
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
    await userEvent.click(trigger())
    expect(await screen.findByRole("menu", { name: "Actions" })).toBeTruthy()
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  test("controlled: stays closed when the state is not updated", async () => {
    const onOpenChange = vi.fn()
    render(<Example open={false} onOpenChange={onOpenChange} />)
    await userEvent.click(trigger())
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(screen.queryByRole("menu")).toBeNull()
  })

  test("layer stack: Escape closes only the menu inside a dialog, then the dialog", async () => {
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Content>
          <Dialog.Title>Settings</Dialog.Title>
          <Example />
        </Dialog.Content>
      </Dialog.Root>,
    )
    await screen.findByRole("dialog", { name: "Settings" })
    await userEvent.click(trigger())
    await vi.waitFor(() => expect(document.activeElement).toBe(menuEl()))
    await userEvent.keyboard("{Escape}")
    await waitClosed()
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeTruthy()
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(screen.queryByRole("dialog", { name: "Settings" })).toBeNull())
  })

  test("pass-through: className, rest props, ref and merged handlers", async () => {
    const contentRef = { current: null as HTMLDivElement | null }
    const itemRef = { current: null as HTMLDivElement | null }
    const onClick = vi.fn()
    const onKeyDown = vi.fn()
    render(
      <Menu.Root defaultOpen>
        <Menu.Trigger>Actions</Menu.Trigger>
        <Menu.Content ref={contentRef} className="mine" data-testid="content" onKeyDown={onKeyDown}>
          <Menu.Item value="copy" ref={itemRef} className="row" data-x="1" onClick={onClick}>
            Copy
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>,
    )
    const content = screen.getByTestId("content")
    expect(content.className).toBe("parley-menu mine")
    expect(content.dataset.scope).toBe("menu")
    expect(content.dataset.part).toBe("content")
    expect(contentRef.current).toBe(content)
    const copy = item("Copy")
    expect(itemRef.current).toBe(copy)
    expect(copy.className).toBe("parley-menu-item row")
    expect(copy.dataset.x).toBe("1")
    expect(copy.dataset.tone).toBe("neutral")
    await vi.waitFor(() => expect(document.activeElement).toBe(content))
    await userEvent.keyboard("{ArrowDown}")
    expect(onKeyDown).toHaveBeenCalled()
    expect(highlighted(content)).toBe(copy.id)
    await userEvent.click(copy)
    expect(onClick).toHaveBeenCalled()
    await waitClosed()
  })

  test("a ref on Content keeps the exit animation (presence still gets the node)", async () => {
    const ref = { current: null as HTMLDivElement | null }
    render(
      <Menu.Root defaultOpen>
        <Menu.Trigger>Actions</Menu.Trigger>
        <Menu.Content ref={ref}>
          <Menu.Item value="copy">Copy</Menu.Item>
        </Menu.Content>
      </Menu.Root>,
    )
    await vi.waitFor(() => expect(document.activeElement).toBe(menuEl()))
    await userEvent.keyboard("{Escape}")
    expect(ref.current?.dataset.state).toBe("closed")
    await waitClosed()
  })

  test("parts outside Menu.Root throw", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Menu.Item value="x">x</Menu.Item>)).toThrow(
      "Menu.Item must be used inside Menu.Root",
    )
    expect(() =>
      render(
        <Menu.Root>
          <Menu.TriggerItem>x</Menu.TriggerItem>
        </Menu.Root>,
      ),
    ).toThrow("Menu.TriggerItem must be used inside a Menu.Root nested in Menu.Content")
    error.mockRestore()
  })

  test("CSS variables: danger text, danger highlight and the normal highlight are set separately", async () => {
    const vars = {
      "--parley-menu-item-color-danger": "rgb(1, 2, 3)",
      "--parley-menu-item-bg-danger": "rgb(4, 5, 6)",
      "--parley-menu-item-bg-highlighted": "rgb(7, 8, 9)",
    }
    const style = document.documentElement.style
    for (const [name, value] of Object.entries(vars)) style.setProperty(name, value)
    try {
      render(<Example defaultOpen />)
      const del = await vi.waitFor(() => item("Delete"))
      expect(getComputedStyle(del).color).toBe("rgb(1, 2, 3)")
      expect(getComputedStyle(del).backgroundColor).toBe("rgba(0, 0, 0, 0)")
      await userEvent.hover(del)
      await vi.waitFor(() => expect(del.hasAttribute("data-highlighted")).toBe(true))
      expect(getComputedStyle(del).backgroundColor).toBe("rgb(4, 5, 6)")
      const copy = item("Copy")
      await userEvent.hover(copy)
      await vi.waitFor(() => expect(copy.hasAttribute("data-highlighted")).toBe(true))
      expect(getComputedStyle(copy).backgroundColor).toBe("rgb(7, 8, 9)")
    } finally {
      for (const name of Object.keys(vars)) style.removeProperty(name)
    }
  })

  test("axe: closed, open, and with an open submenu and options", async () => {
    render(<Nested />)
    await expectNoAxeViolations()
    const parent = await openWith("{Enter}", "File")
    await expectNoAxeViolations()
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(highlighted(parent)).toBe(item("Share").id))
    await userEvent.keyboard("{ArrowRight}")
    const sub = await screen.findByTestId("submenu")
    await vi.waitFor(() => expect(document.activeElement).toBe(sub))
    await expectNoAxeViolations()
  })
})

function ContextExample(props: MenuRootProps) {
  return (
    <Menu.Root {...props}>
      <Menu.ContextTrigger
        className="mine"
        data-testid="area"
        tabIndex={0}
        role="group"
        aria-labelledby="hint"
        style={{ inlineSize: "20rem", blockSize: "10rem" }}
      >
        <p id="hint">Canvas</p>
      </Menu.ContextTrigger>
      <Menu.Content data-testid="content">
        <Menu.Item value="copy">Copy</Menu.Item>
        <Menu.Item value="paste">Paste</Menu.Item>
        <Menu.Separator />
        <Menu.Root>
          <Menu.TriggerItem>Arrange</Menu.TriggerItem>
          <Menu.Content data-testid="submenu">
            <Menu.Item value="front">Bring to front</Menu.Item>
          </Menu.Content>
        </Menu.Root>
      </Menu.Content>
    </Menu.Root>
  )
}

const area = () => screen.getByTestId("area")
const waitContextClosed = () =>
  vi.waitFor(() => expect(screen.queryByRole("menu")).toBeNull(), { timeout: 2000 })

async function rightClick(x = 40, y = 30) {
  const box = area().getBoundingClientRect()
  const coords = { clientX: box.left + x, clientY: box.top + y }
  await userEvent.pointer({ keys: "[MouseRight]", target: area(), coords })
  return coords
}

describe("Menu.ContextTrigger", () => {
  test("closed at start; right-click opens a menu named by the area, just below the pointer, with focus inside", async () => {
    render(<ContextExample />)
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
    render(<ContextExample onSelect={onSelect} />)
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
    await waitContextClosed()
    expect(onSelect).toHaveBeenCalledWith("paste")
    await vi.waitFor(() => expect(document.activeElement).toBe(area()))
  })

  test("keyboard: Shift+F10 on the focused area opens it; Escape and Tab close and return focus", async () => {
    render(<ContextExample />)
    area().focus()
    await realUserEvent.keyboard("{Shift>}{F10}{/Shift}")
    const menu = await screen.findByRole("menu")
    await vi.waitFor(() => expect(document.activeElement).toBe(menu))
    await userEvent.keyboard("{Escape}")
    await waitContextClosed()
    await vi.waitFor(() => expect(document.activeElement).toBe(area()))
    await realUserEvent.keyboard("{Shift>}{F10}{/Shift}")
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menu")))
    await userEvent.tab()
    await waitContextClosed()
    await vi.waitFor(() => expect(document.activeElement).toBe(area()))
  })

  test("submenu: ArrowRight opens it, ArrowLeft returns", async () => {
    render(<ContextExample />)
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
    render(<ContextExample />)
    await userEvent.pointer({ keys: "[TouchA>]", target: area() })
    expect(screen.queryByRole("menu")).toBeNull()
    expect(await screen.findByRole("menu", {}, { timeout: 2000 })).toBeTruthy()
    await userEvent.pointer({ keys: "[/TouchA]", target: area() })
  })

  test("outside click closes it", async () => {
    render(
      <>
        <ContextExample />
        <button type="button">After</button>
      </>,
    )
    await rightClick()
    await screen.findByRole("menu")
    await userEvent.click(screen.getByRole("button", { name: "After" }))
    await waitContextClosed()
  })

  test("controlled", async () => {
    const onOpenChange = vi.fn()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <ContextExample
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
    await waitContextClosed()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  test("pass-through: className, rest props and ref on the trigger area; handlers merged", async () => {
    const ref = { current: null as HTMLDivElement | null }
    const onContextMenu = vi.fn()
    render(
      <Menu.Root>
        <Menu.ContextTrigger ref={ref} className="mine" data-x="1" onContextMenu={onContextMenu}>
          Area
        </Menu.ContextTrigger>
        <Menu.Content>
          <Menu.Item value="copy">Copy</Menu.Item>
        </Menu.Content>
      </Menu.Root>,
    )
    const el = screen.getByText("Area")
    expect(ref.current).toBe(el)
    expect(el.className).toBe("parley-menu-context-trigger mine")
    expect(el.dataset.x).toBe("1")
    expect(el.dataset.scope).toBe("menu")
    expect(el.dataset.part).toBe("context-trigger")
    expect(el.hasAttribute("aria-haspopup")).toBe(false)
    expect(el.hasAttribute("aria-expanded")).toBe(false)
    await userEvent.pointer({ keys: "[MouseRight]", target: el })
    expect(onContextMenu).toHaveBeenCalled()
    expect(await screen.findByRole("menu")).toBeTruthy()
  })

  test("ContextTrigger outside Menu.Root throws", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<Menu.ContextTrigger>x</Menu.ContextTrigger>)).toThrow(
      "Menu.ContextTrigger must be used inside Menu.Root",
    )
    expect(() => render(<Menu.Content />)).toThrow("Menu.Content must be used inside Menu.Root")
    error.mockRestore()
  })

  test("axe: closed and open", async () => {
    render(<ContextExample />)
    await expectNoAxeViolations()
    await rightClick()
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menu")))
    await expectNoAxeViolations()
  })
})
