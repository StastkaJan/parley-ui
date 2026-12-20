import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test, vi } from "vitest"
import { AlertDialog } from "../alert-dialog"
import { Combobox } from "../combobox"
import { ContextMenu } from "../context-menu"
import { Dialog } from "../dialog"
import { Drawer } from "../drawer"
import { HoverCard } from "../hover-card"
import { Menu } from "../menu"
import { Popover } from "../popover"
import { Select } from "../select"
import { createToaster, Toaster } from "../toast"
import { Tooltip } from "../tooltip"
import { ParleyProvider, useLocale, useMessages } from "."
import type { Messages } from "@parley-ui/core/messages"
import tokens from "../../../styles/src/tokens.css?raw"

function Close({ messages }: { messages?: Partial<Messages["common"]> }) {
  const m = useMessages("common", messages)
  return <button type="button">{m.close}</button>
}

function Loading() {
  const m = useMessages("common")
  return <p>{m.loading}</p>
}

function Locale() {
  const { locale, dir } = useLocale()
  return <output>{`${locale} ${dir ?? "-"}`}</output>
}

describe("ParleyProvider", () => {
  test("English without a provider", () => {
    render(<Close />)
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy()
  })

  test("provider overrides English, the prop overrides the provider", () => {
    const { rerender } = render(
      <ParleyProvider messages={{ common: { close: "Zavřít" } }}>
        <Close />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Zavřít" })).toBeTruthy()
    rerender(
      <ParleyProvider messages={{ common: { close: "Zavřít" } }}>
        <Close messages={{ close: "Pryč" }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Pryč" })).toBeTruthy()
  })

  test("nested providers merge, inner wins", () => {
    render(
      <ParleyProvider messages={{ common: { close: "Outer", loading: "Outer loading" } }} locale="cs-CZ">
        <ParleyProvider messages={{ common: { close: "Inner" } }} dir="rtl">
          <Close />
          <Loading />
          <Locale />
        </ParleyProvider>
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Inner" })).toBeTruthy()
    expect(screen.getByText("Outer loading")).toBeTruthy()
    expect(screen.getByRole("status").textContent).toBe("cs-CZ rtl")
  })

  test("theme and dir go on a display: contents wrapper", () => {
    const { container } = render(
      <ParleyProvider theme="acme" dir="rtl">
        <Close />
      </ParleyProvider>,
    )
    const wrapper = container.firstElementChild as HTMLElement
    expect(wrapper.dataset.parleyTheme).toBe("acme")
    expect(wrapper.getAttribute("dir")).toBe("rtl")
    expect(getComputedStyle(wrapper).display).toBe("contents")
  })

  test("without theme or dir the wrapper carries neither attribute", () => {
    const { container } = render(
      <ParleyProvider locale="cs">
        <Close />
      </ParleyProvider>,
    )
    const wrapper = container.firstElementChild as HTMLElement
    expect(wrapper.hasAttribute("data-parley-theme")).toBe(false)
    expect(wrapper.hasAttribute("dir")).toBe(false)
  })

  test("a theme scope inherits page token overrides and the forced colour scheme", ({ onTestFinished }) => {
    document.documentElement.dataset.parleyColorScheme = "dark"
    onTestFinished(() => {
      delete document.documentElement.dataset.parleyColorScheme
    })
    const { container } = render(
      <>
        <style>{`${tokens} :root { --parley-radius-md: 0px; }`}</style>
        <ParleyProvider theme="acme">
          <Close />
        </ParleyProvider>
      </>,
    )
    const inside = getComputedStyle(container.querySelector("button") as HTMLElement)
    expect(inside.colorScheme).toBe("dark")
    expect(inside.getPropertyValue("--parley-radius-md").trim()).toBe("0px")
  })

  test("toggling the theme or dir keeps the children's state", async () => {
    function Count() {
      const [count, setCount] = useState(0)
      return (
        <button type="button" onClick={() => setCount(count + 1)}>
          {`count ${count}`}
        </button>
      )
    }
    function App() {
      const [dark, setDark] = useState(false)
      const [rtl, setRtl] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setDark(!dark)}>
            theme
          </button>
          <button type="button" onClick={() => setRtl(!rtl)}>
            dir
          </button>
          <ParleyProvider {...(dark ? { theme: "dark" } : {})} {...(rtl ? { dir: "rtl" as const } : {})}>
            <Count />
          </ParleyProvider>
        </>
      )
    }
    render(<App />)
    await userEvent.click(screen.getByRole("button", { name: "count 0" }))
    await userEvent.click(screen.getByRole("button", { name: "theme" }))
    expect(screen.getByRole("button", { name: "count 1" })).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "count 1" }))
    await userEvent.click(screen.getByRole("button", { name: "dir" }))
    expect(screen.getByRole("button", { name: "count 2" })).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "theme" }))
    expect(screen.getByRole("button", { name: "count 2" })).toBeTruthy()
  })

  test("an inner provider's undefined message keeps the outer one", () => {
    render(
      <ParleyProvider messages={{ common: { close: "Zavřít" } }}>
        <ParleyProvider messages={{ common: { close: undefined as unknown as string } }}>
          <Close />
        </ParleyProvider>
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Zavřít" })).toBeTruthy()
  })

  test("a dialog portaled out of the wrapper still picks up the provider's theme tokens", async () => {
    const { container } = render(
      <>
        <style>{`[data-parley-theme="acme"] { --parley-color-surface-raised: rgb(1, 2, 3); }`}</style>
        <ParleyProvider theme="acme">
          <ParleyProvider locale="cs">
            <Dialog.Root defaultOpen>
              <Dialog.Content data-testid="content">
                <Dialog.Title>Themed</Dialog.Title>
              </Dialog.Content>
            </Dialog.Root>
          </ParleyProvider>
        </ParleyProvider>
      </>,
    )
    const content = screen.getByTestId("content")
    expect(container.contains(content)).toBe(false)
    await vi.waitFor(() => expect(getComputedStyle(content).backgroundColor).toBe("rgb(1, 2, 3)"))
  })

  test("a select list portaled out of the wrapper picks up the provider's theme tokens", async () => {
    render(
      <>
        <style>{`[data-parley-theme="acme"] { --parley-color-surface-raised: rgb(4, 5, 6); }`}</style>
        <ParleyProvider theme="acme">
          <Select.Root items={["Czechia", "Slovakia"]} defaultOpen aria-label="Country">
            <Select.Trigger />
            <Select.Content data-testid="list" />
          </Select.Root>
        </ParleyProvider>
      </>,
    )
    const list = screen.getByTestId("list")
    await vi.waitFor(() => expect(getComputedStyle(list).backgroundColor).toBe("rgb(4, 5, 6)"))
  })

  test("nested themes combine on the page, but a portaled overlay gets only the innermost theme", async () => {
    render(
      <>
        <style>{`[data-parley-theme="outer"] { --parley-color-surface-raised: rgb(1, 2, 3); }
          [data-parley-theme="inner"] { --parley-color-text: rgb(4, 5, 6); }`}</style>
        <ParleyProvider theme="outer">
          <ParleyProvider theme="inner">
            <p data-testid="page">page</p>
            <Dialog.Root defaultOpen>
              <Dialog.Content data-testid="content">
                <Dialog.Title>Themed</Dialog.Title>
              </Dialog.Content>
            </Dialog.Root>
          </ParleyProvider>
        </ParleyProvider>
      </>,
    )
    const page = getComputedStyle(screen.getByTestId("page"))
    expect(page.getPropertyValue("--parley-color-surface-raised").trim()).toBe("rgb(1, 2, 3)")
    expect(page.getPropertyValue("--parley-color-text").trim()).toBe("rgb(4, 5, 6)")
    const content = screen.getByTestId("content")
    await vi.waitFor(() => expect(getComputedStyle(content).color).toBe("rgb(4, 5, 6)"))
    expect(getComputedStyle(content).backgroundColor).not.toBe("rgb(1, 2, 3)")
  })

  test("changing the theme while an overlay is open updates its portaled root", async () => {
    const tree = (theme: string) => (
      <ParleyProvider theme={theme}>
        <Popover.Root defaultOpen>
          <Popover.Trigger>Popover</Popover.Trigger>
          <Popover.Content data-testid="content">Popover</Popover.Content>
        </Popover.Root>
      </ParleyProvider>
    )
    const { rerender } = render(tree("a"))
    const positioner = () => screen.getByTestId("content").parentElement as HTMLElement
    expect(positioner().dataset.parleyTheme).toBe("a")
    rerender(tree("b"))
    expect(positioner().dataset.parleyTheme).toBe("b")
  })

  test("every portaled overlay root carries the theme", () => {
    const toaster = createToaster()
    const { container } = render(
      <ParleyProvider theme="acme">
        <Dialog.Root defaultOpen>
          <Dialog.Content>
            <Dialog.Title>Dialog</Dialog.Title>
          </Dialog.Content>
        </Dialog.Root>
        <AlertDialog.Root defaultOpen>
          <AlertDialog.Content>
            <AlertDialog.Title>Alert</AlertDialog.Title>
            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
          </AlertDialog.Content>
        </AlertDialog.Root>
        <Drawer.Root defaultOpen>
          <Drawer.Content>
            <Drawer.Title>Drawer</Drawer.Title>
          </Drawer.Content>
        </Drawer.Root>
        <Popover.Root defaultOpen>
          <Popover.Trigger>Popover</Popover.Trigger>
          <Popover.Content>Popover</Popover.Content>
        </Popover.Root>
        <Menu.Root defaultOpen>
          <Menu.Trigger>Menu</Menu.Trigger>
          <Menu.Content>
            <Menu.Item value="a">A</Menu.Item>
          </Menu.Content>
        </Menu.Root>
        <ContextMenu.Root defaultOpen>
          <ContextMenu.Trigger>Area</ContextMenu.Trigger>
          <ContextMenu.Content>
            <ContextMenu.Item value="b">B</ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Root>
        <Tooltip.Root defaultOpen>
          <Tooltip.Trigger>Tooltip</Tooltip.Trigger>
          <Tooltip.Content>Tip</Tooltip.Content>
        </Tooltip.Root>
        <HoverCard.Root defaultOpen>
          <HoverCard.Trigger href="/">Card</HoverCard.Trigger>
          <HoverCard.Content>Card</HoverCard.Content>
        </HoverCard.Root>
        <Toaster toaster={toaster} />
        <Select.Root items={["a"]} defaultOpen aria-label="Select">
          <Select.Trigger />
          <Select.Content />
        </Select.Root>
        <Combobox.Root items={["b"]} defaultOpen aria-label="Combobox">
          <Combobox.Input />
          <Combobox.Content />
        </Combobox.Root>
      </ParleyProvider>,
    )
    const roots = [...document.body.children].filter((el) => el !== container && el.tagName !== "SCRIPT")
    expect(roots.map((el) => `${el.className} ${el.getAttribute("data-parley-theme")}`)).toEqual(
      [
        "parley-dialog-backdrop",
        "parley-dialog-positioner",
        "parley-dialog-backdrop",
        "parley-dialog-positioner",
        "parley-drawer-backdrop",
        "parley-drawer-positioner",
        "parley-popover-positioner",
        "parley-menu-positioner",
        "parley-menu-positioner",
        "parley-tooltip-positioner",
        "parley-hover-card-positioner",
        "parley-toaster",
        "parley-select-positioner",
        "parley-combobox-positioner",
      ].map((name) => `${name} acme`),
    )
  })

  test("a message passed as undefined keeps the fallback", () => {
    render(
      <ParleyProvider messages={{ common: { close: undefined as unknown as string } }}>
        <Close messages={{ close: undefined as unknown as string }} />
      </ParleyProvider>,
    )
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy()
  })
})
