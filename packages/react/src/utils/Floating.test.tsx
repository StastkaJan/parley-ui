import { render } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { HoverCard } from "../hover-card"
import { Popover } from "../popover"
import { ParleyProvider } from "../provider"
import { Tooltip } from "../tooltip"

describe("floating content and arrow", () => {
  test.each([
    [
      "popover",
      <Popover.Root defaultOpen key="popover">
        <Popover.Content aria-label="Panel">
          <Popover.Arrow />
        </Popover.Content>
      </Popover.Root>,
    ],
    [
      "hover-card",
      <HoverCard.Root defaultOpen key="hover-card">
        <HoverCard.Content>
          <HoverCard.Arrow />
        </HoverCard.Content>
      </HoverCard.Root>,
    ],
    [
      "tooltip",
      <Tooltip.Root defaultOpen key="tooltip">
        <Tooltip.Content>
          <Tooltip.Arrow />
        </Tooltip.Content>
      </Tooltip.Root>,
    ],
  ])("%s renders a themed positioner, content, arrow and arrow tip", (name, ui) => {
    render(<ParleyProvider theme="dark">{ui}</ParleyProvider>)
    const tip = document.querySelector(
      `.parley-${name}-positioner[data-parley-theme="dark"] > .parley-${name} > .parley-${name}-arrow > [data-part="arrow-tip"]`,
    )
    expect(tip).not.toBeNull()
  })
})
