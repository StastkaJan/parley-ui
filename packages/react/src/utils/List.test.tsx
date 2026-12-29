import { render } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { Combobox } from "../combobox"
import { ParleyProvider } from "../provider"
import { Select } from "../select"

const items = [{ value: "cz", label: "Czechia" }]

describe("list content and item", () => {
  test.each([
    [
      "select",
      <Select.Root items={items} defaultOpen key="select">
        <Select.Trigger aria-label="Country" />
        <Select.Content />
      </Select.Root>,
    ],
    [
      "combobox",
      <Combobox.Root items={items} defaultOpen key="combobox">
        <Combobox.Control>
          <Combobox.Input aria-label="Country" />
        </Combobox.Control>
        <Combobox.Content />
      </Combobox.Root>,
    ],
  ])("%s renders a themed positioner and items with text and indicator", (name, ui) => {
    render(<ParleyProvider theme="dark">{ui}</ParleyProvider>)
    const selector = `.parley-${name}-positioner[data-parley-theme="dark"] > .parley-${name}-content > .parley-${name}-item > [data-part="item-text"] + [data-part="item-indicator"]`
    expect(document.querySelector(selector)).not.toBeNull()
  })
})
