import { render } from "@testing-library/react"
import type { ReactElement } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, test } from "vitest"
import { AlertDialog } from "../alert-dialog"
import { Dialog } from "../dialog"
import { Drawer } from "../drawer"
import { Menu } from "../menu"
import { Popover } from "../popover"
import { createToaster, Toaster } from "../toast"
import { ToggleGroup } from "../toggle-group"
import { Tooltip } from "../tooltip"
import index from "../../../styles/src/index.css?raw"

const fileOrder = [...index.matchAll(/@import "\.\/([a-z-]+)\.css"/g)].map((m) => `parley-${m[1]}`)

const cases: Array<[string, string, ReactElement]> = [
  [
    "Dialog",
    "parley-button",
    <Dialog.Root key="d">
      <Dialog.Trigger>Open</Dialog.Trigger>
    </Dialog.Root>,
  ],
  [
    "AlertDialog",
    "parley-button",
    <AlertDialog.Root key="a">
      <AlertDialog.Trigger>Open</AlertDialog.Trigger>
    </AlertDialog.Root>,
  ],
  [
    "Drawer",
    "parley-button",
    <Drawer.Root key="dr">
      <Drawer.Trigger>Open</Drawer.Trigger>
    </Drawer.Root>,
  ],
  [
    "Popover",
    "parley-button",
    <Popover.Root key="p">
      <Popover.Trigger>Open</Popover.Trigger>
    </Popover.Root>,
  ],
  [
    "Menu",
    "parley-button",
    <Menu.Root key="m">
      <Menu.Trigger>Open</Menu.Trigger>
    </Menu.Root>,
  ],
  [
    "Tooltip",
    "parley-button",
    <Tooltip.Root key="t">
      <Tooltip.Trigger>Open</Tooltip.Trigger>
    </Tooltip.Root>,
  ],
  [
    "ToggleGroup",
    "parley-toggle",
    <ToggleGroup.Root key="tg" aria-label="Align">
      <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
    </ToggleGroup.Root>,
  ],
]

describe("injected styles keep the cascade order of styles.css", () => {
  test.each(cases)(
    "%s injects %s, whose rules its parts also carry, before its own CSS",
    (_, needed, element) => {
      const hrefs = /data-precedence="parley" data-href="([^"]+)"/
        .exec(renderToString(element))![1]!
        .split(" ")
      expect(hrefs).toContain(needed)
      const chunks = hrefs.filter((href) => href !== "parley-base")
      expect(chunks).toEqual(fileOrder.filter((href) => chunks.includes(href)))
    },
  )

  test("Toaster (portaled, so rendered in the browser) injects parley-button before its own CSS", () => {
    render(<Toaster toaster={createToaster()} />)
    const head = [...document.head.querySelectorAll<HTMLStyleElement>('style[data-precedence="parley"]')]
      .map((s) => s.dataset.href!)
      .filter((href) => href !== "parley-base")
    expect(head).toEqual(["parley-button", "parley-toast"])
  })
})
