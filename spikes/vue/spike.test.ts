import "../../packages/styles/src/index.css"
import { cs } from "@parley-ui/core/messages"
import { screen } from "@testing-library/dom"
import { userEvent } from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import { createApp, defineComponent, h, ref, type Component } from "vue"
import { expectNoAxeViolations } from "../../packages/react/src/test/axe"
import { Checkbox } from "./src/Checkbox"
import { Dialog } from "./src/Dialog"
import { Menu } from "./src/Menu"
import { ParleyProvider } from "./src/messages"

const apps: Array<() => void> = []
function mount(component: Component) {
  const root = document.createElement("div")
  document.body.append(root)
  const app = createApp(component)
  app.mount(root)
  apps.push(() => {
    app.unmount()
    root.remove()
  })
}
afterEach(() => apps.splice(0).forEach((unmount) => unmount()))

describe("Vue spike: the same core, CSS and messages", () => {
  test("Dialog: Zag dialog machine in Vue with the shared CSS; Escape closes and focus returns", async () => {
    mount(() => h(Dialog, { trigger: "Edit profile", title: "Edit profile", description: "Saved on close." }))
    const trigger = screen.getByRole("button", { name: "Edit profile" })
    await userEvent.click(trigger)
    const dialog = await screen.findByRole("dialog", { name: "Edit profile" })
    expect(dialog).toHaveAccessibleDescription("Saved on close.")
    expect(dialog.getAttribute("aria-modal")).toBe("true")
    expect(getComputedStyle(dialog).borderRadius).not.toBe("0px")
    expect(getComputedStyle(dialog.parentElement as Element).position).toBe("fixed")
    await vi.waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    await vi.waitFor(() => expect(document.querySelector("[inert]")).not.toBeNull())
    await expectNoAxeViolations()
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  test("Menu: Zag menu machine in Vue; arrows move, Enter selects, focus returns", async () => {
    const selected = ref("")
    mount(() =>
      h(Menu, {
        trigger: "Actions",
        items: [
          { value: "edit", label: "Edit" },
          { value: "delete", label: "Delete" },
        ],
        onSelect: (value: string) => (selected.value = value),
      }),
    )
    const trigger = screen.getByRole("button", { name: "Actions" })
    trigger.focus()
    await userEvent.keyboard("{ArrowDown}")
    const menu = await screen.findByRole("menu")
    await vi.waitFor(() => expect(menu.getAttribute("aria-activedescendant")).toContain("edit"))
    await userEvent.keyboard("{ArrowDown}")
    await vi.waitFor(() => expect(menu.getAttribute("aria-activedescendant")).toContain("delete"))
    await userEvent.keyboard("{Enter}")
    expect(selected.value).toBe("delete")
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  test("Checkbox: native markup, shared CSS, v-model", async () => {
    const checked = ref(false)
    mount(
      defineComponent(
        () => () =>
          h(Checkbox, {
            label: "Subscribe",
            modelValue: checked.value,
            "onUpdate:modelValue": (next: boolean) => (checked.value = next),
          }),
      ),
    )
    const box = screen.getByRole("checkbox", { name: "Subscribe" })
    expect(getComputedStyle(box).appearance).toBe("none")
    await userEvent.click(box)
    expect(checked.value).toBe(true)
    await vi.waitFor(() => expect(box.dataset.state).toBe("checked"))
    await expectNoAxeViolations()
  })

  test("messages: a translated string through the Vue provider, and a prop override", async () => {
    mount(() => h(ParleyProvider, { messages: cs }, () => h(Dialog, { trigger: "Open", title: "Profil" })))
    await userEvent.click(screen.getByRole("button", { name: "Open" }))
    expect(await screen.findByRole("button", { name: "Zavřít" })).toBeTruthy()
    apps.splice(0).forEach((unmount) => unmount())
    mount(() =>
      h(ParleyProvider, { messages: cs }, () =>
        h(Dialog, { trigger: "Open", title: "Profil", messages: { close: "Pryč" } }),
      ),
    )
    await userEvent.click(screen.getByRole("button", { name: "Open" }))
    expect(await screen.findByRole("button", { name: "Pryč" })).toBeTruthy()
  })
})
