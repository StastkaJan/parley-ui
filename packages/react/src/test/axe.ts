import axe from "axe-core"
import { expect } from "vitest"

/** Fails the test with a readable list when axe finds WCAG 2.x A/AA violations inside `node`. */
export async function expectNoAxeViolations(node: Element = document.body): Promise<void> {
  const { violations } = await axe.run(node, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
  })
  const report = violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`,
  )
  expect(report).toEqual([])
}
