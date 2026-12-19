#!/usr/bin/env node
// Component CSS variables: text colour is `-color`, never `-text`; states use the ARIA state name (docs/conventions.md §4).
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

const root = new URL("../", import.meta.url).pathname
const tokens = new Set(
  [
    ...readFileSync(join(root, "packages/styles/src/tokens.css"), "utf8").matchAll(
      /(--parley-[a-z0-9-]+)\s*:/g,
    ),
  ].map((m) => m[1]),
)
const notAria = [
  "on",
  "off",
  "active",
  "inactive",
  "hover",
  "hovered",
  "focus",
  "focused",
  "highlighted",
  "open",
  "opened",
  "closed",
  "enabled",
  "visited",
]
const components = readdirSync(join(root, "packages/react/src"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => `--parley-${entry.name}-`)
  .sort((a, b) => b.length - a.length)
const dirs = ["packages/styles/src", "packages/react/src", "apps/docs/src"]
const problems = []
for (const dir of dirs) {
  for (const file of readdirSync(join(root, dir), { recursive: true })) {
    if (!/\.(css|tsx?|mdx)$/.test(file)) continue
    const path = join(dir, file)
    for (const [name] of readFileSync(join(root, path), "utf8").matchAll(/--parley-[a-z0-9-]*[a-z0-9]/g)) {
      if (tokens.has(name)) continue
      const prefix = components.find((component) => name.startsWith(component)) ?? "--parley-"
      const words = name.slice(prefix.length).split("-")
      if (words.includes("text")) problems.push(`${path}: ${name}: text colour ends in -color, not -text`)
      const state = words.find((word) => notAria.includes(word))
      if (state)
        problems.push(
          `${path}: ${name}: "${state}" is not an ARIA state name (pressed, checked, selected, expanded, current, disabled, invalid…)`,
        )
    }
  }
}
for (const problem of [...new Set(problems)]) console.error(problem)
if (problems.length) process.exit(1)
