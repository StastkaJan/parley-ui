import axe from "axe-core"
import { expect } from "vitest"

/** Fails the test with a readable list when axe finds WCAG 2.x A/AA violations inside `node`. */
export async function expectNoAxeViolations(node: Element = document.body): Promise<void> {
  // Mid-animation opacity reads as low contrast, so let enter animations finish first.
  const finite = document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity)
  await Promise.all(finite.map((a) => a.finished.catch(() => undefined)))
  const { violations } = await axe.run(node, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
  })
  const report = violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`,
  )
  expect(report).toEqual([])
}
